import * as T from 'three'
import {Batch,type Mat,type Point} from './kit'
import {type Finish,half,rail,seeded,sides} from './architecture'

// A ledge is built in overlapping beds with fractured faces and a thinner
// weathered crown. Preserve the top elevation so roots and footings sit on it.
export function ledge(b:Batch,m:Finish,x:number,y:number,z:number,w:number,h:number,d:number,green=true){
 const rand=seeded((x*343+z*257)|0)
 for(let k=0;k<4;k++){
   const r=k===0?1:.36+rand()*.39
   const ox=k?(rand()-.5)*w*.78:0,oz=k?(rand()-.5)*d*.76:0,top=k?y-rand()*h*.32:y
   const g=new T.CylinderGeometry(.8,1.14,1,9,3),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const a=p.getX(i),v=p.getY(i),c=p.getZ(i)
     const shift=Math.sin(a*17+c*9+v*7)*.107
     p.setXYZ(i,(a*(1+shift)+v*.115)*w*r*.56,(v-.5)*h,(c*(1+shift)-v*.13)*d*r*.56)
     const uv=g.attributes.uv
     uv.setXY(i,uv.getX(i)*w*r,uv.getY(i)*h*.55)
   }
   const flat=g.toNonIndexed();flat.computeVertexNormals();g.dispose()
   b.add(k===2?m.slate:m.rock,flat,x+ox,top,z+oz,0,rand()*.39)
   if(green&&k!==2){
     const cap=new T.IcosahedronGeometry(1,1)
     cap.scale(w*r*.43,.12+r*.13,d*r*.43)
     b.add(m.moss,cap,x+ox,top-.12,z+oz,0,0,.034)
   }
 }
}
// The branches are tapered and swept up at their tips. Crossed sprays
// retain volume on the two right-angle turns, including the return view.
export function pine(b:Batch,m:Finish,x:number,y:number,z:number,h:number,lean:number,depth=0){
 const random=seeded((x*101+z*901)|0)
 function limb(a:Point,c:Point,r:number,rt:number){
   const v=new T.Vector3(...c).sub(new T.Vector3(...a)),length=v.length()
   // Overlap the two open ends at a fork so the sky cannot show through.
   const g=new T.CylinderGeometry(rt,r,length+(r+rt)*.46,r>.08?8:5,2,true)
   const uv=g.attributes.uv,pos=g.attributes.position
   for(let i=0;i<pos.count;i++){
     const t=uv.getY(i)
     uv.setXY(i,t*length*.81+a[1],uv.getX(i)*.76+a[2])
     pos.setX(i,pos.getX(i)+Math.sin(t*Math.PI)*length*.041)
   }
   g.computeVertexNormals()
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
   b.add(m.dark,g,(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2)
 }
 const phase=random()*Math.PI*2
 let last:Point=[x,y-.32,z]
 for(let i=0;i<4;i++){
   const a=phase+i*1.57
   limb([x,y+.18,z],[x+.094*h*Math.cos(a),y-.09,z+.094*h*Math.sin(a)],h*.024,h*.006)
 }
 for(let i=1;i<=7;i++){
   const t=i/7,tip:Point=[x+lean*t+Math.sin(t*8+phase)*h*.033,y+t*h,z+depth*t+Math.sin(t*12+phase)*h*.023]
   limb(last,tip,h*(.036-.0042*i),h*(.032-.0042*i))
   last=tip
   if(i<3)continue
   for(let j=0;j<3;j++){
     const angle=phase+i*2.41+j*2.094+random()*.53,len=(.083+.31*(1-t))*(.77+random()*.62)*h
     const dx=Math.cos(angle)*len,dz=Math.sin(angle)*len
     const mid:Point=[tip[0]+dx*.67,tip[1]+h*(random()-.5)*.15,tip[2]+dz*.67]
     const end:Point=[tip[0]+dx,mid[1]+len*.27,tip[2]+dz]
     limb(tip,mid,.012*h,.0057*h);limb(mid,end,.006*h,.0018*h)
     const width=h*(.25+random()*.127)*(1.3-.57*t)
     for(let k=0;k<3;k++){
       const w=width*(.79+random()*.37),offset=k===2?.38:.05
       b.spray(m.leaves,end[0]-offset*dx,end[1]+w*(k===2?-.07:.095),end[2]-offset*dz,w,
         k===2?-1.04:-.48+random()*.51,angle+k*1.42,random()*.46-.23)
     }
     if(i<7){
       // A shorter inner whorl fills the fork without hiding the trunk.
       b.spray(m.leaves,mid[0],mid[1]+width*.06,mid[2],width*.73,-.58,angle-.64,-.14)
       b.spray(m.leaves,mid[0],mid[1]+width*.033,mid[2],width*.63,-.86,angle+.92,.17)
     }
     if(j===1||i===5){
       const fork:Point=[mid[0]+.57*dz,mid[1]+len*.12,mid[2]-.57*dx]
       limb(mid,fork,h*.005,h*.0012)
       b.spray(m.leaves,fork[0],fork[1]+.04*h,fork[2],width*.69,-.39,angle+.79,.13)
     }
   }
 }
}
export function cliffPine(b:Batch,m:Finish,x:number,y:number,z:number,h:number,lean:number,w=5){
 ledge(b,m,x,y,z,w,11,w*.9);pine(b,m,x,y,z,h,lean)
}
// A dressed stone tread has two eased long edges and square bed joints.
// Six profile points keep the worn edge cheaper than a rounded box.
export function tread(b:Batch,mat:Mat,x:number,top:number,z:number,w:number,d:number){
 const r=d/2,wear=.013+.005*Math.sin(z*19+x*3)
 const profile=new T.Shape()
 profile.moveTo(-r,-.054);profile.lineTo(-r,-wear);profile.lineTo(-r+wear*1.6,0)
 profile.lineTo(r-wear*1.35,0);profile.lineTo(r,-wear);profile.lineTo(r,-.054)
 const g=new T.ExtrudeGeometry(profile,{depth:w,bevelEnabled:false}).translate(0,0,-w/2).rotateY(half)
 const {uv,position}=g.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)*.61+x,position.getZ(i)*.86+position.getY(i)+z)
 b.add(mat,g,x,top,z)
}
export function steps(b:Batch,m:Finish,x:number,y:number,z:number,count:number,run:number,rise:number,w:number){
 const end=z+count*run,top=y+count*rise
 for(let i=0;i<count;i++){
   const yy=y+rise*(i+1),zz=z+(i+.5)*run,d=Math.abs(run)
   b.box(m.stone,x,(yy-2)*.5,zz,w,yy+2,d+.001)
   const split=.46*Math.sin(2.31*i+z)
   for(const s of sides)tread(b,(i+s+1)%9?m.trim:m.slate,x+s*w*.25+split*.5,yy+.003,zz,w*.5-s*split-.009,d+.034)
 }
 for(const s of sides){
   const xx=x+s*(w*.5+.08)
   b.beam(m.stone,[xx,y-.12,z],[xx,top-.12,end],.48,.57)
   rail(b,m,[xx,y+.12,z],[xx,top+.12,end],Math.ceil(count/5),true)
 }
}
export function terrace(b:Batch,m:Finish,x:number,y:number,z:number,w:number,d:number,nx:number,nz:number){
 b.box(m.foundation,x,y-4.07,z,w,8,d)
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
   b.box((i*7+j*3)%9?m.trim:m.slate,x+((i+.5)/nx-.5)*w,y-.037,z+((j+.5)/nz-.5)*d,w/nx-.009,.078,d/nz-.009)
 for(const s of sides)b.box(m.slate,x+s*w*.5,y-.23,z,.25,.21,d+.26)
}
export function pool(b:Batch,m:Finish,x:number,z:number,w:number,d:number){
 b.box(m.stone,x,.48,z,w,1.3,d)
 b.box(m.jade,x,1.148,z,w-.21,.027,d-.21)
 for(const s of sides){
   b.box(m.slate,x+s*w*.5,1.23,z,.21,.23,d)
   b.box(m.slate,x,1.23,z+s*d*.5,w,.23,.21)
 }
 for(const r of [.32,.51,.56])b.ring(m.oxidized,x+.2,1.162,z+.3,r,.006,half)
}
