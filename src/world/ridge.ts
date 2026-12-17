import * as T from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Batch } from './kit'
import { gateX as x } from './route'
import { lantern } from './study'
import { type Finish,banner,bench,foot,half,lattice,post,rail,roof,scrolls,sides } from './architecture'
import { cliffPine,ledge,pine,steps,terrace } from './landscape'

export function ascent(group:T.Group,m:Finish){
 const b=new Batch()
 terrace(b,m,x,1.2,-40.32,10,2.76,8,4)
 b.box(m.stone,x,-2,-34.5,12.6,6.35,9)
 b.box(m.trim,x,1.24,-39.04,3.57,.11,.45)
 for(const s of sides){
   post(b,m,x+s*1.895,1.2,-40.84,3.4)
   b.box(m.dark,x+s*1.9,4.54,-40,.28,.3,2.6)
   rail(b,m,[x+s*2.08,1.2,-39],[x+s*2.08,1.2,-41.62],2)
   banner(b,m,x+s*1.54,4.35,-40.8,.48,1.39+s*.2)
   ledge(b,m,x+s*3.65,1.41,-42.7,3.1,8,4)
   ledge(b,m,x+s*4.7,2.44,-44.92,5.4,10,3.3)
   for(const j of [0,1,2]){
     const y=1.2+j*.61,zz=-42.33-j*1.28
     b.box(m.stone,x+s*2.64,y-.65,zz,1.06,1.25,1.33)
     b.box(m.moss,x+s*2.73,y-.019,zz,.93,.17,1.35)
   }
 }
 b.box(m.cedar,x,4.55,-40.84,4.51,.27,.23)
 roof(b,m,x,4.88,-39.87,5.84,3.53,.94)
 steps(b,m,x,1.2,-41.7,12,-.32,.15,3.43)
 pine(b,m,x-4.28,2.43,-44.51,5.8,1.46,.4)
 pine(b,m,x+3.9,1.34,-42.81,4.32,-1.14,-.64)
 cliffPine(b,m,x+8.8,2.3,-45,6.38,-1.42)
 b.finish(group,'Court loggia and terraced ascent')
}
export const pole=[-2.12,4.83,-52.17] as const
export function observatory(group:T.Group,m:Finish,loaded:()=>void){
 const b=new Batch()
 terrace(b,m,x,3,-51.12,15,11.16,12,13)
 rail(b,m,[-10.94,3,-56.28],[3.56,3,-56.28],9,true)
 rail(b,m,[3.58,3,-56.28],[3.58,3,-52.2],3,true)
 rail(b,m,[-10.97,3,-56.28],[-10.97,3,-45.72],6,true)
 for(const s of sides){
   rail(b,m,[x+s*2,3,-45.79],[x+s*7.35,3,-45.79],4,true)
   for(const t of sides)post(b,m,-8.24+s*1.72,3,-51.01+t*3.38,3.45)
 }
 roof(b,m,-8.24,6.91,-51.01,5.53,8.97,1.68)
 bench(b,m,-7.79,3,-50.71,2.87,1.34)
 scrolls(b,m,-7.05,3.92,-50.84,4)
 b.box(m.chart,-8.33,3.928,-50.69,.95,.012,.95,0,.21)
 lattice(b,m,-9.97,3.89,-51.01,6.73,2.15,true)
 banner(b,m,-6.47,6.41,-48.34,1.12,2.24,half)
 for(const [xx,zz] of [[1.74,-54.2],[-5.02,-54.4]]){
   b.cyl(m.stone,xx,3.46,zz,.386,.92,.289,8)
   b.cyl(m.bronze,xx,3.96,zz,.4,.1,.44,16)
   b.ring(m.bronze,xx,4.39,zz,.37,.031,0,.53)
   b.beam(m.brass,[xx-.4,4.01,zz],[xx+.4,4.79,zz],.032)
 }
 cliffPine(b,m,3.93,2.82,-55.66,5,-1.31)
 cliffPine(b,m,-12.5,2.2,-54.19,6.47,1.45)
 b.finish(group,'Meridian terrace and logbook shelter')
 const stand=new T.Group();stand.position.set(...pole);group.add(stand)
 foot(b,m,0,-1.82,0,4.7,4.36)
 for(const [dy,rad,h,mat] of [[-1.75,1.57,.16,m.stone],[-1.62,1.44,.1,m.trim],[-1.5,1.25,.17,m.slate],[-1.385,1.13,.07,m.oxidized],[-1.313,.99,.09,m.bronze]] as const)
   b.cyl(mat,0,dy,0,rad,h,rad,16)
 for(const s of sides)for(const t of sides){
   const xx=.83*s,zz=.67*t
   b.cyl(m.oxidized,xx,-1.333,zz,.207,.103,.184,12)
   b.cyl(m.bronze,xx,-1.25,zz,.166,.105,.151,12)
   for(const [dy,r] of [[-1.161,.118],[-.335,.101],[-.279,.113]]){
     const k=(dy+1.235)/1.087
     b.cyl(m.bronze,xx+s*.087*k,dy,zz,r,.033,r,12)
   }
   b.box(m.bronze,xx+.035*s,-.736,zz+t*.065,.025,.68,.019,0,0,-s*.077)
   b.beam(m.oxidized,[xx,-1.235,zz],[s*.917,-.148,t*.671],.13)
   b.beam(m.bronze,[xx,-1.24,zz],[s*.926,-.44,0],.066)
   b.cyl(m.bronze,s*.918,-.146,t*.669,.143,.081,.164,12)
   b.ball(m.brass,s*.92,.053,t*.669,.064)
   for(const y of [-1.29,-.188]){
     b.cyl(m.oxidized,xx+s*(y<-.5?0:.085),y,zz+t*.113,.047,.049,.047,8,0,half)
     b.cyl(m.brass,xx+s*(y<-.5?0:.085),y,zz+t*.144,.024,.019,.024,6,0,half)
   }
 }
 // The horizon hoop sits on four legs. The axle meets a fixed meridian
 // and the graduated insert spins around its own local polar axis.
 b.ring(m.oxidized,0,-.046,0,1.14,.076,half)
 b.ring(m.brass,0,.009,0,1.169,.014,half)
 // An outer degree scale sits flush with the four bearing saddles.
 b.add(m.bronze,new T.CylinderGeometry(1.216,1.216,.092,72,1,true),0,-.05,0)
 for(const y of [-.106,.006])b.ring(m.brass,0,y,0,1.211,.012,half)
 for(let i=0;i<120;i++){
   const a=i*Math.PI/60
   b.box(i%5?m.ink:m.brass,1.217*Math.sin(a),-.042,1.217*Math.cos(a),i%5?.006:.014,i%5?.038:.077,.008,0,a)
 }
 b.ring(m.brass,0,-1.262,0,.886,.009,half)
 b.ring(m.oxidized,0,-1.26,0,.741,.015,half)
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   b.box(m.oxidized,.813*Math.sin(a),-1.264,.813*Math.cos(a),.016,.009,.146,0,a)
 }
 b.ring(m.bronze,0,0,0,1.14,.067,0,.1)
 b.ring(m.oxidized,0,0,0,1.052,.034,0,.1)
 // The fixed meridian has an inset graduated quadrant on its near face.
 for(let i=-24;i<=24;i++){
   const a=i*Math.PI/48,u=1.142*Math.sin(a)
   b.box(i%4?m.ink:m.brass,u*Math.cos(.1)+.0065,1.142*Math.cos(a),.065-u*Math.sin(.1),
     i%4?.005:.012,i%4?.027:.059,.007,0,.1,-a)
 }
 for(let i=0;i<72;i++){
   const a=i*Math.PI/36
   b.box(m.brass,1.139*Math.sin(a),.03,1.139*Math.cos(a),.012,.008,i%6?.045:.105,0,a)
 }
 for(const s of sides){
   b.ball(m.bronze,s*.516,s*1.013,-s*.052,.093)
   b.cyl(m.oxidized,s*.534,s*1.049,-s*.054,.129,.053,.126,12,-.47)
   b.cyl(m.brass,s*.551,s*1.081,-s*.056,.099,.017,.099,12,-.47)
 }
 b.finish(stand,'Braced horizon and meridian')
 const bearing=new T.Group(),rotor=new T.Group()
 bearing.rotation.order='YXZ';bearing.rotation.y=.1;bearing.rotation.z=-.47
 stand.add(bearing);bearing.add(rotor)
 new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(m.url('transit.glb'),({scene})=>{
   const slots=[m.oxidized,m.brass,m.ink,m.jade]
   let index=0
   scene.traverse(o=>{if(o instanceof T.Mesh){
     o.material.dispose();o.material=slots[index++];o.castShadow=o.receiveShadow=true
   }})
   if(!group.parent){scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});return}
   rotor.add(scene);loaded()
 },undefined,()=>{
   if(!group.parent)return
   b.ring(m.bronze,0,0,0,.92,.044,half);b.ring(m.oxidized,0,0,0,.84,.049)
   b.cyl(m.bronze,0,0,0,.031,2.4);b.ball(m.jade,0,0,0,.18)
   b.finish(rotor,'Transit fallback');loaded()
 })
 const bead=new T.Mesh(new T.SphereGeometry(.038,12,8),m.lamp)
 const bezel=new T.Mesh(new T.TorusGeometry(.048,.012,6,20),m.brass)
 bead.add(bezel)
 bearing.add(bead)
 return {rotor,bead}
}
export function gallery(group:T.Group,m:Finish){
 const b=new Batch()
 // Open timber span on masonry piers, then a stone apron at the barbican.
 for(let i=0;i<27;i++)b.box(m.timber,4.02+i*.281,2.95,-50,.276,.1,4.5)
 for(const s of sides){
   const zz=-50+s*1.94
   b.box(m.dark,7.68,2.78,zz,7.94,.38,.36)
   for(const xx of [4.21,7.54,10.87]){
     post(b,m,xx,3,zz,3.03)
     b.box(m.stone,xx,-1.15,zz,.71,7.66,.81)
     for(const t of sides)b.beam(m.cedar,[xx,5.18,zz],[xx+t*.87,5.94,zz],.115,.134)
     b.box(m.timber,xx,6.04,-50,.24,.24,4.72)
   }
   rail(b,m,[3.94,3,zz],[11.38,3,zz],6)
   b.box(m.dark,7.54,5.98,zz,7.8,.24,.27)
   rail(b,m,[11.54,3,-50+s*2.23],[16.12,3,-50+s*2.23],3,true)
 }
 lattice(b,m,5.84,3.99,-51.95,3.19,1.73)
 lattice(b,m,9.17,3.99,-48.06,3.19,1.73)
 roof(b,m,7.54,6.34,-50,9.17,5.84,1.43)
 terrace(b,m,13.78,3,-50,4.64,4.92,5,4)
 cliffPine(b,m,8.88,1.19,-54.7,6.28,-1.17,4)
 cliffPine(b,m,12.79,1.6,-46.33,5.41,1.3,4.35)
 ledge(b,m,5.18,1.35,-46.39,3.46,8,3.5)
 b.finish(group,'Covered span and watch approach')
}
function tower(b:Batch,m:Finish,x:number,y:number,z:number,w:number,near=false){
 b.box(m.stone,x,y-6,z,w,12,w*.76)
 b.box(m.slate,x,y-.28,z,w+.38,.31,w*.76+.38)
 for(const s of sides){
   for(const t of sides)post(b,m,x+s*w*.4,y,z+t*w*.28,2.63)
   b.box(m.timber,x,y+.47,z+s*w*.28,w*.8,.93,.17)
   lattice(b,m,x,y+1,z+s*w*.28,w*.78,1.26)
   b.box(m.cedar,x+s*w*.4,y+1.17,z,.14,2.33,w*.55)
 }
 roof(b,m,x,y+2.92,z,w+1.78,w*.76+1.77,1.45,near)
}
function rampart(b:Batch,m:Finish,x:number,y:number,z:number,w:number){
 b.box(m.stone,x,y-6,z,w,12,3.5)
 b.box(m.slate,x,y-.2,z,w+.07,.28,3.81)
 for(let i=0;i<Math.floor(w/1.22);i++){
   const xx=x-w/2+.57+i*1.22
   b.box(m.stone,xx,y+.34,z+1.49,.79,.78,.52)
   b.box(m.slate,xx,y+.76,z+1.49,.86,.083,.61)
 }
}
export function wall(group:T.Group,m:Finish){
 const b=new Batch()
 terrace(b,m,20.72,3,-50.24,9.24,6.04,7,6)
 steps(b,m,20,3,-47.22,8,.43,-.15,3.82)
 b.finish(group,'Defensive court and south stair')
 // Local +Z faces west along the approach, local +X points south.
 const fort=new T.Group();fort.position.set(24,3,-50.15);fort.rotation.y=-half;group.add(fort)
 for(const s of sides){
   b.box(m.stone,s*3.38,1.9,-.18,3.56,3.8,3.96)
   b.box(m.slate,s*3.45,.28,-.175,3.48,.56,4.15)
   b.box(m.trim,s*1.64,.93,1.84,.25,1.86,.22)
   b.box(m.stone,s*4.43,2.23,1.26,1.24,4.46,s>0?.88:1.89)
   b.box(m.slate,s*4.43,4.5,1.26,1.41,.17,s>0?1.08:2.09)
   banner(b,m,s*3.28,4.23,s>0?1.93:2.69,.77,2.92+s*.2)
   b.box(m.dark,s*3.28,4.24,s>0?1.78:2.15,.088,.097,s>0?.45:1.16)
 }
 // A true round-headed portal with individual radial voussoirs.
 for(let i=0;i<21;i++){
   const a=(i+.5)*Math.PI/21
   b.box(i%4?m.trim:m.slate,1.706*Math.cos(a),1.86+1.706*Math.sin(a),1.816,.267,.32,.27,0,0,a-half)
 }
 const arch=new T.Shape()
 arch.moveTo(-1.61,3.94);arch.lineTo(-1.61,1.86);arch.absarc(0,1.86,1.61,Math.PI,0,true);arch.lineTo(1.61,3.94)
 b.add(m.stone,new T.ExtrudeGeometry(arch,{depth:3.58,bevelEnabled:false,curveSegments:20}),0,0,-1.8)
 b.box(m.slate,0,3.94,0,10.48,.33,3.96)
 b.box(m.trim,0,3.737,0,10.38,.114,3.758)
 for(const s of sides){
   for(const j of [0,1,2])b.box(m.slate,s*3.37,.694+j*.96,1.82,3.24,.049,.108)
   b.box(m.trim,s*1.699,.214,1.845,.451,.426,.37,.018)
   b.box(m.bronze,s*.156,1.22,1.73,.061,2.39,.03)
 }
 for(let i=-3;i<=3;i++)b.box(m.stone,i*.98,4.39,1.72,.64,.63,.5)
 for(const s of sides){
   b.box(m.timber,s*.8,1.79,1.48,1.59,3.58,.25)
   for(let j=0;j<7;j++)b.box(m.red,s*(.129+j*.226),1.77,1.61,.219,3.53,.049)
   for(let j=0;j<4;j++){
     b.box(m.ink,s*.8,.28+j*.807,1.656,1.57,.126,.058)
     for(let k=0;k<6;k++)b.cyl(m.bronze,s*(.158+k*.25),.28+j*.807,1.703,.037,.055,.031,7,0,half)
   }
   b.box(m.oxidized,s*.087,1.78,1.67,.117,3.51,.08)
   b.cyl(m.bronze,s*.38,1.71,1.739,.16,.1,.16,10,0,half)
   b.ring(m.brass,s*.38,1.598,1.822,.121,.024)
   b.box(m.ink,s*1.14,1.228,1.83,.17,.334,.34)
   b.box(m.bronze,s*1.14,1.228,2.003,.177,.27,.024)
   for(const t of [-1,1])b.cyl(m.brass,s*1.14,1.228+t*.089,2.022,.028,.022,.029,8,0,half)
 }
 for(const xx of [2.37,3.93,4.86])b.box(m.ink,xx,1.228,1.904,.15,.347,.299)
 b.finish(fort,'Barbican and reinforced leaves')
 b.box(m.dark,0,0,0,3.86,.199,.165)
 for(const s of sides)b.box(m.bronze,s*1.78,0,0,.164,.215,.187)
 for(const x of [-.79,0,.79]){
   b.box(m.oxidized,x,0,.002,.119,.213,.186)
   for(const s of sides)b.cyl(m.brass,x,s*.058,.104,.021,.018,.017,8,0,half)
 }
 const lock=b.finish(fort,'Sliding gate beam');lock.position.set(0,1.22,1.86)
 // The watch room bears on the arch crown, with lower stepped wings.
 for(const s of sides){
   for(let j=-1;j<=1;j++)post(b,m,j*2.69,4.08,s*1.21,2.24)
   lattice(b,m,0,4.81,s*1.19,5.42,1.19)
   b.box(m.cedar,0,4.44,s*1.19,5.62,.74,.16)
 }
 roof(b,m,0,6.62,0,8.81,5.36,1.49)
 rampart(b,m,-9.04,2.87,-.24,7.88)
 tower(b,m,-13.64,3.53,-.92,4.13)
 rampart(b,m,-19.54,2.29,-1.19,8)
 b.finish(fort,'Watch hall and descending curtain walls')
 rampart(b,m,4.42,2.86,0,9.2)
 tower(b,m,9.57,3.46,0,4.3)
 rampart(b,m,15.06,2.04,-.37,7.2)
 const spur=b.finish(fort,'South spur')
 spur.position.set(4.32,0,-.5);spur.rotation.y=.83
 cliffPine(b,m,16.29,2.7,-55.89,5.34,-1.4)
 ledge(b,m,19.9,1.56,-60.38,6,10,11)
 ledge(b,m,24.22,1.61,-43.82,4.55,10,7.6)
 cliffPine(b,m,15.47,2.48,-43.64,5.28,1.29)
 rail(b,m,[16.23,3,-47.38],[17.82,3,-47.38],1,true)
 rail(b,m,[16.25,3,-52.98],[21.91,3,-52.98],4,true)
 rail(b,m,[22.04,3,-47.4],[22.04,3,-46.61],1,true)
 // An inner guard threshold frames the descent to the makers' court.
 for(const s of sides)post(b,m,20+s*2.22,1.8,-43.27,3.87)
 b.box(m.dark,20,5.51,-43.27,5.23,.32,.32)
 roof(b,m,20,5.97,-43.27,6.42,3.3,1.1,false)
 lantern(b,m,18.58,4.66,-43.27,1.03)
 b.finish(group,'Inner gate and cliff abutments')
 return lock
}
