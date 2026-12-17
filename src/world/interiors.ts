import * as T from 'three'
import {Batch} from './kit'
import {type Finish,half,foot,blind,post,rail,roof,lattice,bench,scrolls,banner,seeded,sides} from './architecture'
import {cliffPine,ledge,pine,pool,steps,terrace} from './landscape'
import {instruments} from './artifacts'
import {branch,lantern} from './study'
import {canvasMap} from './paper'

function hall(b:Batch,m:Finish,z:number,archive:boolean){
 const w=archive?8.4:10
 b.box(m.stone,20,-1.3,z,w+.66,6,11.47)
 for(let i=0;i<32;i++)b.box(m.timber,20,1.75,z+(i-15.5)*.357,w+.28,.1,.352)
 for(const s of sides){
   const x=20+s*(w/2-.25)
   for(let i=-2;i<=2;i++)post(b,m,x,1.8,z+i*2.6,3.77)
   b.box(m.dark,x,5.52,z,.294,.35,11.43)
   b.box(m.timber,x,2.26,z,.15,.91,10.44)
   for(let j=0;j<4;j++){
     const zz=z+(j-1.5)*2.6
     lattice(b,m,x,2.72,zz,2.43,2.36,true)
     if(archive&&j%2===0)b.box(m.paper,x+s*.084,3.91,zz,.036,2.32,2.39)
   }
   for(const end of sides){
     const zz=z+end*5.2,ww=w/2-1.86,xx=20+s*(1.6+ww/2)
     post(b,m,20+s*1.57,1.8,zz,3.75,.167)
     b.box(m.timber,xx,2.34,zz,ww,1.065,.205)
     lattice(b,m,xx,2.9,zz,ww,2.19)
     b.box(m.plaster,xx,4,zz+end*.121,ww,2.35,.09)
     b.box(m.stone,20,1.826,zz,3.14,.078,.33)
     for(let j=0;j<3;j++)b.box(m.cedar,20+s*(1.69+.093*j),3.42,zz-end*(.21+.12*j),.077,3.23,.32,0,s*.71)
   }
 }
 for(const dz of [-5.2,-2.6,0,2.6,5.2]){
   b.box(m.timber,20,5.29,z+dz,w,.303,.306)
   b.box(m.cedar,20,5.092,z+dz,w,.141,.229)
   for(const s of sides)b.beam(m.dark,[20+s*(w/2-.23),4.5,z+dz],[20+s*(w/2-1.15),5.25,z+dz],.132,.166)
 }
 b.box(m.dark,20,5.74,z,w+.43,.232,11.59)
 for(let j=-8;j<=8;j++)b.box(m.timber,20+j*.47,5.571,z,.116,.177,11.4)

 b.box(m.dark,20,4.845,z-5.42,4.23,.53,.203)
 b.box(m.oxidized,20,4.845,z-5.535,2.63,.414,.06)
 for(let k=-2;k<=2;k++)b.box(m.bronze,20+k*.43,4.845,z-5.572,.165,.165,.025,0,0,.785)
}
function rack(b:Batch,m:Finish,x:number,z:number){
 b.box(m.dark,x,3.61,z,2.12,1.91,.137)
 for(const s of sides)b.box(m.cedar,x+s*1.023,3.34,z,.13,3.08,.253)
 for(const y of [2.79,3.47,4.48])b.box(m.timber,x,y,z-.114,2.12,.099,.181)
 for(let j=0;j<8;j++){
   const xx=x-.83+j*.239,h=.38+.13*(j%3)
   b.cyl(m.cedar,xx,4.06,z-.209,.031,h,.04,8)
   b.box(m.bronze,xx,4.09-h/2,z-.21,.074,.154,.087)
   if(j%2)b.box(m.oxidized,xx,4.07+h/2,z-.209,.185,.092,.099)
   else b.ring(m.bronze,xx,4.09+h/2,z-.21,.08,.019)
   b.box(m.bronze,xx,4.31,z-.15,.051,.045,.233)
 }
 for(let j=0;j<4;j++){
   b.box(m.cedar,x-.753+j*.5,3.115,z-.151,.455,.51,.115)
   b.box(m.bronze,x-.753+j*.5,3.115,z-.221,.126,.099,.023)
 }
}
export function workshop(group:T.Group,m:Finish){
 const b=new Batch()
 hall(b,m,-32,false)
 terrace(b,m,20,1.8,-40.73,9.81,6.1,9,6)
 for(const s of sides){
   rail(b,m,[20+s*2.25,1.8,-43.78],[20+s*4.64,1.8,-43.78],2,true)
   rail(b,m,[20+s*4.64,1.8,-43.78],[20+s*4.64,1.8,-37.71],4)
 }
 b.finish(group,'Makers’ court and joinery hall')
 roof(b,m,20,6.09,-32,12.16,13.5,2.18)
 const tiles=b.finish(group,'Workshop roof')
 const interior=new T.Group();group.add(interior)
 // A trestle with casting stock, pattern board and a dismantled gear.
 rack(b,m,17.01,-29.11)
 bench(b,m,16.42,1.8,-32.21,1.06,4.26)
 for(let i=0;i<9;i++)b.cyl(i%2?m.oxidized:m.bronze,16.18+(i%3)*.133,2.79+Math.floor(i/3)*.114,-33.04,.063,1.87,.063,9,0,half)
 for(let i=0;i<3;i++)b.ring(m.bronze,16.324,3.074,-31.17+i*.09,.352,.047)
 for(let i=0;i<12;i++)b.box(m.brass,16.324+.42*Math.cos(i*Math.PI/6),3.074+.42*Math.sin(i*Math.PI/6),-31.17,.117,.064,.091,0,0,i*Math.PI/6)
 bench(b,m,22.77,1.8,-31.69,2.51,1.53)
 rack(b,m,22.72,-30.91)
 scrolls(b,m,23.33,2.72,-32.13,5)
 b.box(m.chart,22.27,2.729,-31.76,.967,.011,.967,0,.13)
 // Suspended plans and a measured optical inspection table.
 banner(b,m,18.46,5.06,-29.38,.72,1.81)
 b.box(m.plaster,17.61,4.035,-29.37,.93,1.912,.033)
 b.add(m.chart,new T.PlaneGeometry(.898,.9),17.61,4.138,-29.396,0,Math.PI)
 for(const h of [3.08,5])b.cyl(m.dark,17.61,h,-29.39,.043,1.07,.043,12,half)
 b.box(m.timber,17.98,5.11,-29.385,3.98,.126,.17)
 b.box(m.timber,17.69,5.06,-31.053,4.89,.137,.182)
 lantern(b,m,17.29,4.055,-31.053,1.19)
 bench(b,m,18.3,1.8,-31.82,2.48,1.67)
 b.add(m.chart,new T.PlaneGeometry(.84,.84),17.682,2.735,-32.11,-half,.148)
 scrolls(b,m,17.61,2.721,-31.53)
 b.box(m.bronze,18.48,2.741,-32.531,1.66,.032,.114)
 for(let i=0;i<44;i++)b.box(m.ink,17.696+i*.036,2.76,-32.556,.006,.009,i%5?.032:.068)
 foot(b,m,18.572,2.738,-31.86,1.72,1.52)
 b.cyl(m.dark,18.572,2.785,-31.86,.628,.122,.59,32)
 b.cyl(m.bronze,18.572,2.852,-31.86,.573,.031,.573,32)
 for(let i=0;i<72;i++){
   const a=i*Math.PI/36
   b.box(m.brass,18.572+Math.sin(a)*.605,2.842,-31.86+Math.cos(a)*.605,.01,.009,i%6?.024:.049,0,a)
 }
 b.finish(interior,'Cutting room, casting stock and plans')
 const stand=new T.Group();stand.position.set(18.572,2.868,-31.86);interior.add(stand)
 return {stand,interior,tiles,...instruments(stand,m)}
}

