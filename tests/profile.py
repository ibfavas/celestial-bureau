"""Hardware benchmark. Run against a local production build, with a fresh browser per run."""
import os, json, math, statistics, gzip, shutil, collections, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base=os.getenv('BUREAU_URL','http://127.0.0.1:4189/').rstrip('/')
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
args=['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist','--disable-dev-shm-usage']
errors=[]
result={}
def save(key,value):
    result[key]=value
    (out/'profile.json').write_text(json.dumps(result,indent=1))
    print(key,str(value)[:320],flush=True)
def attach(p):
    p.on('console',lambda m:errors.append(m.text[:180]) if m.type=='error' else None)
    p.on('pageerror',lambda e:errors.append(str(e)[:180]))
    p.on('response',lambda r:errors.append([r.url,r.status]) if r.status>=400 else None)
    p.add_init_script(r"""
    const meter=window.meter={frames:[],tasks:[],commits:0,cls:0,lcp:0,inputs:[],shaders:[],renders:0}
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__={supportsFiber:true,inject:()=>1,onCommitFiberRoot:()=>meter.commits++,onCommitFiberUnmount(){},onPostCommitFiberRoot(){}}
    for(const type of ['longtask','largest-contentful-paint','layout-shift','event']){
      new PerformanceObserver(list=>{for(const e of list.getEntries()){
       if(type==='longtask')meter.tasks.push(Math.round(e.duration))
       if(type==='largest-contentful-paint')meter.lcp=Math.round(e.startTime)
       if(type==='layout-shift'&&!e.hadRecentInput)meter.cls+=e.value
       if(type==='event'&&e.interactionId)meter.inputs.push(e.duration)
      }}).observe({type,buffered:true,durationThreshold:16})
    }
    const hook=window.__THREE_DEVTOOLS__=new EventTarget()
    hook.addEventListener('observe',({detail:r})=>{
      if(!r.isWebGLRenderer)return
      const render=r.render
      let depth=0
      r.render=function(scene,cam){
        const start=performance.now()
        if(depth)return render.call(this,scene,cam)
        depth++
        render.call(this,scene,cam)
        depth--
        meter.renders++
        const f=r.info,draw=f.render
        meter.frames.push({start:Math.round(start*10)/10,end:Math.round(performance.now()),calls:draw.calls,tris:draw.triangles,
          geometries:f.memory.geometries,textures:f.memory.textures,programs:f.programs.length,width:r.domElement.width})
      }
    })
    for(const name of ['compileShader','linkProgram','getProgramParameter','getUniformLocation']){
      const api=WebGL2RenderingContext.prototype,fn=api[name]
      api[name]=function(...args){
        const t=performance.now(),res=fn.apply(this,args),ms=performance.now()-t
        if(ms>=2)meter.shaders.push([name,Math.round(ms)])
        if(name==='linkProgram')meter.links=(meter.links||0)+1
        return res
      }
    }
    new MutationObserver((_,obs)=>{
      const title=document.getElementById('overture')
      if(title&&!title.hidden){
        const stage=title.dataset.stage||'archive'
        meter.title??={}
        meter.title[stage]??=Math.round(performance.now())
      }
      if(!meter.nav&&document.querySelector('.mode,.cinema-link'))meter.nav=Math.round(performance.now())
      if(document.querySelector('canvas[data-progress],.reader .text h1')){meter.usable=Math.round(performance.now());obs.disconnect()}
    }).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['data-progress','data-stage','hidden']})
    """)
    c=p.context.new_cdp_session(p)
    c.send('Performance.enable')
    return c
def metrics():
    return {m['name']:round(m['value'],4) for m in cdp.send('Performance.getMetrics')['metrics'] if m['name'] in ('ScriptDuration','LayoutDuration','LayoutCount','TaskDuration','JSHeapUsedSize','JSEventListeners','Nodes')}
def cold():
    return page.evaluate("""()=>{const requests=[performance.getEntriesByType('navigation')[0],...performance.getEntriesByType('resource')]
      return {nav:meter.nav,title:meter.title,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,usable:meter.usable,lcp:meter.lcp,cls:meter.cls,commits:meter.commits,first:meter.frames.find(f=>f.calls>12),longTasks:meter.tasks,shaderStalls:meter.shaders,
      bytes:requests.reduce((s,r)=>s+r.encodedBodySize,0),transfer:requests.reduce((s,r)=>s+r.transferSize,0),
      files:Object.fromEntries(requests.map(r=>[new URL(r.name).pathname,r.encodedBodySize]))}}""")
def settle(at):
    page.wait_for_function('p=>Math.abs(+document.querySelector("canvas")?.dataset.progress-p)<.004',arg=at,timeout=60000)
    page.wait_for_timeout(380)
def capture(name):
    page.screenshot(path=str(out/(name+'.jpg')),quality=93,timeout=45000)
