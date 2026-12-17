"""Run with a local axe-core JS file. Nothing is injected into the public build."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys,json,shutil
base=os.getenv('BUREAU_URL','http://127.0.0.1:4189/')
out=Path(os.getenv('BUREAU_CAPTURE_DIR','artifacts/phase4'))
out.mkdir(parents=True,exist_ok=True)
src=Path(sys.argv[1]).read_text()
checks={}
def audit(name):
    page.evaluate('document.fonts.ready')
    checks[name]=page.evaluate("""async()=>{const result=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
    return {passes:result.passes.length,manual:result.incomplete.map(v=>v.id),violations:result.violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])])}}""")
    print(name,[(x[0],len(x[1])) for x in checks[name]['violations']],flush=True)
    (out/'accessibility.json').write_text(json.dumps(checks,indent=1))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist'])
 page=b.new_page(viewport={'width':1366,'height':768})
 page.add_init_script(src)
 for path in ['read','writeups/threat-intel-pipeline','writeups/linux-hardening','lab']:
    page.goto(base+path)
    page.wait_for_selector('.body h2' if 'writeups/' in path else 'main h1')
    audit(path)
    if path=='read':
        page.set_viewport_size({'width':360,'height':800});audit('mobile-read')
        page.set_viewport_size({'width':1366,'height':768})
 page.goto(base)
 page.wait_for_selector('canvas[data-progress]',timeout=60000)
 audit('home')
 for at in [29,46,59,72,86]:
    page.evaluate('p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/100)',at)
    page.wait_for_function('p=>Math.abs(+document.querySelector("canvas")?.dataset.progress-p)<.005',arg=at)
    page.locator('.pin').focus();page.keyboard.press('Enter');page.wait_for_selector('dialog[open]');page.wait_for_timeout(450)
    audit(str(at))
    page.keyboard.press('Escape');page.wait_for_selector('dialog',state='detached')
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(550)
 audit('mobile-cinema')
 b.close()
assert all(not row['violations'] for row in checks.values())
