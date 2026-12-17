"""Phase 4.5 title, early navigation and first-frame checks on a production preview."""
import json, os, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from graphics import chrome_args

base=os.getenv('BUREAU_URL','http://127.0.0.1:4189/')
out=Path(os.getenv('BUREAU_CAPTURE_DIR','artifacts/phase4.5'))
out.mkdir(exist_ok=True,parents=True)
results={}
errors=[]

def save(key,value):
    results[key]=value
    print(key,value,flush=True)
    (out/('timings.json' if timing else 'opening.json')).write_text(json.dumps(results,indent=2))

def watch(page):
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:220]) if m.type=='error' else None)
    page.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)

observer="""window.marks={}
new MutationObserver((_,obs)=>{
 const t=document.getElementById('overture'), c=document.querySelector('canvas')
 if(t&&!t.hidden){
  const stage=t.dataset.stage||'archive'
  marks[stage]??=Math.round(performance.now())
  if(stage==='ready' && (!c?.dataset.progress || !c?.classList.contains('ready') || document.getElementById('root').inert))marks.early=true
 }
 if(c?.dataset.progress){
   marks.frame=Math.round(performance.now());obs.disconnect()
   requestAnimationFrame(()=>marks.nextPaint=Math.round(performance.now()))
 }
}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['data-stage','data-progress','hidden']})
"""
def sample(p):
    p.wait_for_function('()=>!!marks.nextPaint',timeout=60000)
    # The compositor may begin the dissolve a frame after the draw callback.
    expect(p.locator('#overture')).to_be_hidden(timeout=3000)
    r=p.evaluate("""()=>({...marks,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      titleBytes:performance.getEntriesByType('resource').filter(i=>i.name.includes('opening-valley')).reduce((s,i)=>s+i.transferSize,0),
      worldBytes:performance.getEntriesByType('resource').filter(i=>i.name.includes('/world/')).reduce((s,i)=>s+i.transferSize,0)})""")
    assert not r.get('early') and r['ready']<=r['frame']+1,r
    assert list(r)[:5]==['archive','scene','materials','camera','ready'],r
    assert p.locator('.mode').is_enabled()
    return r

def launch():
    return pw.chromium.launch(executable_path=shutil.which('chromium'),args=chrome_args())