def journey(start,end):
    samples=page.evaluate("""async ([a,b])=>{
      const raf=()=>new Promise(requestAnimationFrame), h=document.documentElement.scrollHeight-innerHeight
      const i=meter.frames.length,commits=meter.commits,links=meter.links,resources=performance.getEntriesByType('resource').length
      const times=[]
      for(let n=1;n<=180;n++){
        scrollTo(0,(a+(b-a)*n/180)*h/100)
        times.push(await raf())
      }
      await raf()
      return {frames:meter.frames.slice(i),times,commits:meter.commits-commits,programLinks:meter.links-links,requests:performance.getEntriesByType('resource').length-resources}
    }""",[start,end])
    ts=samples.pop('times')
    frames=samples.pop('frames')
    dt=[b-a for a,b in zip(ts,ts[1:])]
    assert len(frames)>150,len(frames)
    return {**samples,'fps':round(1000/statistics.mean(dt),2),'medianMs':round(statistics.median(dt),2),
      'p95Ms':round(sorted(dt)[math.ceil(.95*len(dt))-1],2),'above50ms':sum(d>50.1 for d in dt),
      'draws':len(frames),'peakCalls':max(f['calls'] for f in frames),'peakTris':max(f['tris'] for f in frames),
      'minWidth':min(f['width'] for f in frames),'intervals':[round(n,2) for n in dt]}
def checkpoint():
    cdp.send('HeapProfiler.collectGarbage')
    return {**metrics(),**page.evaluate('()=>({...meter.frames.at(-1),commits:meter.commits,links:meter.links})')}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=args)
    for mode in ('read','world'):
        page=b.new_page(viewport={'width':1366,'height':768},device_scale_factor=1)
        cdp=attach(page)
        if mode=='world':
            cdp.send('Profiler.enable');cdp.send('Profiler.start')
            cdp.send('Tracing.start',{'categories':'devtools.timeline,blink.user_timing,v8,loading,gpu','transferMode':'ReturnAsStream'})
        page.goto(base+('/read' if mode=='read' else '/'),wait_until='domcontentloaded')
        if mode=='read':
            page.wait_for_selector('.reader .overview h1')
            page.evaluate('document.fonts.ready')
            page.wait_for_timeout(900)
            save('read',cold());capture('read')
            assert not page.locator('canvas').count() and not any('/world/' in k for k in result['read']['files'])
            page.close()
            continue
        settle(0);page.wait_for_timeout(650)
        save('cold',cold())
        save('environment',[b.version,page.evaluate("""()=>{const gl=document.querySelector('canvas').getContext('webgl2');return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),innerWidth,innerHeight,devicePixelRatio,navigator.hardwareConcurrency]}""")])
        save('start',checkpoint())
        capture('000')
        page.mouse.click(5,5)
        save('forward',journey(0,100));settle(100)
        save('finish',checkpoint())
        profile=cdp.send('Profiler.stop')['profile']
        hot=collections.Counter()
        for node in profile['nodes']:
            f=node['callFrame']
            hot[(f['functionName'] or 'anonymous')+' '+f['url'].split('/')[-1]+':'+str(f['columnNumber'])]+=node.get('hitCount',0)
        save('cpuSamples',hot.most_common(18))
        with gzip.open(out/'cpu.cpuprofile.gz','wt') as file:json.dump(profile,file)
        streams=[]
        cdp.on('Tracing.tracingComplete',lambda e:streams.append(e['stream']))
        cdp.send('Tracing.end')
        while not streams:page.wait_for_timeout(50)
        trace=bytearray()
        while True:
            packet=cdp.send('IO.read',{'handle':streams[0]})
            trace.extend(packet['data'].encode())
            if packet['eof']:break
        cdp.send('IO.close',{'handle':streams[0]})
        with gzip.open(out/'chrome-trace.json.gz','wb',compresslevel=2) as file:file.write(trace)
        events=collections.Counter()
        for item in json.loads(trace)['traceEvents']:
            if item.get('ph')=='X':events[item['name']]+=item.get('dur',0)
        save('traceInclusiveMs',[(n,round(t/1000,1)) for n,t in events.most_common(15)])
        save('reverse',journey(100,0));settle(0)
        save('return',checkpoint())
        if os.getenv('BUREAU_WARM'):
            save('warmForward',journey(0,100));settle(100)
            save('warmReverse',journey(100,0));settle(0)
        shots={}
        stops=os.getenv('BUREAU_STOPS','9 15 22 29 40 46 55 59 72 82 86 95 100')
        for at in map(int,stops.split()):
            page.evaluate('p=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*p/100)',at)
            settle(at)
            capture(f'{at:03}')
            shots[at]=page.evaluate('meter.frames.at(-1)')
        save('views',shots)
        save('allTasks',page.evaluate('({long:meter.tasks,shader:meter.shaders,cls:meter.cls,lcp:meter.lcp})'))
        save('errors',errors)
        assert not errors,errors
    b.close()