export function garden(group:T.Group,m:Finish){
 const b=new Batch()
 // Narrow the deck between the two halls. Its reflection courts occupy
 // the side bays, allowing the archive roof to emerge through the branches.
 const z=-20.96
 for(let i=0;i<33;i++)b.box(m.timber,20,1.735,-26.16+i*.328,3.47,.131,.322)
 for(const s of sides){
   const xx=20+s*1.615
   b.box(m.dark,xx,1.49,z,.32,.395,11.18)
   rail(b,m,[xx,1.8,-26.23],[xx,1.8,-15.67],6)
   for(let i=0;i<4;i++)b.box(m.stone,xx,.6,-26.21+i*3.49,.49,1.84,.52)
   pool(b,m,20+s*3.81,z,4.2,10.92)
   ledge(b,m,20+s*6.97,1.51,z,3.07,8,12.2)
 }
 pine(b,m,13.09,1.45,-18.07,6.13,1.93,-1)
 pine(b,m,26.66,1.43,-22.83,4.98,-1.08)
 ledge(b,m,16.57,1.65,-21.03,2.67,4,2.14)
 pine(b,m,16.57,1.65,-21.03,4.87,1.15)
 for(const s of sides)post(b,m,20+s*1.615,1.8,-23.77,3.16)
 b.box(m.timber,20,4.9,-23.77,4.11,.254,.24)
 roof(b,m,20,5.22,-23.77,5.69,3.57,.94,false)
 banner(b,m,21.14,4.76,-23.79,.56,1.44)
 branch(group,m,23.87,4.67,-17.75,7)
 b.finish(group,'Reflection pools and covered crossing')
}

