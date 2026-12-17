"""Run with python tests/survey.py <output directory> [progress ...].
Use a directory containing "mobile" for the 390 x 844 portrait survey.
"""
import sys,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
mobile='mobile' in str(out)
stops=[float(z) for z in sys.argv[2:]] or [0,9,15,22,29,37,40,42,46,52,55,59,63,67,72,78,82,86,92,95,100]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':390,'height':844} if mobile else {'width':1120,'height':700},has_touch=mobile)
 errors=[]
 page.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
 page.on('pageerror',lambda e:errors.append(str(e)[:300]))
 page.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
 cdp=page.context.new_cdp_session(page);cdp.send('Performance.enable')
 page.add_init_script('''window.frames=[];let draws=0,tri=0;for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){let proto=WebGL2RenderingContext.prototype,draw=proto[k];proto[k]=function(...a){draws++;if(a[0]===4)tri+=(k.includes('Elements')?a[1]:a[2])*(k.includes('Instanced')?a.at(-1):1)/3;return draw.apply(this,a)}}
 function measure(t){if(draws){frames.push({t:Math.round(t),calls:draws,tris:Math.round(tri)});draws=tri=0}requestAnimationFrame(measure)}requestAnimationFrame(measure)''')
 page.goto(os.getenv('BUREAU_URL','http://127.0.0.1:5173/'))
 try:
  page.wait_for_selector('canvas.ready',timeout=60000)
  rows={}
  for p in stops:
   page.evaluate('p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/100)',p)
   page.wait_for_function('p=>Math.abs(Number(document.querySelector("canvas")?.dataset.progress)-p)<.004 && document.querySelector("canvas").width>=innerWidth*.78',arg=p,timeout=50000)
   page.wait_for_timeout(180)
   page.screenshot(path=str(out/f'{p:05.1f}.jpg'),quality=90,timeout=40000)
   rows[p]=page.evaluate('''()=>({frame:frames.at(-1),width:document.querySelector('canvas').width,world:performance.getEntriesByType("resource").filter(r=>r.name.includes("/world/")&&!r.name.includes("/src/")).reduce((n,r)=>n+r.encodedBodySize,0),first:frames[0].t,renderer:((g)=>g.getParameter(g.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL))(document.querySelector("canvas").getContext("webgl2"))})''')
   rows[p]['cdp']={d['name']:round(d['value'],3) for d in cdp.send('Performance.getMetrics')['metrics'] if d['name'] in ['JSHeapUsedSize','TaskDuration','ScriptDuration','LayoutCount']}
   print(p,rows[p]['frame'],flush=True)
   (out/'metrics.json').write_text(json.dumps(rows,indent=1))
  if os.getenv('BUREAU_MOTION'):
   result={}
   for lap in range(int(os.environ['BUREAU_MOTION'])):
    timings=page.evaluate("""async()=>{
     const raf=()=>new Promise(requestAnimationFrame)
     const height=document.documentElement.scrollHeight-innerHeight
     const canvas=document.querySelector('canvas')
     const sections={}
     for(const at of [39,54,70,84]){
       scrollTo(0,at*height/100)
       while(Math.abs(+canvas.dataset.progress-at)>.005 || canvas.width<innerWidth*.78)await raf()
       await raf()
       const start=frames.length
       for(let i=1;i<=9;i++){
         scrollTo(0,(at+i*.18)*height/100)
         await raf()
       }
       await raf()
       const slice=frames.slice(start)
       sections[at]=slice.slice(1).map((f,i)=>f.t-slice[i].t)
     }
     return sections
    }""")
    result[lap]={'frameIntervalsMs':timings,'performance':{d['name']:round(d['value'],3) for d in cdp.send('Performance.getMetrics')['metrics'] if d['name'] in ['JSHeapUsedSize','TaskDuration','ScriptDuration','Nodes']}}
    print('motion',lap,result[lap],flush=True)
    (out/'motion.json').write_text(json.dumps(result,indent=1))
 finally:print(errors,flush=True);b.close()
 assert not errors,errors
