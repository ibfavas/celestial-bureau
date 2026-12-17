"""Verify the local production build, response policy and degraded paths."""
import json, os, re, shutil, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect
from graphics import chrome_args

base=os.getenv('BUREAU_URL','http://127.0.0.1:4189/').rstrip('/')
out=Path(os.getenv('BUREAU_CAPTURE_DIR','artifacts/phase4'))
out.mkdir(exist_ok=True,parents=True)
archive=json.loads(Path('src/content/archive.json').read_text())
site=archive['siteMeta']
dist=Path('dist')
results={}
def report(key,value):
    results[key]=value
    print(key,value,flush=True)
    (out/'release.json').write_text(json.dumps(results,indent=2))
def settle(p,at):
    p.wait_for_selector('canvas[data-progress], .reader .fallback',timeout=45000)
    assert p.locator('canvas').count(),errors
    p.wait_for_function('n=>Math.abs(+document.querySelector("canvas")?.dataset.progress-n)<.005',arg=at,timeout=12000)
def idle(p):
    p.wait_for_timeout(400)
    n=p.evaluate('draws')
    p.wait_for_timeout(480)
    assert p.evaluate('draws')==n
def check_files():
    files=[p for p in dist.rglob('*') if p.is_file()]
    for f in files:
        assert f.name=='_headers' or f.suffix in {'.html','.js','.css','.svg','.woff2','.xml','.webp','.mp4','.pdf','.glb','.txt'},f
        if f.suffix in {'.js','.css','.html','.svg'}:
            assert not re.search(r'/home/ronin|/Users/|file:///|PRIVATE KEY-----|AKIA[A-Z0-9]{16}|gh[pousr]_[0-9a-zA-Z]{32}|sk-[a-zA-Z0-9]{32}|@vite/client|#lens|aria-label="Scrub"',f.read_text()),f
    return len(files)

