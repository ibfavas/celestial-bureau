"""Viewport proof against the current local preview. Use BUREAU_URL to override."""
import json, os, shutil, sys
from pathlib import Path
from graphics import chrome_args
from playwright.sync_api import sync_playwright
out=Path(os.getenv('BUREAU_CAPTURE_DIR','artifacts/finishing/screens'))
out.mkdir(parents=True,exist_ok=True)
url=os.getenv('BUREAU_URL','http://127.0.0.1:5173/')
# The desktop-site approximation uses a wide CSS viewport and touch.
views=[
 ('wide',2560,1080,[0,29,100]),('fullhd',1920,1080,[15,72]),('desktop',1440,900,[0,46]),('laptop',1366,768,[59]),
 ('compact',1024,768,[0,59,86]),('desktop-site',980,550,[29,59]),('tablet',768,1024,[29,86]),('portrait',390,844,[0,15,29,46,59,72,86,100]),
 ('phone',360,800,[0,29,46,100]),('large-phone',412,915,[0,59,72,100]),('short',360,640,[46,100]),('landscape',844,390,[0,46,72,100]),
]
issues=[]
checked={}
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=chrome_args())
    page=None
    last_mobile=None
    for name,w,h,progress in views:
        if sys.argv[1:] and name not in sys.argv[1:]:continue
        mobile=name in ('portrait','landscape','short','tablet','phone','large-phone')
        if last_mobile!=mobile:
            if page:page.close()
            last_mobile=mobile
            page=browser.new_page(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=True)
            page.on('console',lambda m:issues.append(m.text[:200]) if m.type=='error' else None)
            page.on('pageerror',lambda e:issues.append(str(e)[:200]))
            page.on('response',lambda r:issues.append([r.url,r.status]) if r.status>=400 else None)
            page.goto(url)
            page.wait_for_selector('canvas.ready',timeout=60000)
            page.wait_for_function('()=>document.querySelector("canvas").dataset.progress !== undefined',timeout=60000)
            page.evaluate('document.fonts.ready')
        else:
            page.set_viewport_size({'width':w,'height':h})
        checked[name]={'cssPixels':[w,h],'mobile':mobile,'stops':[]}
        page.wait_for_timeout(250)
        assert page.evaluate('[innerWidth,innerHeight]')==[w,h]
        for p in progress:
            page.evaluate('p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/100)',p)
            page.wait_for_function('p=>Math.abs(+document.querySelector("canvas")?.dataset.progress-p)<.005&&document.querySelector("canvas").width>=innerWidth*.78',arg=p,timeout=60000)
            page.wait_for_timeout(200)
            bad=page.evaluate('''()=>{
               const el=s=>document.querySelector(s), rect=s=>el(s).getBoundingClientRect()
               const bounds=rect('section:not([inert]) .copy')
               const overlaps=(a,b)=>a.right>b.left&&a.left<b.right&&a.top<b.bottom&&a.bottom>b.top
               const bad=[]
               if(document.documentElement.scrollWidth>innerWidth)bad.push('overflow')
               if(bounds.top<rect('header').bottom-1||bounds.bottom>rect('footer').top+1)bad.push(['copy',bounds.y,bounds.bottom])
               if(overlaps(rect('.chapterName'),rect('.rail'))||overlaps(rect('.chapterName'),el('.scroll')?.getBoundingClientRect()||{}))bad.push('footer')
               if(!el('.pin').hidden){
                 const pin=rect('.pin'),label=rect('.pin b')
                 if(getComputedStyle(el('.pin')).visibility==='hidden'||pin.width<1)bad.push('pin hidden')
                 if(overlaps(pin,bounds)||overlaps(label,bounds))bad.push(['pin overlaps copy',bounds.bottom,pin.y,label.y])
                 if(overlaps(pin,rect('footer'))||overlaps(label,rect('footer')))bad.push('pin overlaps footer')
               }
               for(const item of document.querySelectorAll('header a:not(.skip),header button,.pin b,footer a,section:not([inert]) a,section:not([inert]) button')){
                 const r=item.getBoundingClientRect()
                 if(r.width&&(r.x<-1||r.right>innerWidth+1||r.y<-1||r.bottom>innerHeight+1))bad.push(['bounds',item.innerText])
               }
               return bad
            }''')
            if bad:issues.append([name,p,bad])
            page.screenshot(path=str(out/f'{name}-{p:03}.jpg'),quality=89,timeout=45000)
            print(name,p,bad,flush=True)
            checked[name]['stops'].append(p)
            (out/'checks.json').write_text(json.dumps({'views':checked,'issues':issues},indent=2))
        if name in ['landscape','desktop-site']:
            page.locator('.menu').tap()
            assert page.locator('header nav').is_visible()
            page.keyboard.press('Escape')
            assert not page.locator('header nav').is_visible()
    browser.close()
assert not issues,issues