timing='--timings' in sys.argv
with sync_playwright() as pw:
    if timing:
        # Fresh processes, identical renderer and document. The control hides
        # the plate before first paint so its image is never requested.
        for i,title in enumerate([False,True,True,False]):
            b=launch()
            p=b.new_page(viewport={'width':1366,'height':768})
            watch(p)
            p.add_init_script(observer)
            if not title:
                p.add_init_script("""new MutationObserver((_,obs)=>{
                if(!document.documentElement)return
                const css=document.createElement('style')
                css.textContent='#overture{display:none!important}#root[inert]{visibility:visible!important}'
                document.documentElement.append(css);obs.disconnect()
                }).observe(document,{childList:true,subtree:true})""")
            p.goto(base,wait_until='domcontentloaded')
            stats=sample(p)
            assert bool(stats['titleBytes'])==title,stats
            save(('title' if title else 'control')+str(i),stats)
            if i==2:
                p.reload(wait_until='domcontentloaded')
                save('cached',sample(p))
            b.close()
        assert not errors,errors
        sys.exit(0)

    b=launch()
    p=b.new_page(viewport={'width':1366,'height':768},has_touch=True)
    watch(p)
    held=[]
    p.route('**/assets/index-*.js',lambda r:held.append(r),times=1)
    p.goto(base,wait_until='commit')
    p.wait_for_selector('#overture:not([hidden])')
    p.evaluate('document.fonts.ready')
    p.wait_for_timeout(350)
    assert held and not p.locator('canvas').count()
    assert p.locator('#overture a[download]').get_attribute('href')=='/Mohammad-Favas-S-Resume.pdf'
    sizes=[(1366,768),(390,844),(360,640),(320,568),(844,390)]
    for w,h in sizes:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(160)
        assert p.evaluate("""()=>{const o=document.querySelector('#overture')
        return o.scrollWidth<=innerWidth && o.scrollHeight<=innerHeight+1 &&
        [...o.querySelectorAll('small,p,b,a')].every(el=>parseFloat(getComputedStyle(el).fontSize)>=11) &&
        [...o.querySelectorAll('a')].every(a=>a.getBoundingClientRect().right<=innerWidth)}"""),(w,h)
        if w!=360:p.screenshot(path=out/f'title-{w}.jpg',quality=93)
    p.locator('#overture a[href="/read"]').focus()
    p.keyboard.press('Enter')
    p.wait_for_selector('.reader .overview')
    assert p.url.endswith('/read') and p.locator('#overture').is_hidden()
    save('preJS',f'Title, keyboard Read link and résumé available while the main module was held. {len(sizes)} layouts passed at 11px or larger.')
    p.close()

    p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    watch(p)
    for url in ['','read','writeups/linux-hardening']:
        p.goto(base+url);p.wait_for_selector('.reader main h1')
        assert not p.locator('#overture:visible,canvas').count()
        assert not p.evaluate(r"""performance.getEntriesByType('resource').some(r=>/opening-valley|\/world\/|\/assets\/world-/.test(r.name))""")
    p.emulate_media(reduced_motion='no-preference')
    p.evaluate("localStorage.setItem('bureau-mode','read')")
    p.goto(base);p.wait_for_selector('.reader .overview')
    assert not p.locator('#overture:visible,canvas').count()
    save('bypass','Reduced motion, direct Read, article and stored Read preference')
    p.close()

    p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    watch(p)
    d=p.context.new_cdp_session(p)
    d.send('Network.enable')
    d.send('Network.emulateNetworkConditions',{'offline':False,'latency':160,'downloadThroughput':180000,'uploadThroughput':80000})
    p.goto(base,wait_until='commit')
    p.locator('#overture a[href="/read"]').tap()
    p.wait_for_selector('.reader .overview')
    assert not p.locator('canvas,.fallback').count()
    save('slow','Touch exit at 160 ms latency and 180 kB/s down')
    p.close()
    b.close()
    assert not errors,errors

    b=launch()
    for failure in ['blocked','stalled']:
        p=b.new_page()
        if failure=='stalled':
            # Exercise the real boot watchdog without waiting thirty seconds.
            p.add_init_script("""const later=window.setTimeout
            window.setTimeout=(fn,ms,...args)=>later(fn,ms===30000?250:ms,...args)""")
        p.route('**/assets/index-*.js',lambda r:r.abort('failed') if failure=='blocked' else held.append(r))
        p.goto(base,wait_until='commit')
        p.wait_for_selector('#static-read:visible',timeout=5000)
        assert not p.locator('#overture:visible,canvas').count()
        assert p.locator('#static-read .retry-entry a').is_visible()
        assert 'CVE-2026-12261' in p.locator('#static-read main').inner_text()
        p.close()
    save('bootstrap','Blocked and stalled entry script → static portfolio, résumé and retry')
    p=b.new_page(viewport={'width':900,'height':550})
    p.route('**/equatorial.glb',lambda r:r.abort('failed'),times=1)
    p.goto(base)
    p.wait_for_selector('.reader .fallback')
    assert not p.locator('#overture:visible,canvas').count()
    p.get_by_role('button',name='Retry cinematic mode').click()
    p.wait_for_selector('canvas.ready[data-progress]',timeout=55000)
    expect(p.locator('#overture')).to_be_hidden()
    assert p.locator('canvas').count()==1
    save('retry','Aborted opening model → Read → one working renderer after explicit retry')
    p.close()
    p=b.new_page()
    p.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    p.goto(base)
    p.wait_for_selector('.reader .fallback')
    assert not p.locator('#overture:visible,canvas').count()
    save('unavailable','No graphics context → readable portfolio, title dismissed')
    b.close()
    save('unexpectedErrors',errors)