function stacks(b:Batch,m:Finish,x:number,z:number,w:number,seed:number){
 const rand=seeded(seed)
 b.box(m.dark,x,3.34,z,w,3.08,.51)
 for(let i=0;i<=5;i++)b.box(m.timber,x,1.912+i*.554,z-.102,w+.122,.072,.674)
 for(let j=0;j<=3;j++)b.box(m.cedar,x+w*(j/3-.5),3.325,z-.13,.08,2.86,.667)
 for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   const xx=x+w*(j-1)/3,yy=1.951+i*.554
   if(i===0||rand()<.23){
     for(const s of sides){
       b.box(m.cedar,xx,yy+.255+s*.113,z-.34,w/3-.11,.207,.219)
       b.box(m.bronze,xx,yy+.255+s*.113,z-.458,.152,.072,.027)
       b.box(m.ink,xx,yy+.255+s*.113,z-.474,.096,.023,.012)
     }
   }else if(rand()<.35){
     const r=.062+rand()*.016,rows=rand()<.4?2:3
     for(let row=0;row<rows;row++)for(let k=0;k<3-row;k++){
       const xxx=xx+(k-1+row*.5)*r*2,yyy=yy+r*(1+row*Math.sqrt(3)),front=z-.43-rand()*.084
       b.cyl(rand()<.65?m.paper:m.plaster,xxx,yyy,front+.268,r,.536,r,10,0,half)
       b.cyl(m.cedar,xxx,yyy,front-.016,r*.43,.041,r*.43,8,0,half)
     }
   }else{
     const n=3+Math.floor(rand()*4)
     let bottom=yy
     for(let k=0;k<n;k++){
       const off=(rand()-.5)*.084,cover=[m.jade,m.dark,m.silk,m.oxidized][(seed+i+j+Math.floor(k/3))%4]
       const width=w*(.195+.042*rand()),h=.061+.016*rand(),front=z-.397-rand()*.056
       b.box(m.paper,xx+off,bottom+(h-.014)/2,front+.221,width,h-.014,.428)
       b.box(cover,xx+off,bottom+h-.007,front+.221,width+.018,.014,.446)
       b.box(cover,xx+off,bottom+h/2,front,width,h,.02)
       b.box(m.plaster,xx+off+width*.21,bottom+h/2,front-.012,width*.29,h*.63,.008)
       bottom+=h
     }
   }
 }
 b.box(m.dark,x,4.787,z-.104,w+.256,.126,.749)
}
export function archive(group:T.Group,m:Finish){
 const b=new Batch()
 hall(b,m,-10,true)
 b.finish(group,'Archive hall')
 roof(b,m,20,6.09,-10,10.56,13.5,2.18)
 const tiles=b.finish(group,'Archive roof')
 const raise=blind(group,m,20,4.56,-15.15,2.84,2.64)
 const interior=new T.Group();group.add(interior)
 for(const s of sides){
   stacks(b,m,20+s*2.536,-5.81,2.48,s+5)
   stacks(b,m,20+s*2.638,-9.41,2.19,s+19)
   for(const dz of [-13.91,-10.82,-7.32]){
     b.box(m.timber,20+s*3.26,5.06,dz,1.44,.13,.18)
     b.box(m.dark,20+s*2.77,3.382,dz,.126,3.165,.148)
   }
 }
 bench(b,m,22.28,1.8,-12.574,2.02,1.38)
 scrolls(b,m,22.63,2.72,-12.91,5)
 b.box(m.chart,21.932,2.732,-12.48,.824,.017,.824,0,-.195)
 // Index chest in the front reading bay, leaving the centre aisle clear.
 const x=18.62,z=-7.4
 bench(b,m,x,1.8,z,1.69,1.18,.789)
 foot(b,m,x,2.59,z,2.03,1.4)
 const labels=new T.MeshStandardMaterial({roughness:.9,map:canvasMap(256,384,c=>{
   c.fillStyle='#e6cf9f';c.fillRect(0,0,256,384)
   c.font='bold 41px serif';c.textAlign='center'
   for(let i=0;i<6;i++){
     c.fillStyle='#8d3926';c.fillRect(13,i*64+19,23,23)
     c.strokeStyle='#926238';c.strokeRect(4,i*64+4,248,56)
     c.fillStyle='#3b2a1c';c.fillText(['I','II','III','IV','V','VI'][i],132,i*64+45)
   }
 })})
 b.box(m.dark,x,2.935,z+.169,1.413,.698,.499)
 for(const s of sides){
   b.box(m.timber,x+s*.68,2.935,z-.229,.053,.701,.392)
   b.box(m.bronze,x+s*.679,2.937,z-.436,.041,.679,.036)
   b.box(m.bronze,x,2.936+s*.321,z-.438,1.366,.03,.036)
 }
 for(const s of sides)b.box(m.timber,x,2.94+s*.366,z,1.527,.083,.956,.01)
 for(const s of sides)for(let j=0;j<3;j++){
   if(s===-1&&j===1)continue
   b.box(m.cedar,x+(j-1)*.447,2.931+s*.157,z-.427,.426,.289,.074)
   const tag=new T.PlaneGeometry(.191,.051),uv=tag.attributes.uv
   for(let k=0;k<uv.count;k++)uv.setY(k,(uv.getY(k)+2-j+(s===1?3:0))/6)
   b.add(labels,tag,x+(j-1)*.447,3.026+s*.157,z-.468,0,Math.PI)
   b.box(m.bronze,x+(j-1)*.447,3.026+s*.157,z-.464,.211,.065,.007)
   b.box(m.bronze,x+(j-1)*.447,2.934+s*.157,z-.469,.142,.098,.029)
   b.cyl(m.oxidized,x+(j-1)*.447,2.945+s*.157,z-.49,.035,.053,.029,10,0,half)
   for(const side of sides)b.cyl(m.brass,x+(j-1)*.447+side*.051,2.934+s*.157,z-.488,.008,.012,.008,7,0,half)
   b.ring(m.brass,x+(j-1)*.447,2.892+s*.157,z-.507,.053,.011)
 }
 scrolls(b,m,18.29,3.349,-7.707,4)
 for(let i=0;i<4;i++)b.box(i%2?m.paper:m.plaster,18.94+i*.006,3.353+i*.009,-7.414,.499,.009,.539,0,.11-i*.038)
 b.box(m.red,19.039,3.472,-7.5,.129,.176,.134,.008)
 b.box(m.timber,18.361,5.054,-7.535,3.79,.121,.19)
 lantern(b,m,17.85,4.05,-7.525,1.152)
 lantern(b,m,22.65,4.07,-12.616,1.23)
 b.finish(interior,'Archive stacks and accession cabinet')
 b.box(m.cedar,0,0,0,.426,.289,.067)
 b.box(m.oxidized,0,0,-.041,.209,.144,.037)
 b.cyl(m.brass,0,.027,-.078,.031,.045,.034,12,0,half)
 b.ring(m.brass,0,-.039,-.091,.067,.014)
 b.box(m.timber,0,-.104,.29,.41,.06,.554)
 for(const s of sides)b.box(m.dark,s*.196,-.012,.29,.028,.177,.554)
 for(let i=0;i<6;i++)b.box(i%2?m.paper:m.plaster,0,-.055+i*.028,.29,.35,.027,.454,0,.034*Math.sin(i*4))
 b.box(m.silk,0,.103,.29,.067,.009,.458)
 b.cyl(m.red,0,.116,.224,.047,.021,.044,12)
 const drawer=b.finish(interior,'Index drawer')
 drawer.position.set(x,2.774,z-.427)
 return {drawer,interior,tiles,raise}
}
function moonGate(b:Batch,m:Finish){
 const panel=new T.Shape()
 panel.moveTo(-4,0);panel.lineTo(-4,4.31);panel.lineTo(4,4.31);panel.lineTo(4,0)
 const r=1.963,cy=1.694,a=Math.asin(cy/r)
 panel.absarc(0,cy,r,-a,Math.PI+a,false);panel.lineTo(-4,0)
 b.add(m.plaster,new T.ExtrudeGeometry(panel,{depth:.4,bevelEnabled:false,curveSegments:36}),20,1.8,-3.954)
 for(let i=0;i<41;i++){
   const t=-a+(i+.5)*(Math.PI+2*a)/41
   b.box(i%5?m.slate:m.stone,20+2.052*Math.cos(t),1.8+cy+2.052*Math.sin(t),-3.749,.249,.194,.594,0,0,t-half)
 }
 b.box(m.dark,20,6.12,-3.75,8.27,.153,.742)
 roof(b,m,20,6.412,-3.75,8.92,1.76,.59,false)
}
export function overlook(group:T.Group,m:Finish){
 const b=new Batch()
 terrace(b,m,20,1.8,-4,8.5,.78,8,1)
 moonGate(b,m)
 steps(b,m,20,1.8,-3.61,16,.46,.15,3.84)
 for(const s of sides){
   ledge(b,m,20+s*3.94,2.14,-1.85,3.94,8,5.04)
   ledge(b,m,20+s*4.49,3.37,1.94,4.68,9,5.88)
 }
 pine(b,m,24.018,2.14,-1.939,5.96,-1.627)
 pine(b,m,15.478,3.37,1.97,4.28,1.39)
 terrace(b,m,20,4.2,7.145,11.86,6.79,10,6)
 rail(b,m,[14.27,4.2,4.01],[17.876,4.2,4.01],3)
 rail(b,m,[22.124,4.2,4.01],[25.73,4.2,4.01],3)
 for(const s of sides)rail(b,m,[20+s*5.73,4.2,4.01],[20+s*5.73,4.2,10.27],4)
 rail(b,m,[14.27,4.2,10.27],[25.73,4.2,10.27],7)
 cliffPine(b,m,12.66,3.68,8.591,5.324,1.697)
 // Last desk looks back towards the first one, across the ravine.
 bench(b,m,16.24,4.2,5.362,2.793,1.36,.892)
 // The map sits on a sloping writing board. Develop the ink already
 // packed in the opening illustration without redrawing its canvas.
 const completion={value:0}
 const print=new T.MeshStandardMaterial({map:m.manuscript,roughness:.95})
 print.onBeforeCompile=shader=>{
   shader.uniforms.completion=completion
   shader.fragmentShader='uniform float completion;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     float wet=1.-smoothstep(completion-.047,completion+.047,vMapUv.x);
     float ink=clamp(1.36*(1.-sampledDiffuseColor.a),0.,1.);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.013,.006),wet*ink);
     diffuseColor.a=1.;
   `)
 }
 const slope=-.21
 const page=new T.PlaneGeometry(1.52,.91,28,6).rotateX(-half)
 const pos=page.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i)
   pos.setY(i,.043*Math.pow(Math.abs(x)/.76,18)+.002*Math.sin(14*x+9*z))
 }
 page.computeVertexNormals()
 b.box(m.dark,16.37,5.29,5.36,1.7,.035,1.005,.009,0,slope)
 b.box(m.timber,15.64,5.258,5.36,.07,.332,.96)
 foot(b,m,16.37,5.092,5.36,2.2,1.34)
 b.add(print,page,16.375,5.313,5.36,0,0,slope)
 for(const s of sides){
   const x=16.387+s*.754,y=5.366-s*.161
   b.cyl(m.paper,x,y,5.36,.059,.918,.059,20,0,half)
   b.cyl(m.dark,x,y,5.36,.028,1.03,.028,12,0,half)
   for(const t of sides){
     b.cyl(m.brass,x,y,5.36+t*.489,.037,.023,.037,12,0,half)
     b.ring(m.trim,x,y,5.36+t*.46,.047,.003)
   }
 }
 scrolls(b,m,15.22,5.092,5.009,4)
 const sealX=17.331,sealZ=5.894
 b.box(m.red,sealX,5.225,sealZ,.181,.266,.198,.016)
 b.box(m.bronze,sealX,5.131,sealZ,.196,.073,.212)
 foot(b,m,sealX,5.092,sealZ,.47,.43)
 b.box(m.bronze,sealX,5.346,sealZ,.19,.028,.208)
 b.cyl(m.oxidized,sealX,5.383,sealZ,.067,.066,.048,8)
 b.ball(m.jade,sealX,5.44,sealZ,.055)
 foot(b,m,17.381,5.092,5.112,.66,.58)
 b.cyl(m.ink,17.381,5.131,5.112,.183,.078,.177,24)
 b.ring(m.bronze,17.381,5.17,5.112,.159,.014,half)
 b.cyl(m.dark,17.381,5.185,5.149,.014,.647,.013,10,0,half)
 b.cyl(m.brass,17.381,5.185,5.447,.016,.064,.016,10,0,half)
 b.cyl(m.ink,17.381,5.185,5.521,.013,.084,.001,10,0,half)
 post(b,m,14.628,4.2,4.504,3.33)
 post(b,m,14.628,4.2,8.745,3.33)
 b.box(m.dark,14.628,7.544,6.61,.306,.261,5.42)
 b.box(m.cedar,15.388,7.54,4.504,1.864,.213,.19)
 b.beam(m.dark,[14.628,6.711,4.504],[15.49,7.538,4.504],.135)
 lantern(b,m,16.053,6.542,4.504,1.135)
 b.finish(group,'Moon gate and return terrace')
 branch(group,m,14.22,6.029,-1.77,8.21,true)
 branch(group,m,24.42,7.141,4.81,6.65)
 branch(group,m,16.14,7.174,4.44,7.138,true).rotation.y=.68
 return completion
}
