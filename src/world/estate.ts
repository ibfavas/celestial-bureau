import * as T from 'three'
import type {Palette} from './kit'
import {finishes} from './architecture'
import {ascent,observatory,gallery,wall} from './ridge'
import {workshop,garden,archive,overlook} from './interiors'

export type Inspection={stage:number,azimuth:number,secured:boolean,project:number,angle:number,station:number|null}
// The far doorway is visible all the way through the Court once the gate
// opens. Reveal the stairs behind closed doors, in either travel direction.
export const ridgeVisibleAt=17.5
export function estate(scene:T.Scene,m:Palette,refresh:()=>void,prepare?:(group:T.Group)=>void){
 let surfaces:ReturnType<typeof finishes>|undefined
 let transit:ReturnType<typeof observatory>|undefined,lock:T.Group|undefined
 let tools:ReturnType<typeof workshop>|undefined,library:ReturnType<typeof archive>|undefined
 let completion:T.IUniform<number>|undefined
 const cells:{lo:number,hi:number,group:T.Group,build:()=>void}[]=[]
 function cell(lo:number,hi:number,make:(g:T.Group,p:ReturnType<typeof finishes>)=>void){
   const group=new T.Group()
   group.visible=false
   cells.push({lo,hi,group,build(){
     make(group,surfaces??=finishes(m))
     scene.add(group)
   }})
 }
 cell(ridgeVisibleAt,45.5,ascent)
 cell(ridgeVisibleAt,54,(g,p)=>transit=observatory(g,p,refresh))
 cell(43,63.5,gallery)
 cell(49.5,66.9,(g,p)=>lock=wall(g,p))
 cell(61.5,79,(g,p)=>tools=workshop(g,p))
 cell(65,85,garden)
 cell(65,93,(g,p)=>library=archive(g,p))
 cell(81,101,(g,p)=>completion=overlook(g,p))
 // Warm one neighbouring cell during idle time. A direct hash jump always
 // constructs its visible cells immediately, including on a reverse trip.
 let idle=0,position=0,queued=0
 const nearby=(c:typeof cells[number])=>!c.group.parent&&position>=c.lo-19&&position<=c.hi+10
 // A stationary viewer gets the next visible pair after the first paint.
 // During travel the visibility gate remains the synchronous backstop.
 function warmNearby(){
   if(idle||queued||document.hidden||!cells.some(nearby))return
   idle=window.setTimeout(()=>{
     idle=0
     if('requestIdleCallback' in window){
       queued=window.requestIdleCallback(()=>{queued=0;warm()},{timeout:120})
     }else warm()
   },90)
 }
 function warm(){
   const next=cells.find(nearby)
   if(!document.hidden&&next){
     next.build()
     prepare?.(next.group)
     warmNearby()
   }
 }
 let spin=0,bolt=0,extension=0,turn=0,project=-1
 function update(p:number,state:Inspection,dt:number,instant:boolean,over:boolean){
   position=p
   for(const c of cells){
     c.group.visible=p>=c.lo&&p<c.hi
     if(c.group.visible&&!c.group.parent)c.build()
   }
   if(p>=5)warmNearby()
   let changing=false
   function approach(value:number,target:number,rate:number){
     const n=instant?target:T.MathUtils.damp(value,target,rate,dt)
     if(Math.abs(n-target)<.002)return target
     changing=true
     return n
   }
   if(transit&&p>=ridgeVisibleAt&&p<54){
     spin=approach(spin,state.stage*1.22+state.azimuth+(over&&p>43&&p<52?.11:0),7)
     transit.rotor.rotation.y=spin+.32
     transit.bead.position.set(.925*Math.sin(spin),0,.925*Math.cos(spin))
     transit.bead.rotation.y=spin
     transit.bead.visible=state.station===3||state.stage!==0||over&&p>43&&p<52
   }
   if(lock&&p>=50&&p<71){
     bolt=approach(bolt,state.secured?0:3.48,5.8);lock.position.x=bolt
   }
   if(tools&&p>=61.5&&p<79){
     // Once under the eaves the opaque ceiling occludes every tile.
     tools.tiles.visible=p<69
     tools.interior.visible=p>=64&&p<78.5
     if(project!==state.project){
       // Seat a new instrument on its own detent, independent of how
       // many turns the previous instrument accumulated.
       if(project!==-1)turn=state.angle-.24
       project=state.project
       tools.parts.forEach((part,i)=>part.visible=i===project)
     }
     turn=approach(turn,state.angle+(over&&p>69&&p<78?.26:0),11)
     tools.stand.rotation.y=turn+.29
     if(state.project===2)tools.lens.position.z=approach(tools.lens.position.z,.098*Math.sin(turn*2.7),7)
     if(state.project===3)tools.drum.rotation.y=approach(tools.drum.rotation.y,-turn*2.5,6)
     if(state.project===4)tools.hand.rotation.z=approach(tools.hand.rotation.z,Math.sin(turn*3+.54)*1.22,13)
   }
   if(library&&p>=65&&p<93){
     library.raise(T.MathUtils.smoothstep(p,79.4,82.8))
     library.tiles.visible=p<83.5
     library.interior.visible=p>=79&&p<92
     const open=state.station===6
     extension=approach(extension,open?.482:over&&p>=84?.088:0,open?6.5:9)
     library.drawer.position.z=-7.827-extension
   }
   if(completion)completion.value=T.MathUtils.smoothstep(p,96.9,99.8)
   return changing
 }
 return {update,warmNearby,dispose(){
   clearTimeout(idle)
   if(queued)window.cancelIdleCallback(queued)
   for(const cell of cells)cell.group.removeFromParent()
 }}
}
