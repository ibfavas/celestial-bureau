import * as T from 'three'
import {Batch,type Mat,type Palette,type Point} from './kit'
import {canvasMap} from './paper'

export const half=Math.PI/2
export const sides=[-1,1]
export function seeded(seed:number){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function finishes(m:Palette){
 const pine=canvasMap(512,256,c=>{
   const random=seeded(244)
   // Each spray grows from the lower centre. Keep gaps between the fans.
   c.lineCap='round'
   function line(x:number,y:number,u:number,v:number,color:string,w:number){
     c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()
   }
   for(let i=0;i<29;i++){
     const w=random()*2-1,x=256+w*208,y=45+Math.abs(w)*71+Math.sin(w*8)*23+random()*75
     line(256,212,x,y,'#443b28',2.4)
     for(let j=0;j<15;j++){
       const t=.35+.65*random(),u=256+(x-256)*t,v=221+(y-221)*t
       const dx=(random()-.5)*53+w*12,dy=-random()*34
       line(u,v,u+dx,v+dy,'#323424',2)
       const color=['#232d26','#313e31','#465839','#68734b','#879054'][Math.min(4,Math.floor(random()*3+(209-v)/66))]
       for(let k=0;k<17;k++){
         const a=random()*4.2-.45
         line(u+dx,v+dy,u+dx+Math.cos(a)*(6+random()*20),v+dy-Math.sin(a)*(5+random()*17),color,1.3+random()*2)
       }
     }
   }
 })
 const leaves=new T.MeshBasicMaterial({map:pine,alphaTest:.39,side:T.DoubleSide})
 leaves.onBeforeCompile=shader=>{
   shader.uniforms.gust=m.wind
   shader.vertexShader='uniform float gust;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float phase=instanceMatrix[3].x*1.72 + instanceMatrix[3].z*.89;
     float tip = uv.y * uv.y;
     transformed.y += (.015*sin(gust*1.42+phase)+.008*sin(2.72*gust+uv.x*2.))*tip;
     transformed.x += .017*sin(gust*.87+phase)*tip;
   `)
 }
 const tiles=m.surface('#657278','grey_roof_tiles',.82,0,.69);tiles.side=T.DoubleSide
 const chart=canvasMap(512,512,c=>{
   c.fillStyle='#d5b784';c.fillRect(0,0,512,512);c.translate(256,256)
   c.strokeStyle='#67452b';c.lineWidth=2
   for(const r of [42,98,156,202,208,231]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
   for(let i=0;i<120;i++){
     c.rotate(Math.PI/60);c.fillStyle='#61482e';c.fillRect(-1,209,2,i%5?9:21)
     if(i%10===0)c.fillRect(-.5,42,1,160)
   }
   const random=seeded(645)
   for(let i=0;i<28;i++){
     let x=(random()-.5)*250,y=(random()-.5)*250
     c.beginPath();c.moveTo(x,y)
     for(let j=0;j<5;j++){
       x+=(random()-.5)*60;y+=(random()-.5)*60;c.lineTo(x,y)
       c.fillStyle=i%4?'#3e3425':'#9a3825';c.fillRect(x-3,y-3,6,6)
     }
     c.stroke()
   }
   c.fillStyle='#9f3824';c.fillRect(176,172,38,48);c.strokeStyle='#e2c591';c.strokeRect(182,179,26,34)
 })
 return {...m,tiles,chart:new T.MeshStandardMaterial({map:chart,roughness:.95}),
   rock:m.surface('#747872','grey_plaster',.97),moss:m.surface('#949d65','forest'),slate:m.surface('#808986','grey_plaster'),foundation:m.surface('#9fa9a6','mossy_stone_wall',.92),
   leaves,
   contact:new T.MeshBasicMaterial({map:m.wash,transparent:true,depthWrite:false,color:'#1b0e04',opacity:.89})}
}
export type Finish=ReturnType<typeof finishes>
export function foot(b:Batch,m:Finish,x:number,y:number,z:number,w:number,d:number){
 b.add(m.contact,new T.PlaneGeometry(w,d),x,y+.008,z,-half)
}
export function post(b:Batch,m:Finish,x:number,y:number,z:number,h:number,r=.155){
 b.box(m.stone,x,y+.085,z,r*3.35,.17,r*3.35)
 b.cyl(m.trim,x,y+.225,z,r*1.53,.14,r*1.28,10)
 b.cyl(m.cedar,x,y+(h+.27)/2,z,r,h-.27,r*.91,12)
 for(const dy of [.33,h-.49,h-.2])b.cyl(m.dark,x,y+dy,z,r*1.1,.072,r*1.1,12)
 for(let i=0;i<2;i++){
   b.box(m.dark,x,y+h-.29+i*.21,z,r*(4+i*3),.145,r*2)
   b.box(m.timber,x,y+h-.19+i*.21,z,r*1.92,.125,r*(4+i*3))
   for(const s of sides)b.box(m.red,x+s*r*(1.51+i*1.51),y+h-.195+i*.21,z,r*1.08,.17,r*2.52)
 }
 foot(b,m,x,y,z,1.32,1.32)
}
// Local ridge runs along X. Sweep a tiled skin over rafters and return the
// hips to the shortened ridge, including the gable ends seen from below.
export function roof(b:Batch,m:Finish,x:number,y:number,z:number,w:number,d:number,h:number,detail=true){
 const n=detail?Math.ceil(w/.34):10,rows=detail?5:3
 const at=(u:number,v:number,s:number):Point=>[x+w*.5*u*(.73+.27*v),y+h*(1-v)**1.65+Math.min(.65,h*.4)*u**6*v*v,z+s*d*.5*v]
 for(const s of sides){
   const g=new T.PlaneGeometry(1,1,n,rows)
   for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
     const k=j*(n+1)+i
     g.attributes.position.setXYZ(k,...at((i/n*2-1)*s,j/rows,s))
     g.attributes.uv.setXY(k,i*w/n*.5,j*d/rows*.31)
   }
   g.computeVertexNormals();b.add(m.tiles,g,0,0,0)
   for(let i=0;i<=n;i++){
     const u=i/n*2-1,[xx,yy,zz]=at(u,1,s)
     if(i<n){
       const [nx,ny]=at(u+2/n,1,s)
       b.beam(m.dark,[xx,yy-.105,zz],[nx,ny-.105,zz],.17,.22)
       b.beam(m.cedar,[xx,yy-.224,zz],[nx,ny-.224,zz],.105,.055)
     }
     if(detail)b.cyl(m.tile,xx,yy,zz,.082,.28,.082,7,0,half)
     if(detail||i===0||i===n)for(let k=0;k<rows;k++)
       b.beam(i===0||i===n?m.ink:m.tile,at(u,k/rows,s),at(u,(k+1)/rows,s),.088,.076)
   }
   b.box(m.timber,x,y-.27,z+s*d*.325,w*.82,.32,.26)
   b.beam(m.ink,[x+s*w*.35,y+h,z],[x+s*w*.423,y+h+.36,z],.165,.19)
   for(let j=0;j<rows;j++){
     const a=at(1,j/rows,1),c=at(1,(j+1)/rows,1)
     const gable=new T.PlaneGeometry(1,1)
     for(const k of [0,1]){
       const p=k?c:a
       for(const t of [0,1])gable.attributes.position.setXYZ(k*2+t,x+s*(p[0]-x),p[1],z+(t?1:-1)*(p[2]-z))
     }
     gable.computeVertexNormals();b.add(m.tiles,gable,0,0,0)
   }
 }
 b.box(m.ink,x,y+h+.05,z,w*.752,.198,.24)
 if(detail)for(let i=-n;i<=n;i+=2)b.box(m.dark,x+i/n*w*.38,y-.18,z,.112,.145,d*.965)
}
export function rail(b:Batch,m:Finish,a:Point,c:Point,count:number,stone=false){
 const mat=stone?m.stone:m.cedar,cap=stone?m.trim:m.dark
 const pt=(t:number,dy:number):Point=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t+dy,a[2]+(c[2]-a[2])*t]
 for(let i=0;i<=count;i++){
   const [x,y,z]=pt(i/count,0),r=stone?.225:.147
   b.box(mat,x,y+.51,z,r,1.02,r)
   b.box(cap,x,y+1.01,z,r*1.29,.083,r*1.29)
   b.cyl(stone?m.trim:m.oxidized,x,y+1.115,z,r*.59,.14,r*.27,8)
   if(i<count)for(let k=1;k<4;k++)b.beam(mat,pt((i+k/4)/count,.235),pt((i+k/4)/count,.825),.065)
 }
 for(const h of [.22,.82])b.beam(cap,pt(0,h),pt(1,h),stone?.155:.104)
}
export function lattice(b:Batch,m:Finish,x:number,y:number,z:number,w:number,h:number,side=false){
 function bar(dx:number,dy:number,width:number,height:number,depth:number,mat:Mat){
   b.box(mat,side?x:x+dx,y+dy,side?z+dx:z,side?depth:width,height,side?width:depth)
 }
 for(const s of sides)bar(w*.5*s,h/2,.144,h,.17,m.timber)
 for(const dy of [0,h])bar(0,dy,w,.149,.17,m.timber)
 for(const dy of [.23,h-.23,h*.62])bar(0,dy,w,.051,.09,m.cedar)
 const n=Math.ceil(w/.215)
 for(let i=1;i<n;i++)bar((i/n-.5)*w,h*.5,.041,h,.061,m.dark)
 for(let i=1;i<n;i+=2)bar((i/n-.5)*w,h*.62,.142,.14,.086,m.oxidized)
}
export function banner(b:Batch,m:Finish,x:number,y:number,z:number,w:number,h:number,ry=0){
 const g=new T.PlaneGeometry(w,h,12,8),p=g.attributes.position
 for(let i=0;i<p.count;i++){
   const v=.5-p.getY(i)/h,u=p.getX(i)/w
   p.setXYZ(i,u*w+.12*v*v,p.getY(i)-.045*Math.sin(6*u)*v,.055*Math.sin(u*15+v*2)+v*v*.135)
 }
 g.computeVertexNormals();b.add(m.fabric,g,x,y-h/2,z,0,ry)
 b.box(m.bronze,x,y,z,w+.19,.051,.051,0,ry)
}
// The shade rolls onto the lintel as the visitor crosses a threshold.
// Both directions use the same scroll-derived extension and spindle angle.
export function blind(parent:T.Group,m:Finish,x:number,y:number,z:number,w:number,h:number){
 const root=new T.Group();root.position.set(x,y,z);parent.add(root)
 const b=new Batch()
 const weave=canvasMap(512,512,c=>{
   c.fillStyle='#a68455';c.fillRect(0,0,512,512)
   for(let j=0;j<104;j++){
     c.fillStyle=j%3?'#795634':'#926c45';c.fillRect(0,j*5,512,1)
     c.fillStyle='#cfb687';c.fillRect(0,j*5+1,512,.8)
   }
   for(let i=12;i<512;i+=35){c.fillStyle='#47342388';c.fillRect(i,0,1.5,512)}
   c.strokeStyle='#58452f';c.lineWidth=3
   for(const i of [16,23])c.strokeRect(i,i,512-2*i,512-2*i)
   c.translate(256,256)
   c.beginPath();c.arc(0,0,68,0,2*Math.PI);c.stroke()
   c.beginPath();c.moveTo(-56,27);c.lineTo(-21,-16);c.lineTo(-7,-2);c.lineTo(19,-39);c.lineTo(54,27);c.closePath();c.stroke()
   c.fillStyle='#8b3829';c.fillRect(162,153,27,41)
 })
 const shade=new T.Mesh(new T.PlaneGeometry(w,h).translate(0,-h*.5,0),new T.MeshStandardMaterial({map:weave,side:T.DoubleSide}))
 shade.receiveShadow=true;root.add(shade)
 b.cyl(m.timber,0,0,0,.056,w+.19,.056,10,half)
 for(const s of sides)b.cyl(m.bronze,s*(w/2+.06),0,0,.066,.082,.066,10,half)
 const spindle=b.finish(root,'Reed blind')
 return (open:number)=>{
   shade.scale.y=1-.91*open
   spindle.position.y=-h*shade.scale.y
   spindle.rotation.x=open*7
 }
}
export function bench(b:Batch,m:Finish,x:number,y:number,z:number,w:number,d:number,h=.92){
 for(const s of sides)for(const t of sides){
   const xx=x+s*(w/2-.13),zz=z+t*(d/2-.12)
   b.box(m.timber,xx,y+h*.46,zz,.126,h*.92,.126)
   b.box(m.oxidized,xx,y+.058,zz,.135,.116,.135)
   b.beam(m.cedar,[xx,y+h-.4,zz],[xx-s*.26,y+h-.1,zz],.073)
 }
 b.box(m.dark,x,y+h-.15,z,w-.134,.14,d-.152)
 b.box(m.bronze,x,y+h-.103,z,w+.016,.017,d+.016)
 b.box(m.timber,x,y+h-.05,z,w,.1,d,.012)
 for(const s of sides){
   b.box(m.cedar,x,y+h-.208,z+s*(d/2-.067),w-.29,.044,.034)
   for(const t of sides){
     const xx=x+t*(w/2-.13)
     b.cyl(m.bronze,xx,y+h-.15,z+s*(d/2-.058),.021,.03,.021,8,0,half)
     foot(b,m,xx,y,z+s*(d/2-.12),.54,.48)
   }
 }
 foot(b,m,x,y,z,w*1.65,d*1.87)
}
export function scrolls(b:Batch,m:Finish,x:number,y:number,z:number,n=3){
 const roll=seeded(Math.round(x*145+z*127))
 for(let i=0;i<n;i++){
   const zz=z+i*.133,r=.049+roll()*.014,w=.52+roll()*.121,xx=x+(roll()-.5)*.095
   b.cyl(i%3?m.paper:m.plaster,xx,y+r,zz,r,w,r,12,half)
   b.cyl(m.dark,xx,y+r,zz,.024,w+.072,.024,8,half)
   b.cyl(i%2?m.silk:m.jade,xx+(roll()-.5)*.17,y+r,zz,r+.002,.035+roll()*.022,r+.002,12,half)
 }
}