report('publicFiles',check_files())
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=chrome_args())
    p=browser.new_page(java_script_enabled=False)
    req=p.request
    paths=[urlparse(loc.text).path for loc in ET.fromstring(req.get(base+'/sitemap.xml').body()).findall('.//{*}loc')]
    assert sorted(paths)==sorted(['/','/read','/projects','/lab','/writeups']+['/writeups/'+w['slug'] for w in archive['writeups']])
    assert site['domain']+'/sitemap.xml' in req.get(base+'/robots.txt').text()
    media=set()
    titles=set()
    for path in paths:
        response=p.goto(base+path)
        assert response.status==200
        h=response.headers
        assert "frame-ancestors 'none'" in h['content-security-policy'] and "'unsafe-eval'" not in h['content-security-policy']
        assert h['x-frame-options']=='DENY' and h['x-content-type-options']=='nosniff'
        assert 'camera=()' in h['permissions-policy'] and 'strict-origin' in h['referrer-policy']
        assert 'must-revalidate' in h['cache-control']
        canonical=site['domain']+path
        assert p.locator('link[rel=canonical]').get_attribute('href')==canonical
        assert p.locator('meta[property="og:url"]').get_attribute('content')==canonical
        assert p.locator('meta[property="og:title"]').get_attribute('content')==p.title()
        assert p.locator('meta[name=description]').get_attribute('content')
        media.add(urlparse(p.locator('meta[property="og:image"]').get_attribute('content')).path)
        assert p.locator('script[src^="http"]').count()==0
        article=path.startswith('/writeups/')
        ld=json.loads(p.locator('script[type="application/ld+json"]').text_content())
        assert ld['@type']==('TechArticle' if article else 'Person')
        assert 'Mohammad Favas S' in p.title() and p.title() not in titles
        titles.add(p.title())
        assert p.locator('main h1').is_visible()
        text=p.locator('main').inner_text()
        assert len(text)>1100 if article else all(c['cveId'] in text for c in archive['cves'])
        for u in p.locator('[src], [poster], [href]').evaluate_all('els=>els.flatMap(e=>["src","href","poster"].map(k=>e.getAttribute(k)).filter(Boolean))'):
            if u.startswith('/'):media.add(u)
            else: assert u.startswith(('https://','mailto:','#')),u
    for url in ['/not-a-page','/_headers','/src/main.tsx','/.env','/PROGRESS.md','/tests/clearance.html']:
        assert req.get(base+url).status==404,url
    for f in (dist/'world').glob('*/*'):media.add('/'+str(f.relative_to(dist)))
    for url in sorted(media):
        r=req.get(base+url)
        assert r.status==200,(url,r.status)
        # Fragments select a section in the same HTML document.
        if urlparse(url).path in paths:
            assert 'text/html' in r.headers['content-type'],url
            continue
        assert 'text/html' not in r.headers['content-type'],url
        hashed=url.startswith('/world/') or url.endswith(('.js','.css'))
        assert ('immutable' in r.headers['cache-control'])==hashed,url
        if url.endswith('.pdf'):assert r.body().startswith(b'%PDF')
        if url.endswith('.webp'):assert r.body()[8:12]==b'WEBP'
        if url.endswith('.glb'):assert r.body()[:4]==b'glTF'
    report('noScript',{'routes':len(paths),'localReferences':len(media),'unknownAndPrivate404':6})
    browser.close()

    # Test GPU availability at a fresh start, separately from JS-disabled crawls.
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=chrome_args())
    errors=[]
    p=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,device_scale_factor=3,has_touch=True)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:180]) if m.type=='error' else None)
    p.add_init_script("""window.draws=0;const gl=WebGL2RenderingContext.prototype,draw=gl.drawElements
    gl.drawElements=function(...a){draws++;return draw.apply(this,a)}""")
    p.goto(base+'/#research')
    settle(p,29)
    assert p.locator('canvas').evaluate('c=>c.width')==468
    p.keyboard.press('Tab')
    expect(p.locator('header .skip')).to_be_focused()
    p.locator('.pin').focus()
    p.keyboard.press('Enter')
    p.wait_for_selector('dialog[open]')
    p.go_back()
    p.wait_for_selector('dialog',state='detached')
    expect(p.locator('.pin')).to_be_focused()
    p.go_forward()
    p.wait_for_selector('dialog[open]')
    p.keyboard.press('Escape')
    p.wait_for_selector('dialog',state='detached')
    for w,h in [(390,754),(844,390),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(360)
        settle(p,29)
        assert p.evaluate('document.documentElement.scrollWidth===innerWidth')
    d=p.context.new_cdp_session(p)
    d.send('Emulation.setPageScaleFactor',{'pageScaleFactor':2})
    assert p.evaluate('visualViewport.scale')>1.9
    d.send('Emulation.setPageScaleFactor',{'pageScaleFactor':1})
    # Playwright's pages can remain visible even after a second tab opens.
    # Exercise the browser event contract without claiming an OS suspension.
    p.evaluate("""()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true})
      document.dispatchEvent(new Event('visibilitychange'))}""")
    idle(p)
    p.evaluate("""()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}""")
    p.wait_for_function('n=>draws>n',arg=p.evaluate('draws'),timeout=5000)
    p.locator('.pin').tap()
    p.wait_for_selector('dialog[open]')
    p.emulate_media(reduced_motion='reduce')
    p.wait_for_selector('.reader')
    assert not p.locator('canvas,dialog[open]').count()
    idle(p)
    p.locator('.cinema-link').tap()
    settle(p,29)
    p.wait_for_timeout(1300)
    idle(p)
    p.locator('.rail a[href="/#wall"]').tap()
    settle(p,59)
    idle(p)
    assert not errors,errors
    report('mobile','DPR 3, 1.2 cap, focus, Back/Forward, Escape, toolbar resize, rotation, 2x pinch emulation, simulated visibility pause/resume, live motion preference, still chapter opt-in')
    p.close()

    for asset in ['dark_wood.webp','equatorial.glb']:
        p=browser.new_page()
        p.route('**/'+asset,lambda r:r.abort('connectionreset'))
        p.goto(base+'/')
        p.wait_for_selector('.reader [role=status]')
        assert p.locator('.reader #home').count() and not p.locator('canvas').count()
        report(asset,'interrupted request recovered to Read Mode')
        p.close()
    p=browser.new_page()
    d=p.context.new_cdp_session(p)
    d.send('Network.enable')
    d.send('Network.emulateNetworkConditions',{'offline':False,'latency':160,'downloadThroughput':180000,'uploadThroughput':80000})
    p.goto(base+'/',wait_until='domcontentloaded')
    early=p.locator('#overture a[href="/read"]')
    early.wait_for()
    assert p.locator('canvas.ready').count()==0
    early.click()
    p.wait_for_selector('.reader #home')
    p.wait_for_timeout(2600)
    assert not p.locator('canvas,.reader .fallback').count()
    report('slow','160 ms latency, 180 kB/s down, switched during load')
    p.close()
    browser.close()
