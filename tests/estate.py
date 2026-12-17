"""Run against the local Vite dev server. Captures stay outside public/."""
import json, os, shutil
from pathlib import Path
from graphics import chrome_args
from playwright.sync_api import sync_playwright, expect

url=os.getenv('BUREAU_URL','http://127.0.0.1:5173/')
out=Path(os.getenv('BUREAU_CAPTURE_DIR','artifacts/estate'))
out.mkdir(parents=True,exist_ok=True)
errors=[]
def settle(p):
    page.wait_for_function('p=>Math.abs(+document.querySelector("canvas")?.dataset.progress-p)<.004 && document.querySelector("canvas").width>=innerWidth*.78',arg=p,timeout=60000)
def jump(p):
    page.evaluate('p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/100)',p)
    settle(p)
def capture(name):
    page.wait_for_timeout(400)
    page.screenshot(path=str(out/(name+'.jpg')),quality=91,timeout=45000)
def chapter(name,p):
    page.locator('.rail a[href="/#'+name+'"]').click()
    settle(p)
    expect(page.locator('.rail [aria-current]')).to_have_attribute('href','/#'+name)
def open_pin(touch=False):
    pin=page.locator('.pin')
    expect(pin).to_be_visible()
    if touch:pin.tap()
    else:pin.focus();page.keyboard.press('Enter')
    page.wait_for_selector('dialog.station[open]')
def close():
    page.keyboard.press('Escape')
    page.wait_for_selector('dialog',state='detached')
    expect(page.locator('.pin')).to_be_focused()
def button(name):
    return page.get_by_role('button',name=name,exact=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=chrome_args())
    page=browser.new_page(viewport={'width':1120,'height':700},has_touch=True)
    page.set_default_timeout(40000)
    page.on('console',lambda m:errors.append([m.location,m.text[:200]]) if m.type=='error' else None)
    page.on('pageerror',lambda e:errors.append(str(e)[:200]))
    page.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
    page.on('requestfailed',lambda r:errors.append([r.failure,r.url]) if r.failure!='net::ERR_ABORTED' else None)
    page.goto(os.getenv('BUREAU_CLEARANCE_URL',url)+'tests/clearance.html')
    page.wait_for_function('()=>document.querySelector("output").textContent.startsWith("{")')
    clearance=json.loads(page.locator('output').inner_text())
    print('clearance',clearance,flush=True)
    assert not clearance['hits']
    # Count active GL handles across revisits, without retaining any GL object.
    page.add_init_script('''window.resources={Texture:0,Buffer:0,Program:0}
      const gl=WebGL2RenderingContext.prototype
      for(const kind in resources)for(const op of ['create','delete']){
        const key=op+kind,original=gl[key]
        gl[key]=function(...args){
          const result=original.apply(this,args)
          if(op==='create'&&result)resources[kind]++
          if(op==='delete'&&args[0])resources[kind]--
          return result
        }
      }''')
    page.goto(url+'#observatory');settle(46)
    page.wait_for_function('()=>performance.getEntriesByType("resource").some(r=>r.name.endsWith("transit.glb"))')
    open_pin()
    for label in ['Collection','Normalization','Deduplication','Confidence scoring','Wazuh export']:
        button(label).click()
        expect(page.locator('dialog h3')).to_have_text(label)
    button('Rotate right').click()
    page.mouse.move(790,311);page.mouse.down();page.mouse.move(865,312,steps=3);page.mouse.up()
    capture('signal');close()
    print('signal',flush=True)
    chapter('wall',59);open_pin()
    button('Baseline · 26%').click()
    expect(page.locator('dialog [aria-live]').first).to_contain_text('initial')
    button('After · 83%').click();button('Mounts').click()
    expect(page.locator('dialog')).to_contain_text('filesystems')
    capture('controls');page.go_back();page.wait_for_selector('dialog',state='detached')
    print('wall',flush=True)
    chapter('workshop',72)
    # Activate the instrument itself rather than the projected button.
    page.mouse.click(853,280)
    page.wait_for_selector('dialog.station[open]')
    for label in ['SiteGuard','NetPulse','Palm-leaf manuscript','Feed integrator','Defensive model','Peelr']:
        button(label).click()
        expect(button(label)).to_have_attribute('aria-pressed','true')
        expect(page.locator('dialog a[href^="https://github.com/ibfavas/"]')).to_have_count(1)
        expect(page.locator('dialog a[href^="/writeups/"]')).to_have_count(int(label!='Palm-leaf manuscript'))
        if label=='NetPulse':
            button('Rotate left').click()
            capture('diagnostic')
    close()
    print('workshop',flush=True)
    chapter('library',86);open_pin()
    expect(page.locator('.folios a[href^="/writeups/"]')).to_have_count(7)
    page.locator('.folio button').first.click()
    expect(page.locator('.folio p')).to_be_visible()
    button('Credentials').click()
    expect(page.locator('.folios a[href^="/assets/"]')).to_have_count(4)
    capture('drawer');close()
    chapter('contact',100)
    expect(page.locator('.c7')).to_contain_text('Nothing is beyond revision.')
    print('archive, ending',flush=True)
    for p in [92,86,81,72,64,59,52,46,40,29,15,0]:jump(p)
    resident={'afterRoundTrip':page.evaluate('resources')}
    page.evaluate('''async()=>{for(let p of [1,.42,.86,.29,.72,.15,.59,.46]){
        scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p);await new Promise(requestAnimationFrame)}}''')
    settle(46)
    resident['afterRapidRevisits']=page.evaluate('resources')
    page.locator('.mode').click();page.wait_for_selector('.reader')
    expect(page.locator('canvas')).to_have_count(0)
    page.wait_for_timeout(150)
    resident['afterSwitchToRead']=page.evaluate('resources')
    (out/'world-checks.json').write_text(json.dumps({'clearance':clearance,'glHandles':resident},indent=2))
    print('GL handles',resident,flush=True)
    assert page.evaluate('localStorage.getItem("bureau-mode")')=='read'
    page.locator('.cinema-link').click()
    page.wait_for_selector('canvas.ready',timeout=60000)
    expect(page.locator('canvas')).to_have_count(1)
    print('reverse, rapid jumps, mode switch',flush=True)
    page.set_viewport_size({'width':390,'height':844})
    for name,p in [('observatory',46),('wall',59),('workshop',72),('library',86)]:
        chapter(name,p)
        capture('mobile-'+name)
        open_pin(True)
        if name=='workshop':button('SiteGuard').tap();capture('mobile-inspect')
        button('Close').tap()
        page.wait_for_selector('dialog',state='detached')
        print('touch',name,flush=True)
    chapter('contact',100);capture('mobile-contact')
    assert not errors,errors
    print('No console errors, broken requests or page errors.')
    browser.close()
