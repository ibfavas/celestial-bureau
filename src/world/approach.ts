import * as T from 'three'
import {Batch,type Palette,type Mat} from './kit'
import {gateX as x} from './route'
import {branch,lantern} from './study'
import {tread} from './landscape'

const half=Math.PI/2
function plate(b:Batch,m:Palette,title:string,cx:number,y:number,z:number,w:number,h:number){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=Math.round(768*h/w)
 const ctx=canvas.getContext('2d')!
 ctx.fillStyle='#26312c';ctx.fillRect(0,0,768,canvas.height)
 ctx.fillStyle=ctx.strokeStyle='#ebc785';ctx.lineWidth=3
 for(const i of [9,16])ctx.strokeRect(i,i,768-2*i,canvas.height-2*i)
 ctx.font=Math.min((canvas.height*.46),1010/title.length)+'px Georgia,serif'
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,384,canvas.height/2+3)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const face=new T.MeshBasicMaterial({map})
 b.box(m.bronze,cx,y,z,w*1.035,h*1.11,.043)
 b.add(face,new T.PlaneGeometry(w,h),cx,y,z+.023)
}
function column(b:Batch,m:Palette,cx:number,y:number,z:number){
 b.box(m.stone,cx,y+.08,z,.73,.16,.73,.025)
 b.cyl(m.trim,cx,y+.254,z,.345,.21,.28)
 b.cyl(m.red,cx,y+2.275,z,.229,3.91,.206,24)
 for(const h of [.384,.51,3.42,3.72])b.cyl(m.dark,cx,y+h,z,.241,.078)
 for(const h of [.431,3.38])b.cyl(m.bronze,cx,y+h,z,.245,.015)
 for(let j=0;j<3;j++){
   b.box(m.dark,cx,y+3.73+j*.245,z,.72+j*.51,.16,.37)
   for(const s of [-1,1]){
    b.box(m.cedar,cx+(.269+j*.226)*s,y+3.83+j*.245,z,.22,.21,.66+j*.2)
    b.box(m.oxidized,cx+(.269+j*.226)*s,y+3.87+j*.245,z+.082,.147,.14,.536+j*.22)
   }
 }
}
// Tile skin follows a shallow catenary. The drip edge lifts at the hips.
function canopy(b:Batch,m:Palette,cx:number,y:number,z:number,w:number,d:number,rise:number){
 const n=Math.ceil(w/.21), rows=7
 const height=(u:number,v:number)=>y+rise*(1-v)**1.55+.72*Math.pow(Math.abs(u),5)*v*v
 for(const s of [-1,1]){
   const grid=new T.PlaneGeometry(1,1,n,rows),pos=grid.attributes.position
   for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
    const v=j/rows,u=i/n*2-1
    pos.setXYZ(j*(n+1)+i,u*w*.5*(.81+.19*v),height(u,v),s*d*v*.5)
    grid.attributes.uv.setXY(j*(n+1)+i,i*.14,j*.25)
   }
   const skin=s===-1?grid:grid.toNonIndexed()
   if(s===1){
    for(const name of ['position','uv']){
     const attr=skin.attributes[name]
     for(let i=0;i<attr.count;i+=3)for(let a=0;a<attr.itemSize;a++){
       const v=attr.getComponent(i,a)
       attr.setComponent(i,a,attr.getComponent(i+2,a));attr.setComponent(i+2,a,v)
     }
    }
   }
   skin.computeVertexNormals()
   b.add(m.tile,skin,cx,0,z)
   for(let i=0;i<=n;i++){
    const u=i/n*2-1,xx=cx+u*w*.5,yy=height(u,1),zz=z+s*d*.5
    if(i<n){
     const yn=height((i+1)/n*2-1,1)
     b.beam(m.dark,[xx-.01,yy-.103,zz],[xx+w/n+.01,yn-.103,zz],.18,.219)
     b.beam(m.cedar,[xx-.01,yy-.214,zz-.014*s],[xx+w/n+.01,yn-.214,zz-.014*s],.13,.052)
    }
    b.cyl(m.ink,xx,yy,zz,.072,.29,.072,9,0,half)
    b.cyl(m.oxidized,xx,yy,zz+s*.15,.048,.026,.048,8,0,half)
    for(let j=0;j<rows;j++){
      const a=j/rows,c=(j+1)/rows
      b.beam(i===0||i===n?m.ink:m.tile,[cx+u*w*.5*(.81+.19*a),height(u,a),z+s*d*a*.5],
       [cx+u*w*.5*(.81+.19*c),height(u,c),z+s*d*c*.5],.082,.071)
    }
   }
 }
 b.box(m.ink,cx,y+rise+.095,z,w*.84,.235,.29)
 b.cyl(m.tile,cx,y+rise+.26,z,.119,w*.855,.119,12,half)
 for(const s of [-1,1]){
   b.beam(m.ink,[cx+w*.41*s,y+rise+.07,z],[cx+w*.45*s,y+rise+.58,z],.27,.24)
   b.ball(m.oxidized,cx+w*.45*s,y+rise+.58,z,.135)
   b.box(m.cedar,cx,y-.25,z+s*d*.32,w*.81,.36,.35)
   for(let i=-20;i<=20;i++)b.box(m.dark,cx+i*w*.019,y-.159,z+s*d*.35,.136,.167,d*.274,0,0,0,s*.11)
 }
}
function bridge(b:Batch,m:Palette){
 b.box(m.stone,x,-1.06,-6.8,4.21,1.89,14.4)
 for(let i=0;i<22;i++){
   for(let j=0;j<3;j++)b.box(m.trim,x+(j-1)*1.367,-.067,-.122-i*.647,1.364,.135,.644,.009)
 }
 for(let i=0;i<8;i++){
   b.box(m.stone,x,i*.15+.055,-14.18-i*.36,4.26,.19,.37)
   const joint=.42*Math.sin(i*2.38)
   for(const s of [-1,1])tread(b,m.trim,x+s*1.065+joint*.5,i*.15+.153,-14.164-i*.36,2.12-s*joint,.393)
 }
 b.box(m.stone,x,-2.87,-23.46,16,8.12,13.2)
 b.box(m.trim,x,1.15,-23.46,16.2,.1,13.2)
 for(const s of [-1,1]){
   const sx=x+1.93*s
   for(let i=0;i<=9;i++){
     const z=.22-i*1.58
     b.box(m.stone,sx,.51,z,.258,1.05,.258,.017)
     for(const h of [.17,.92,1.06]) b.box(m.trim,sx,h,z,.336,.088,.336,.011)
     b.cyl(m.trim,sx,1.138,z,.145,.098,.109,8)
     if(i===0||i===9){
       b.cyl(m.trim,sx,1.226,z,.129,.099,.105,8)
       b.ball(m.trim,sx,1.307,z,.098)
     }else{
       b.cyl(m.trim,sx,1.254,z,.115,.155,.074,8)
       b.cyl(m.trim,sx,1.345,z,.077,.036,.022,8)
     }
     if(i===9)break
     b.box(m.stone,sx,.21,z-.79,.227,.42,1.42)
     b.box(m.trim,sx,.75,z-.79,.19,.152,1.42,.02)
     for(const d of [.32,.79,1.26])b.box(m.stone,sx,.526,z-d,.144,.37,.145)
   }
   b.beam(m.trim,[sx,.75,-13.94],[sx,1.96,-16.98],.32,.42)
   b.beam(m.stone,[sx,.38,-13.94],[sx,1.58,-16.98],.36,.67)
   for(const k of [0,1]){
    const xx=x+s*(3.42+2.68*k)
    b.box(m.plaster,xx,2.94,-21,2.68,3.5,.53)
    b.box(m.stone,xx,1.73,-21,2.68,1.08,.82)
    for(let j=0;j<9;j++)b.box(m.dark,xx-1.08+j*.27,3.43,-20.693,.072,2.22,.081)
    for(const h of [2.32,2.59,3.8,4.27])b.box(m.cedar,xx,h,-20.651,2.47,.092,.12)
   }
   for(const dx of [1.99,4.66,6.8])column(b,m,x+s*dx,1.2,-20.22)
   b.box(m.dark,x+s*1.82,2.96,-21,.24,3.51,.43)
   b.box(m.dark,x+s*4.9,3.2,-21.8,5.97,3.96,1.12)
   const px=x+s*3.03
   b.cyl(m.bronze,px,4.66,-19.29,.038,1.08,.038,12,half)
   const cloth=new T.PlaneGeometry(.68,2.36,6,12),points=cloth.attributes.position
   for(let j=0;j<points.count;j++){
     const t=(1.18-points.getY(j))/2.36
     points.setZ(j,.044*Math.sin(j%7*1.88)+.15*t*Math.sin(5*t));points.setX(j,points.getX(j)+t*t*.224)
   }
   cloth.computeVertexNormals()
   b.add(m.fabric,cloth,px,3.46,-19.29)
   for(const t of [-1,1]){
     b.cyl(m.oxidized,px+t*.457,4.66,-19.29,.064,.103,.064,10,half)
     b.beam(m.dark,[px+t*.402,4.66,-19.29],[px+t*.402,4.77,-20.16],.082)
   }
   b.box(m.stone,x+s*2.38,1.62,-17.36,.73,.84,.79,.044)
   b.box(m.trim,x+s*2.38,2.03,-17.36,.94,.115,.94,.023)
   lantern(b,m,x+s*2.38,2.47,-17.36,1.54)
   b.box(m.ink,x+s*2.38,2.9,-17.36,.75,.138,.75)
   b.cyl(m.dark,x+s*2.38,3.015,-17.36,.48,.22,.092,4)
 }
 b.box(m.cedar,x,4.86,-21,14.8,.41,2.14)
 for(const s of [-1,1]){
   for(const y of [1.38,1.53,4.49])b.box(m.oxidized,x+s*1.83,y,-20.755,.344,.065,.082)
   for(let j=0;j<5;j++){
     const xx=x+s*(1.927+j*.73)
     b.box(m.dark,xx,4.94,-19.88,.49,.288,.191)
     b.box(m.bronze,xx,4.94,-19.777,.142,.142,.04,0,0,.785)
   }
 }
 b.box(m.dark,x,5.39,-21,14.7,.81,2.2)
 for(let i=-9;i<=9;i++){
   b.box(m.cedar,x+i*.748,5.346,-19.74,.418,.42,1)
   b.box(m.oxidized,x+i*.748,5.345,-19.216,.255,.228,.065,0,0,.78)
 }
 canopy(b,m,x,5.86,-21,15.85,5.61,1.84)
 b.box(m.dark,x,5.16,-19.126,3.32,.948,.22,.043)
 plate(b,m,'CELESTIAL BUREAU',x,5.16,-18.996,3.11,.756)
}
function door(scene:T.Scene,m:Palette,s:number){
 const b=new Batch()
 for(let i=0;i<8;i++)b.box(m.red,-s*(i+.5)*.2125,1.7,0,.212,3.4,.167,.006)
 for(const y of [.18,1.07,2.38,3.22])b.box(m.cedar,-s*.85,y,0,1.69,.144,.254,.008)
 for(let i=0;i<5;i++)for(let j=0;j<8;j++){
  const xx=-s*(.225+.31*i),y=.352+j*.384
  b.cyl(m.bronze,xx,y,.101,.048,.058,.018,8,0,half)
 }
 b.cyl(m.oxidized,-s*1.39,1.6,.135,.164,.084,.144,10,0,half)
 for(const y of [.18,1.07,2.38,3.22]){
   b.box(m.oxidized,-s*.228,y,.134,.435,.107,.031)
   b.cyl(m.bronze,-s*.058,y,.146,.044,.228,.044,10)
   for(const dx of [.184,.38])b.cyl(m.brass,-s*dx,y,.158,.022,.025,.018,8,0,half)
 }
 b.ring(m.brass,-s*1.39,1.6,.175,.126,.008)
 b.ball(m.bronze,-s*1.39,1.58,.19,.072)
 b.ring(m.bronze,-s*1.39,1.469,.228,.123,.019)
 for(const dx of [.065,1.626])b.box(m.dark,-s*dx,1.7,0,.13,3.41,.262)
 const hinge=b.finish(scene,'Gate leaf')
 hinge.position.set(x+1.7*s,1.2,-21)
 return hinge
}
function table(b:Batch,m:Palette,cx:number,z:number,w:number,d:number){
 b.box(m.timber,cx,2.01,z,w,.16,d,.022)
 b.box(m.dark,cx,1.906,z,w-.063,.081,d-.052,.013)
 b.box(m.bronze,cx,1.959,z,w+.006,.008,d+.003)
 for(const s of [-1,1])for(const t of [-1,1]){
   const xx=cx+s*(w*.5-.121),zz=z+t*(d*.5-.117)
   b.box(m.cedar,xx,1.56,zz,.123,.72,.143,.009)
   b.box(m.dark,xx,1.306,zz,.135,.117,.154)
   b.beam(m.dark,[xx,1.655,zz],[xx-.235*s,1.887,zz],.065,.074)
 }
}
function hall(b:Batch,m:Palette){
 for(let i=0;i<33;i++)b.box(m.timber,x,1.22,-26.3-i*.395,12.4,.057,.392)
 for(const s of [-1,1]){
   b.box(m.plaster,x+s*3.98,3.48,-39,4.55,4.52,.26)
   b.box(m.timber,x+s*3.98,2.05,-39,4.55,1.66,.31)
   for(let i=0;i<16;i++)b.box(m.dark,x+s*(1.69+.29*i),4.04,-38.82,.076,2.51,.09)
   for(let j=0;j<5;j++)b.box(m.timber,x+s*3.98,3.08+j*.506,-38.78,4.55,.087,.103)
   for(let i=0;i<5;i++)column(b,m,x+s*4.64,1.2,-26.73-2.99*i)
   for(const h of [1.78,4.85])b.box(m.timber,x+s*5.73,h,-32.59,.3,1.22,12.8)
   for(let i=0;i<54;i++)b.box(m.dark,x+s*5.71,3.2,-26.42-i*.232,.063,2.51,.043)
   for(const h of [2.49,2.76,4,4.22])b.box(m.cedar,x+s*5.65,h,-32.59,.124,.058,12.8)
   for(let j=0;j<3;j++){
    const zz=-27.9-j*4
    b.box(m.timber,x,5.38,zz,12,.383,.348)
    lantern(b,m,x+s*3.24,4.35,zz,1.81)
   }
   table(b,m,x+s*3.63,-34.18,1.26,5.1)
   // Leave a clear writing bay on the near side. Rolls rest on the
   // actual cover height of each stack.
   for(let j=0;j<5;j++){
    const xx=x+s*3.55+.13*Math.sin(j*3+s),zz=-32.59-j*.783+s*.141
    const count=1+(j+(s+1))%3
    for(let k=0;k<count;k++){
      const a=.13*Math.sin(j*4+k+s),y=2.09+k*.079
      b.box(m.paper,xx,y+.034,zz,.5,.068,.364,0,a)
      b.box((j+k)%3?m.dark:m.silk,xx,y+.073,zz,.521,.012,.38,0,a)
    }
    if(j%2||s>0)b.cyl(m.paper,xx,2.155+count*.079,zz,.065,.496,.065,12,half)
   }
 }
 b.box(m.timber,x,5.73,-32.53,13,.35,13.6)
 b.box(m.cedar,x,4.92,-38.69,4,.42,.58)
 table(b,m,x+.82,-33.04,2.12,1.17)
 for(const s of [-1,1]) {
    const lx=x+s*2.33
    column(b,m,lx,1.2,-36.84)
    lantern(b,m,lx-s*.46,3.71,-36.68,1.56)
    b.box(m.dark,lx-s*.37,4.68,-36.68,1.1,.115,.188)
 }
 b.box(m.paper,x+.39,2.094,-32.588,.73,.008,.214,.002,.057)
 for(let i=0;i<3;i++){
   const xx=x+1.649+(i===2?0:(i-.5)*.126),y=i===2?2.256:2.151
   b.cyl(m.paper,xx,y,-33,.061,.634-i*.029,.061,16,0,half)
   b.cyl(i===2?m.silk:m.oxidized,xx,y,-32.91,.063,.043,.063,12,0,half)
 }
}
function specimen(court:T.Group,m:Palette){
 const b=new Batch()
 const tier=(mat:Mat,y:number,w:number,h:number,d:number)=>b.box(mat,0,y,0,w,h,d,.009)
 tier(m.dark,.033,1.361,.066,.614);tier(m.bronze,.075,1.349,.023,.631)
 tier(m.cedar,.133,1.303,.1,.584);tier(m.dark,.42,1.264,.49,.47)
 tier(m.bronze,.672,1.319,.034,.579);tier(m.timber,.721,1.374,.066,.657)
 tier(m.oxidized,.754,1.279,.022,.529)
 for(const s of [-1,1]){
   b.box(m.cedar,s*.3,.395,.223,.557,.409,.072,.017)
   b.box(m.ink,s*.3,.379,.258,.508,.218,.025)
   for(let i=0;i<4;i++){
    b.box(m.bronze,s*.3,.279+i*.069,.272,.471,.008,.018)
    b.box(m.bronze,s*(.539-i*.159),.378,.272,.007,.205,.018)
   }
   plate(b,m,s===-1?'PACKAGE  A':'PACKAGE  B',s*.301,.566,.292,.39,.102)
   for(let i=0;i<3;i++)b.cyl(m.bronze,s*.623,.197+.182*i,.29,.029,.048,.029,10,0,half)
   for(let j=0;j<2;j++)b.box(m.oxidized,s*.617,.129+j*.49,0,.068,.109,.612,.008)
   b.ring(m.bronze,s*.622,.374,.358,.052,.008)
   b.ball(m.brass,s*.621,.418,.353,.021)
 }
 for(const s of [-1,1])for(const y of [.111,.641]){
   b.box(m.oxidized,s*.6,y,.322,.114,.059,.035)
   b.cyl(m.brass,s*.61,y,.348,.016,.016,.016,8,0,half)
 }
 b.cyl(m.bronze,0,.382,.283,.016,.528)
 for(let i=0;i<31;i++)b.box(m.brass,(i-15)*.037,.121,.301,.006,i%5===0?.057:.031,.011)
 b.ring(m.bronze,0,.775,0,.176,.013)
 b.ring(m.oxidized,0,.775,0,.134,.009)
 for(let i=-6;i<=6;i++){
   const a=i*Math.PI/14
   b.box(m.brass,.154*Math.sin(a),.775+.154*Math.cos(a),.006,.008,i%3?.029:.046,.011,0,0,-a)
 }
 for(const s of [-1,1])b.box(m.oxidized,s*.156,.769,0,.078,.056,.069)
 b.ball(m.brass,0,.92,0,.026)
 const cabinet=b.finish(court,'Ownership model')
 cabinet.position.set(x+.8,2.091,-33.055)
 b.box(m.red,0,0,0,.314,.14,.082,.015)
 b.box(m.bronze,0,0,.045,.265,.091,.014,.008)
 b.box(m.red,0,0,.054,.228,.073,.009)
 b.box(m.brass,0,0,.066,.042,.042,.017,0,0,.785)
 for(const s of [-1,1])b.box(m.brass,s*.079,0,.063,.044,.009,.008)
 const tablet=b.finish(cabinet,'Resource')
 const ao=new T.Mesh(new T.PlaneGeometry(2.32,1.21),new T.MeshBasicMaterial({map:m.wash,transparent:true,depthWrite:false,color:'#170f09'}))
 ao.rotation.x=-half;ao.position.set(x+.82,2.093,-33.056);court.add(ao)
 return {cabinet,tablet}
}
export function approach(scene:T.Scene,m:Palette){
 const b=new Batch()
 bridge(b,m)
 // The masonry bears on a sloping, fractured rock shoulder.
 for(const side of [-1,1])for(let i=0;i<13;i++){
   const g=new T.DodecahedronGeometry(1,0)
   g.scale(1.63+.52*Math.sin(i),3.12+.57*Math.cos(i*3),1.6)
   b.add(m.stone,g,x+side*(4.33+.78*i),-2.84+.58*Math.sin(i*5),-17.27+Math.cos(i*6),.05,i*2,.28*side)
 }
 const gate=b.finish(scene,'Heavenly Gate')
 for(const s of [-1,1]){
  const leaves=branch(gate,m,x+s*8.43,4.236,-14.6,9,s<0)
  leaves.material.color.setHex(0x855934)
  branch(gate,m,x+s*5,3.97,-5,5,s<0)
 }
 const doors=[door(scene,m,-1),door(scene,m,1)]
 return {gate,doors}
}
export function courtInterior(scene:T.Scene,m:Palette){
 const b=new Batch()
 hall(b,m)
 const court=b.finish(scene,'Court')
 branch(court,m,x+2.4,3.8,-40.5,5.5)
 branch(court,m,x-6.67,3.53,-35,6,true).rotation.y=half
 branch(court,m,x+7,3.8,-36,7).rotation.y=-half
 const ao=new T.MeshBasicMaterial({map:m.wash,transparent:true,depthWrite:false,color:'#1a100a',opacity:.82})
 for(const [cx,cz,w,d] of [[x+.82,-33.04,3.82,2.1],[x-3.63,-34.18,2.62,7.28],[x+3.63,-34.18,2.62,7.28]]){
   b.add(ao,new T.PlaneGeometry(w,d),cx,1.252,cz,-half)
 }
 b.finish(court,'Bench contact')
 return {court,...specimen(court,m)}
}
