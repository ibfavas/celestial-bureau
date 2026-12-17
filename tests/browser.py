"""After npm run build, run with the local Python Playwright and system Chromium."""
import json, os, shutil, subprocess
from pathlib import Path
from graphics import chrome_args
from playwright.sync_api import sync_playwright

output=Path(os.getenv('BUREAU_CAPTURE_DIR','artifacts/slice'))
output.mkdir(exist_ok=True,parents=True)
url='http://127.0.0.1:4193/'
server=subprocess.Popen(['node_modules/.bin/vite','preview','--host','127.0.0.1','--port','4193','--strictPort'],stdout=subprocess.DEVNULL)
errors=[]
samples={}
def note(key,val):
    print(key,val,flush=True)
    samples[key]=val
    (output/'measurements.json').write_text(json.dumps(samples,indent=2)+'\n')
def shot(name):
    page.wait_for_function("()=>document.querySelector('canvas').width>=innerWidth*.78",timeout=30000)
    page.screenshot(path=str(output/(name+'.jpg')),quality=94,timeout=45000)
    print('captured',name,flush=True)
def settled(at):
    try:
        page.wait_for_function("p=>Math.abs(Number(document.querySelector('canvas')?.dataset.progress)-p)<.004",arg=at,timeout=60000)
    except Exception:
        print(page.url,page.evaluate("()=>[scrollY,document.querySelector('canvas')?.dataset.progress,document.querySelector('[role=status]')?.textContent]"),errors)
        raise
def jump(at):
    page.evaluate('p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/100)',at)
    settled(at)
def click(sel):
    page.locator(sel).first.click(timeout=20000)
