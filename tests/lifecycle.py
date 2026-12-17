"""Production interaction stress and idle retention. Run against BUREAU_URL."""
import json,os,shutil,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
base=os.getenv('BUREAU_URL','http://127.0.0.1:4189/')
errors=[]
data={'samples':{},'interactionMs':[]}
def save(label):
    dev.send('HeapProfiler.collectGarbage')
    m={a['name']:int(a['value']) for a in dev.send('Performance.getMetrics')['metrics'] if a['name'] in ['JSHeapUsedSize','JSEventListeners','Nodes']}
    m.update(page.evaluate('()=>({...counts,pendingRAF:callbacks.size,worldDownloads:performance.getEntriesByType("resource").filter(k=>k.name.includes("/world/")&&k.transferSize>0).length})'))
    data['samples'][label]=m
    print(label,m,flush=True)
    (out/'lifecycle.json').write_text(json.dumps(data,indent=1))
def settle(at):
    page.wait_for_function('n=>Math.abs(+document.querySelector("canvas")?.dataset.progress-n)<.005',arg=at,timeout=65000)
    page.wait_for_timeout(280)
def jump(at):
    page.evaluate('p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/100)',at)
    settle(at)
def click(name):
    page.get_by_role('button',name=name,exact=True).click()
def shot(label):
    page.wait_for_timeout(520)
    page.screenshot(path=str(out/(label+'.jpg')),quality=93)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist'])
    page=b.new_page(viewport={'width':1120,'height':700},has_touch=True)
    page.on('console',lambda m:errors.append(m.text[:180]) if m.type=='error' else None)
    page.on('pageerror',lambda e:errors.append(str(e)[:180]))
    page.on('response',lambda r:errors.append([r.url,r.status]) if r.status>=400 else None)
    dev=page.context.new_cdp_session(page);dev.send('Performance.enable')
    page.add_init_script("""window.counts={Buffer:0,Program:0,Texture:0,Framebuffer:0,bytes:0,contexts:0},window.callbacks=new Set()
    const raf=requestAnimationFrame,cancel=cancelAnimationFrame
    window.requestAnimationFrame=f=>{const id=raf(t=>{callbacks.delete(id);f(t)});callbacks.add(id);return id}
    window.cancelAnimationFrame=id=>{callbacks.delete(id);cancel(id)}
    const hook=window.__THREE_DEVTOOLS__=new EventTarget()
    counts.retired=0
    hook.addEventListener('observe',({detail})=>{
      if(!detail.isWebGLRenderer)return
      counts.contexts++
      detail.domElement.addEventListener('webglcontextlost',()=>counts.retired++,{once:true})
    })
    const gl=WebGL2RenderingContext.prototype
    for(const kind of ['Buffer','Program','Texture','Framebuffer'])for(const op of ['create','delete']){
      const key=op+kind,fn=gl[key]
      gl[key]=function(...args){const r=fn.apply(this,args);if(op==='create'&&r)counts[kind]++;if(op==='delete'&&args[0])counts[kind]--;return r}
    }
    const upload=gl.bufferData
    gl.bufferData=function(t,d,...a){counts.bytes+=d.byteLength||Number(d)||0;return upload.call(this,t,d,...a)}
    window.timings=[]
    new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.interactionId)timings.push(e.duration)}).observe({type:'event',buffered:true,durationThreshold:16})
    """)
    page.goto(base);settle(0);save('start')
    for lap in range(3):
        for p in [29,46,59,72,86]:
            jump(p)
            page.locator('.pin').focus()
            page.keyboard.press('Enter')
            page.wait_for_selector('dialog[open]')
            if p==29:
                for label in ['Original','Next step','Next step','Patched','Next step','Next step','Rotate right']:click(label)
                expect(page.locator('dialog [aria-live]')).to_contain_text('rejected')
            if p==46:
                for label in ['Collection','Normalization','Deduplication','Confidence scoring','Wazuh export']:click(label)
            if p==59:
                for label in ['Baseline · 26%','Mounts','After · 83%','Kernel']:click(label)
            if p==72:
                for label in ['SiteGuard','Palm-leaf manuscript','Feed integrator','Defensive model','Peelr','NetPulse']:
                    click(label)
                    expect(page.get_by_role('button',name=label,exact=True)).to_have_attribute('aria-pressed','true')
                click('Rotate left')
            if p==86:
                page.locator('.folio button').first.click()
                click('Credentials')
                expect(page.locator('.folios a')).to_have_count(4)
            if lap==0:shot('inspect-'+str(p))
            page.keyboard.press('Escape')
            page.wait_for_selector('dialog',state='detached')
            expect(page.locator('.pin')).to_be_focused()
        jump(100);jump(0);save('lap'+str(lap+1))
    save('idle0')
    for i in range(1,4):
        page.wait_for_timeout(int(os.getenv('BUREAU_IDLE_MS','20000')));save('idle'+str(i))
    for i in range(3):
        page.locator('.mode').click();page.wait_for_selector('.reader')
        assert not page.locator('canvas').count()
        page.wait_for_timeout(350);save('read'+str(i))
        page.locator('.cinema-link').click();settle(0);save('return'+str(i))
    page.set_viewport_size({'width':390,'height':844})
    for p in [0,46,72,100]:
        jump(p);shot('mobile-'+str(p))
        if p==72:
            page.locator('.pin').tap();click('SiteGuard');shot('mobile-inspect');click('Close');page.wait_for_selector('dialog',state='detached')
    data['interactionMs']=page.evaluate('timings')
    data['errors']=errors
    save('complete')
    b.close()
    assert not errors,errors
