import * as T from 'three'
import {fromStudy} from './route'

// One compass bearing throughout the journey. Refit the shadow frustum
// around the visible architecture, never rotate the sun at a chapter cut.
const targets=[
  [.5,.8,2,3.6],[-3.65,2,-17,14],[-3,2,-33,8],
  [-3,3,-48,11],[16,3,-50,13],[20,2,-33,10],[20,2,-11,10],[19,4,4,10]
]
const sunOffset=new T.Vector3(-15.4,10.1,13.4)
const lamps=[
  fromStudy(new T.Vector3(1.45,1.62,1.16)),
  new T.Vector3(-1.27,2.53,-17.1),new T.Vector3(-1.72,3.62,-36.39),
  new T.Vector3(18.58,4.52,-43.12),new T.Vector3(17.31,3.96,-31.31),
  new T.Vector3(17.86,3.91,-7.81),new T.Vector3(16.12,6.54,4.72)
]
export function daylight(scene:T.Scene,renderer:T.WebGLRenderer){
 const hemi=new T.HemisphereLight(0xd8e7f4,0xae8974,1)
 const sun=new T.DirectionalLight(0xffe0ac,4.15)
 const lantern=new T.PointLight(0xffbf76,0,5.3)
 scene.add(hemi,sun,sun.target,lantern)
 const fog=scene.fog=new T.FogExp2('#b9c4c6',.032)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 sun.shadow.radius=1.42
 sun.shadow.intensity=.94
 sun.shadow.bias=-.00021
 const lowSun=new T.Color('#ffce98'),day=new T.Color('#fff0d6')
 const cool=new T.Color('#b7c7cc'),warm=new T.Color('#e9ceb0')
 const smooth=T.MathUtils.smoothstep
 let previous=-1
 function update(p:number,t:number){
   const cell=p<7?0:p<24?1:p<37?2:p<51?3:p<64?4:p<78?5:p<91?6:7
   if(cell!==previous){
     previous=cell
     const [x,y,z,span]=targets[cell]
     sun.target.position.set(x,y,z)
     if(!cell)fromStudy(sun.target.position)
     sun.position.copy(sun.target.position).add(sunOffset)
     sun.shadow.normalBias=span*.00086
     Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.2,far:44})
     sun.shadow.camera.updateProjectionMatrix()
     renderer.shadowMap.needsUpdate=true
   }
   const dawn=1-smooth(p,1,22),dusk=smooth(p,76,100)
   const court=smooth(p,19,26)-smooth(p,35,42)
   const hall=smooth(p,65,70)-smooth(p,76,80)
   const stacks=smooth(p,79.5,84)-smooth(p,89,94)
   const room=court+hall+stacks
   const amber=.56*dawn+.92*dusk
   sun.color.copy(day).lerp(lowSun,amber)
   sun.intensity=4.24+.61*room-.4*dusk
   hemi.intensity=.9-.16*room-.06*dusk
   scene.environmentIntensity=.73-.22*room+.02*dawn
   fog.color.copy(cool).lerp(warm,amber*.76)
   fog.density=.024+.009*dawn+.008*room+.011*dusk
   // Fade out the practical light before its next fixture takes over.
   const lamp=p<10?0:p<21?1:p<51?2:p<67?3:p<80?4:p<92?5:6
   const glow=[1.5*(1-smooth(p,4,10)),3.45*(smooth(p,10,15)-smooth(p,18,21)),5.2*court,
     2.9*(smooth(p,61,64)-smooth(p,65,67)),3.85*hall,4.28*stacks,3.32*smooth(p,92,97)]
   lantern.position.copy(lamps[lamp])
   lantern.intensity=glow[lamp]*(1+.021*Math.sin(t*2.41)+.013*Math.sin(t*4.57+.7))
 }
 return update
}
