import {MotionQuality} from './quality'
import { daylight } from './light'
import { study } from './study'
import * as T from 'three'
import { palette } from './kit'
import { estate,ridgeVisibleAt,type Inspection } from './estate'
import { approach,courtInterior } from './approach'
import { frameAt,fromStudy,doorAngle,chapterAt,chapters } from './route'

export type Choice={patched:boolean,step:number,angle:number}
export type View={p:number,chapter:number,choice:Choice,inspection:Inspection,paused:boolean}
export function mount(canvas:HTMLCanvasElement,view:View,fail:()=>void,stage:(step:'materials'|'camera'|'ready')=>void){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 // Full shader logs force synchronous driver reads. Keep diagnostics in
 // development and verify link status at the first production frame.
 renderer.debug.checkShaderErrors=import.meta.env.DEV
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(41,1,.055,240)
 scene.background=new T.Color('#ded6c3')
 const light=daylight(scene,renderer)
 const manager=new T.LoadingManager()
 const m=palette(new T.TextureLoader(manager))
 const reflection=m.map('morning')
 reflection.mapping=T.EquirectangularReflectionMapping
 scene.environment=reflection
 const valley=m.map('valley')
 const sky=new T.Mesh(new T.SphereGeometry(180,52,28),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{valley:{value:valley},evening:{value:0},wind:{value:0}},
   vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 ray;uniform sampler2D valley;uniform float evening,wind;
    void main(){vec3 d=normalize(ray); float az=atan(d.x,-d.z);
     // Close the mirrored panorama exactly at the south meridian.
     float angle=az-.81+sign(az)*.084214*smoothstep(2.0,3.141593,abs(az));
     float v=.521+asin(d.y)*.955;
     if(v>.82)v=.82+.177*(1.-exp(-5.65*(v-.82)));
     // At the western fold, continue the misty valley behind the cliff
     // instead of reflecting the same pine back onto itself.
     float u=.5+angle*.62;
     vec3 c=texture2D(valley,vec2(u,clamp(v,.002,.998))).rgb;
     if(u<-.85 && u>-1.36){
       float west=-1.-u+.014*sin(21.*v);
       float bank=smoothstep(-.126,-.014,west)*(1.-smoothstep(.08,.34,west));
       c=mix(c,texture2D(valley,vec2(u+1.42,clamp(v,.002,.998))).rgb,bank);
     }
     float mist=1.-smoothstep(-.16,.31,v+.028*sin(az*12.+wind)+.022*sin(az*24.-wind*.67));
     vec3 vapor=mix(vec3(.59,.67,.702),vec3(.76,.644,.498),evening);
     c=mix(c*mix(vec3(.96,1.015,1.078),vec3(1.14,1.,.91),evening),vapor,mist*.94);
     c+=vec3(.126,.058,.019)*evening*max(0.,1.-abs(v-.565)*4.);

     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`}))
 valley.wrapS=T.MirroredRepeatWrapping
 // Reject the covered sky behind walls and ceilings before sampling it.
 sky.renderOrder=10
 scene.add(sky)

 const {home,maple,flutter,scroll,studyInteraction}=study(scene,m,manager)
 home.rotation.y=-.76
 home.position.copy(fromStudy(new T.Vector3()))
 const proxy=document.querySelector<HTMLButtonElement>(".pin")
 const marker=new T.Vector3(),destination=new T.Vector3()
 const {gate,doors}=approach(scene,m)
 // Behind the closed gate the Court contributes no pixels. Build it once
 // between frames, or synchronously on a direct jump or rapid crossing.
 let room:ReturnType<typeof courtInterior>|undefined
 let warmCourt=0
 function prepareCourt(){
   if(!room){
     room=courtInterior(scene,m)
     room.court.visible=false
   }
   return room
 }
 let p=view.p, ratio=1, last=0, frame=0, disposed=false
 let dirty=true, nextWind=0, prepared=false, presented=false
 function warmPrograms(group:T.Group){
   renderer.compileAsync(group,camera,scene).catch(()=>{if(!disposed)fail()})
 }
 const east=estate(scene,m,()=>{
   if(p>=ridgeVisibleAt&&p<54){dirty=true;renderer.shadowMap.needsUpdate=true}
 },warmPrograms)
 let inspecting=false, shadowDue=0
 const previousInspection={...view.inspection}
 const quality=new MotionQuality()
 let hovering=false,lastChange=-Infinity,wasTravelling=false
 const ray=new T.Raycaster(), pointerUV=new T.Vector2()
 const plaque=new T.Box3(new T.Vector3(-5.31,4.61,-19.23),new T.Vector3(-1.99,5.71,-18.93))
 const instrument=new T.Box3(new T.Vector3(-3.54,2.09,-33.45),new T.Vector3(-2.12,3.07,-32.59))
 const targets=[
   [[-3.45,3.3,-53.53],[-.79,6.18,-50.78]],
   [[21.92,3,-51.86],[22.67,6.61,-48.42]],
   [[17.9,2.69,-32.54],[19.24,4.08,-31.19]],
   [[17.88,2.47,-7.95],[19.38,3.57,-6.94]]
 ].map(([a,b])=>new T.Box3(new T.Vector3(...a),new T.Vector3(...b)))
 const focus=new T.Vector3()
 const {page,ink}=studyInteraction
 function overObject(e:MouseEvent){
  if(view.paused||document.querySelector('dialog[open]')||view.chapter===7||Math.abs(p-view.p)>1||
    (e.target instanceof Element&&e.target.closest('header,footer,button,a,.copy,aside')))return false
  pointerUV.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
  ray.setFromCamera(pointerUV,camera)
  if(view.chapter>=3){
    const c=chapters[view.chapter]
    return p>=c.at-1&&p<=c.end+1&&!!ray.ray.intersectBox(targets[view.chapter-3],focus)
  }
  if(p<5.5){
    const hit=ray.intersectObject(page,false)[0]
    if(hit?.uv){ink.copy(hit.uv);dirty=true;return true}
  }else if(p>=13&&p<=18)return !!ray.ray.intersectBox(plaque,focus)
  else if(p>=27&&p<=35)return !!ray.ray.intersectBox(instrument,focus)
  return false
 }
 function activate(e:MouseEvent){
   if(overObject(e)){proxy?.focus({preventScroll:true});proxy?.click()}
 }
 window.addEventListener('click',activate)
 const layer=canvas.parentElement!
 let over=false
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 const pointer=new T.Vector2(), drift=pointer.clone()
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  dirty=true
  camera.aspect=w/h
  ratio=Math.min(devicePixelRatio,w<850?1.2:1.5)
  renderer.setDrawingBufferSize(w,h,ratio)
  wasTravelling=false
 }
 function move(e:PointerEvent){
  over=overObject(e)
  layer.style.cursor=over?'pointer':''
  if(e.pointerType==='mouse')pointer.set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)
 }
 const debug=import.meta.env.DEV && location.search.includes('debug')
 const lens=debug?document.querySelector<HTMLInputElement>("#lens"):null
 const readout=debug?document.querySelector('output'):null
 function reframe(){dirty=true}
 calm.addEventListener('change',reframe)
 lens?.addEventListener('input',reframe)
 const lost=(e:Event)=>{e.preventDefault();if(!disposed)fail()}
 canvas.addEventListener('webglcontextlost',lost)
 window.addEventListener('resize',resize)
 window.addEventListener('pointermove',move)
 resize()
 function tick(now:number){
  if(disposed||document.hidden)return
  frame=requestAnimationFrame(tick)
  if(view.paused){wasTravelling=false;return}
  const {step,angle,patched}=view.choice
  const dx=patched?-.3:[-.3,0,.3][step]
  const dy=patched?[.37,.57,.17][step]:.37
  const hoveringNow=over||!!proxy?.matches(':hover,:focus-visible')
  const elapsed=now-last
  const target=calm.matches?chapters[view.chapter].at:view.p
  const travelling=p!==target
  quality.sample(elapsed,now,travelling&&wasTravelling)
  wasTravelling=travelling
  const constrained=quality.level===3
  if(travelling){lastChange=now;over=false;layer.style.cursor=''}
  const scale=!calm.matches&&now-lastChange<180?quality.scale(ratio,innerWidth,view.p>=35):ratio
  if(scale!==renderer.getPixelRatio()){
    renderer.setPixelRatio(scale)
    dirty=true
  }
  const state=view.inspection
  if(state.stage!==previousInspection.stage||state.azimuth!==previousInspection.azimuth||state.angle!==previousInspection.angle||
     state.secured!==previousInspection.secured||state.project!==previousInspection.project||state.station!==previousInspection.station){
    dirty=true
    shadowDue=now+120
    Object.assign(previousInspection,state)
  }
  if(shadowDue&&now>=shadowDue&&!inspecting){
    renderer.shadowMap.needsUpdate=dirty=true
    shadowDue=0
  }
  // Visibility of the cabinet and its movement are independent of scroll.
  destination.set(dx,dy,.342)
  const mechanismMoving=room?.court.visible && (Math.abs(room.cabinet.rotation.y-angle)>.002 ||
    Math.abs(room.tablet.position.x-dx)+Math.abs(room.tablet.position.y-dy)>.002)
  const moving=inspecting||travelling || !calm.matches&&!constrained&&pointer.distanceToSquared(drift)>.000005 || mechanismMoving
  if(!dirty&&!moving&&hovering===hoveringNow&&(calm.matches||constrained||now<nextWind))return
  hovering=hoveringNow
  nextWind=now+(innerWidth<700?100:66)
  const dt=Math.min(.18,elapsed/1000)
  last=now
  dirty=false
  if(calm.matches)p=chapters[view.chapter].at
  else{
    if(constrained||Math.abs(view.p-p)>11)p=view.p
    p=T.MathUtils.damp(p,view.p,8,dt)
    if(Math.abs(p-view.p)<.001)p=view.p
  }
  const {eye,aim,fov}=frameAt(p,camera.aspect<.95)
  if(!calm.matches&&!constrained)drift.lerp(pointer,1-Math.exp(-dt*5))
  eye.x+=drift.x*.062; eye.y-=drift.y*.042
  camera.position.copy(eye)
  camera.lookAt(aim)
  camera.fov=fov+Number(lens?.value??0)
  camera.updateProjectionMatrix()
  sky.position.copy(eye)
  inspecting=east.update(p,view.inspection,dt,constrained||calm.matches,hovering)
  const time=calm.matches||constrained?0:now*.001
  m.wind.value=time
  light(p,time)
  sky.material.uniforms.evening.value=T.MathUtils.smoothstep(p,77,100)
  sky.material.uniforms.wind.value=time*.074
  maple.rotation.z=Math.sin(time*.62)*.012
  if(p<7)flutter(time,hovering)
  if(proxy){
    camera.updateMatrixWorld()
    if(p<6)scroll.getWorldPosition(marker)
    else if(p<22)marker.set(-3.65,4.33,-20.4)
    else if(p<36)marker.set(-2.85,2.165,-32.53)
    else if(p<53)marker.set(-2.12,3.86,-51.39)
    else if(p<67)marker.set(22.14,4.74,-49.9)
    else if(p<81)marker.set(18.57,2.91,-32.2)
    else marker.set(18.62,2.77,-7.96)
    if(camera.aspect<.95&&view.chapter>=3){
      marker.x+=view.chapter===4?0:.025
      marker.y-=.13
    }
    marker.project(camera)
    proxy.style.visibility=(Math.abs(marker.x)>.92||Math.abs(marker.y)>.89||parseFloat(document.documentElement.style.getPropertyValue("--arrived"))<.4)?"hidden":"visible"
    const x=T.MathUtils.clamp((marker.x+1)*.5,.12,.88)*innerWidth
    const y=(1-marker.y)*.5*innerHeight
    proxy.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
  }
  home.visible=p<13||p>94
  gate.visible=p<25||p>95
  const inside=p>17.4&&p<42||p>95
  if(inside)prepareCourt()
  if(room){room.court.visible=inside;room.cabinet.visible=p<42}

  const opening=doorAngle(p)
  if(gate.visible&&doors[0].rotation.y!==opening)renderer.shadowMap.needsUpdate=true
  doors.forEach((o,i)=>{o.visible=gate.visible;o.rotation.y=opening*(i===0?1:-1)})
  if(room&&inside){
    if(mechanismMoving)shadowDue=now+120
    const snap=constrained||calm.matches
    room.cabinet.rotation.y=snap?angle:T.MathUtils.damp(room.cabinet.rotation.y,angle,8,dt)
    room.tablet.position.lerp(destination,snap?1:1-Math.exp(-dt*9))
  }
  if(!presented){
    try{
      renderer.render(scene,camera)
      const gl=renderer.getContext()
      if(gl.isContextLost()||renderer.info.programs?.some(program=>!gl.getProgramParameter(program.program as WebGLProgram,gl.LINK_STATUS))){
        fail();return
      }
    }catch{fail();return}
    presented=true
    clearTimeout(deadline)
    canvas.classList.add('ready')
    stage('ready')
    warmCourt=window.setTimeout(()=>{
      if(disposed||document.hidden)return
      if(!room)warmPrograms(prepareCourt().court)
      east.warmNearby()
    },350)
  }else renderer.render(scene,camera)
  canvas.dataset.progress=p.toFixed(3)
  if(readout)readout.textContent=[chapters[chapterAt(p)].name,p.toFixed(2),eye.toArray().map(n=>n.toFixed(2)).join(', '),renderer.info.render.calls+' calls',renderer.info.render.triangles+' triangles',ratio.toFixed(2)+'×'].join(' · ')
 }
 function resume(){
   wasTravelling=false
   cancelAnimationFrame(frame)
   if(!document.hidden&&prepared)frame=requestAnimationFrame(tick)
 }
 document.addEventListener('visibilitychange',resume)
 manager.onError=()=>{if(!disposed)fail()}
 manager.onLoad=()=>{
   if(disposed)return
   if(!preparing){
    preparing=true
    prepare()
   }else if(p>=ridgeVisibleAt)dirty=true
 }
 let preparing=false
 async function prepare(){
   try{
     // Ask KHR_parallel_shader_compile for readiness before the first
     // visible draw. Do not keep rendering blank frames while waiting.
     stage('materials')
     await renderer.compileAsync(scene,camera)
     // Do not let an upload flush the driver's pending shader queue.
     for(const texture of m.maps.values()){
       if(disposed)return
       renderer.initTexture(texture)
       await new Promise(resolve=>setTimeout(resolve,0))
     }
     if(disposed)return
     prepared=true
     stage('camera')
     renderer.shadowMap.needsUpdate=true
     dirty=true
     resume()
   }catch{if(!disposed)fail()}
 }
 const deadline=window.setTimeout(()=>{if(!disposed)fail()},25000)
 return ()=>{
  disposed=true
  clearTimeout(deadline);clearTimeout(warmCourt)
  manager.abort()
  calm.removeEventListener('change',reframe)
  lens?.removeEventListener('input',reframe)
  cancelAnimationFrame(frame)
  layer.style.cursor=''
  window.removeEventListener('click',activate)
  window.removeEventListener('resize',resize)
  window.removeEventListener('pointermove',move)
  canvas.removeEventListener('webglcontextlost',lost)
  document.removeEventListener('visibilitychange',resume)
  const used=new Set<T.Material>()
  const textures=new Set<T.Texture>(m.maps.values())
  scene.traverse(o=>{
    if(o instanceof T.DirectionalLight)o.shadow.dispose()
    if(o instanceof T.InstancedMesh)o.dispose()
    if(o instanceof T.Mesh||o instanceof T.Sprite){o.geometry.dispose();used.add(o.material)}
  })
  used.forEach(mat=>{
    for(const val of Object.values(mat))if(val instanceof T.Texture)textures.add(val)
    mat.dispose()
  })
  textures.forEach(texture=>texture.dispose())
  east.dispose()
  renderer.dispose()
  // This canvas has been detached permanently. Retire the driver context,
  // including its internal PMREM framebuffers, before another mode switch.
  if(!renderer.getContext().isContextLost())renderer.forceContextLoss()
 }
}
