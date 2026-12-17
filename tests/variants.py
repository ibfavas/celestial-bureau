"""Paired cold Read entries and SwiftShader stress on two local builds.
Usage: python tests/variants.py BEFORE_PORT AFTER_PORT [output directory]
"""
import sys
import json,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[3] if len(sys.argv)>3 else 'artifacts/phase4')
builds=[('before',int(sys.argv[1])),('after',int(sys.argv[2]))]
for version,_ in builds:(out/version).mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
 readings={'before':[],'after':[]}
 for i in range(5):
  for version,port in (builds[::1 if i%2==0 else -1]):
   p=b.new_page(viewport={'width':1366,'height':768})
   p.add_init_script('''window.lcp=0;new PerformanceObserver(l=>{lcp=l.getEntries().at(-1).startTime}).observe({type:'largest-contentful-paint',buffered:true})
   new MutationObserver((_,obs)=>{if(document.querySelector('.reader .overview h1')){window.ready=Math.round(performance.now());obs.disconnect()}}).observe(document,{childList:true,subtree:true})''')
   p.goto(f'http://127.0.0.1:{port}/read')
   p.wait_for_selector('.reader .overview h1');p.evaluate('document.fonts.ready')
   p.wait_for_timeout(850)
   readings[version].append(p.evaluate('''()=>[ready,lcp,performance.getEntriesByType('resource').filter(r=>r.name.includes('/world/')||r.name.includes('/assets/world-')).length]'''))
   p.close()
  (out/'read-paired.json').write_text(json.dumps(readings,indent=1))
 print(readings,flush=True)
 b.close()
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 for version,port in builds:
  p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  p.goto(f'http://127.0.0.1:{port}/')
  p.wait_for_selector('canvas[data-progress], .reader .fallback',timeout=60000)
  assert p.locator("canvas").count(),version+" fell back to Read"
  p.wait_for_timeout(700)
  r=p.evaluate('''async()=>{
    const c=document.querySelector("canvas"),g=c.getContext("webgl2"), h=document.documentElement.scrollHeight-innerHeight
    const gpu=g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    const data=[]
    for(let i=1;i<=30;i++){
      scrollTo(0,h*.15*i/30)
      data.push([await new Promise(requestAnimationFrame),c.width])
    }
    return {gpu,data}
  }''')
  p.wait_for_function('()=>Math.abs(+document.querySelector("canvas").dataset.progress-15)<.005&&document.querySelector("canvas").width===390',timeout=60000)
  ts,w=zip(*r['data']);r.update(fps=round(29000/(ts[-1]-ts[0]),2),medianMs=round(statistics.median([b-a for a,b in zip(ts,ts[1:])]),1),minWidth=min(w),settledWidth=390)
  p.locator('.mode').tap(timeout=30000)
  p.wait_for_selector('.reader #home')
  assert not p.locator('canvas').count()
  print(version,r['gpu'],r['fps'],r['medianMs'],r['minWidth'],flush=True)
  (out/version/'software.json').write_text(json.dumps(r,indent=1))
  p.close()
 b.close()