def proof(page):
    page.on('pageerror',lambda err:errors.append(str(err)[:200]))
    page.on('console',lambda m: errors.append(m.text[:240]) if m.type=='error' else None)
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    page.on('requestfailed',lambda r:errors.append(r.url+' '+str(r.failure)) if r.failure!='net::ERR_ABORTED' else None)
try:
 with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path=shutil.which('chromium'),args=chrome_args())
    page=chrome.new_page(viewport={'width':1440,'height':900})
    proof(page)
    page.add_init_script("""window.tasks=[];new PerformanceObserver(list=>tasks.push(...list.getEntries().map(e=>Math.round(e.duration)))).observe({type:'longtask',buffered:true});
    window.counts=[];window.frames=[];let t=0
    for(const method of ['drawElements','drawArrays']){
      const proto=WebGL2RenderingContext.prototype, orig=proto[method]
      proto[method]=function(...args){
        if(this.canvas.isConnected){
         const now=performance.now()
         if(now-t>100&&counts.length>0)t=now
         counts.push([args[0],method==='drawElements'?args[1]:args[2]])
        }
        return orig.apply(this,args)
      }
    }
    function log(now){if(counts.length){frames.push({time:Math.round(now),calls:counts.length,triangles:Math.round(counts.filter(c=>c[0]===4).reduce((n,c)=>n+c[1],0)/3)});counts=[]} requestAnimationFrame(log)} requestAnimationFrame(log)
    """)
    page.goto(url+'?debug')
    page.wait_for_selector('canvas.ready',timeout=60000)
    assert page.locator('aside input[type=range],#lens').count()==0
    page.evaluate('history.replaceState(history.state,"","/")')
    settled(0)
    page.wait_for_timeout(900)
    shot('home')
    note('chromium',chrome.version)
    note('cold',page.evaluate("""()=>{const gl=document.querySelector('canvas').getContext('webgl2')
      const resources=performance.getEntriesByType('resource').concat(performance.getEntriesByType('navigation'))
      return {renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
        firstPaint:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
        firstDraw:frames[0]?.time,longTasks:tasks.slice(0,18),bytes:resources.reduce((n,r)=>n+r.encodedBodySize,0),
        groups:Object.fromEntries(['fonts/','world/','assets/'].map(k=>[k,resources.filter(r=>r.name.includes(k)).reduce((n,r)=>n+r.encodedBodySize,0)])),
        heap:performance.memory?.usedJSHeapSize,frame:frames.at(-1)}
      }"""))
    click('.pin');page.wait_for_selector('dialog[open]')
    page.keyboard.press('Escape');page.wait_for_selector('dialog',state='detached')
    assert page.evaluate('document.activeElement.classList.contains("pin")')
    page.evaluate('window.frames.length=0')
    jump(9);shot('approach')
    note('travel',page.evaluate('frames.slice(-24)'))
    jump(15);shot('gate')
    note('gate',page.evaluate('frames.at(-1)'))
    click('.pin');assert page.locator('dialog h3').count()==4
    page.go_back();page.wait_for_selector('dialog',state='detached')
    jump(20.5);shot('pass')
    click('header nav a[href="/#research"]');settled(29)
    shot('court')
    note('court',page.evaluate('frames.at(-1)'))
    click('.c2 button')
    y=page.evaluate('scrollY')
    page.get_by_text('Next step',exact=True).click()
    page.get_by_text('Next step',exact=True).click()
    assert 'late checksum' in page.locator('dialog [aria-live]').inner_text()
    page.get_by_text('Patched',exact=True).click()
    page.get_by_text('Next step',exact=True).click()
    page.get_by_text('Next step',exact=True).click()
    assert 'rejected' in page.locator('dialog [aria-live]').inner_text()
    click('[aria-label="Rotate right"]')
    page.wait_for_timeout(800);shot('inspection')
    page.keyboard.press('Escape');page.wait_for_selector('dialog',state='detached')
    assert abs(page.evaluate('scrollY')-y)<2
    page.evaluate('''async()=>{for(let n of [.9,.13,.95,.59,.86,1,0]){scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*n);await new Promise(requestAnimationFrame)}}''')
    settled(0)
    page.set_viewport_size({'width':390,'height':844})
    page.wait_for_function('()=>document.querySelector("canvas").width<=500')
    page.wait_for_timeout(950)
    shot('portrait')
    jump(29)
    page.set_viewport_size({'width':768,'height':1024})
    settled(29)
    assert page.evaluate('Math.abs(scrollY*100/(document.documentElement.scrollHeight-innerHeight)-29)<.02')
    for at in [46,59,72,86,100,15,0]:
        jump(at)
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
    note('tablet','all landings reachable, no horizontal overflow, preserved Court progress on resize')
    page.set_viewport_size({'width':390,'height':844})
    click('.mode');page.wait_for_selector('.reader')
    assert page.locator('canvas').count()==0
    assert page.locator('.text section').count()==8
    page.goto(url+'#gate');page.wait_for_selector('.reader #gate',state='attached')
    assert page.locator('.reader #expertise h2').is_visible()
    page.goto(url+'read#research')
    page.get_by_role('button',name='Switch to cinematic mode').click()
    settled(29)
    assert page.locator('.chapterName').inner_text().endswith('Court of Imperfections')
    click('.mode')
    page.wait_for_selector('.reader #research')
    assert page.url.endswith('/read#research')
    assert page.locator('canvas').count()==0
    note('interactive','map focus, gate Back, cabinet steps, Escape, rapid reverse, resize, read persistence')
    page.close()
    page=chrome.new_page(viewport={'width':768,'height':1024},reduced_motion='reduce')
    proof(page)
    page.goto(url+'#research')
    page.wait_for_selector('.reader #research')
    assert page.locator('canvas').count()==0
    for path in ['projects','lab','writeups']:
        page.goto(url+path)
        page.wait_for_selector('.text h1')
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
    links=page.locator('article a').evaluate_all('els=>els.map(e=>e.href)')
    assert len(links)==7
    for address in links:
        page.goto(address)
        page.wait_for_selector('.body h2')
        assert len(page.locator('.body').inner_text())>1100
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
    note('direct','reduced-motion tablet, three indexes, seven complete article routes')
    page.close()
    page=chrome.new_page(viewport={'width':360,'height':800})
    page.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    page.goto(url)
    page.wait_for_selector('.reader [role=status]')
    assert page.locator('.reader #home').count()
    note('fallback','no WebGL context → readable archive')
    page.close()
    page=chrome.new_page(viewport={'width':620,'height':400})
    proof(page)
    page.goto(url+'#research')
    settled(29)
    page.evaluate('''document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()''')
    page.wait_for_selector('.reader [role=status]')
    note('context_loss','WebGL loss → readable archive')
    page.close()
    page=chrome.new_page(viewport={'width':820,'height':390})
    page.route('**/equatorial.glb',lambda route:route.abort())
    page.goto(url)
    page.wait_for_selector('.reader [role=status]')
    note('failed_asset','blocked GLB → readable archive')
    note('console_network_errors',errors)
    assert not errors,errors
    chrome.close()
finally:
 server.terminate()
