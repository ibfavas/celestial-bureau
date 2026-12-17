import * as T from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Batch,type Palette} from './kit'

import {canvasMap} from './paper'
const half=Math.PI/2
export function lantern(b:Batch,m:Palette,x:number,y:number,z:number,k=1){
 const shade=m.shade
 const r=.121*k
 b.add(shade,new T.BoxGeometry(r*2,.32*k,r*2),x,y,z)
 // Each paper panel has a raised pierced corner fret and an inset frame.
 for(const s of [-1,1]){
   for(const t of [-1,1]){
    b.cyl(m.dark,x+r*s,y,z+r*t,.012*k,.42*k,.012*k,8)
    for(const a of [-1,1]){
     b.box(m.bronze,x+r*s*.84,y+a*.131*k,z+r*t*1.02,.011*k,.057*k,.007*k)
     b.box(m.bronze,x+r*s*.71,y+a*.119*k,z+r*t*1.02,.047*k,.009*k,.007*k)
    }
   }
   for(const [dy,size,h,mat] of [[.164,.286,.022,m.dark],[.181,.31,.012,m.bronze],[.2,.271,.027,m.dark],[.22,.236,.015,m.bronze]] as const)
    b.box(mat,x,y+dy*k*s,z,size*k,h*k,size*k)
   for(let i=-4;i<=4;i++)
    b.box(m.brass,x+i*.027*k,y+s*.199*k,z+.137*k,.012*k,.012*k,.008*k,0,0,.785)
   b.cyl(m.bronze,x,y+s*.237*k,z,.04*k,.024*k)
 }
 b.cyl(m.dark,x,y+.57*k,z,.005*k,.68*k)
 b.ball(m.bronze,x,y-.27*k,z,.026*k)
 b.cyl(m.silk,x,y-.379*k,z,.021*k,.188*k,.011*k)
 for(let i=0;i<12;i++)b.cyl(m.red,x+Math.sin(i*2)*.017*k,y-.392*k,z+Math.cos(i*2)*.017*k,.002*k,(.15+i*.003)*k,.002*k,5,.11*Math.sin(i*2))
}
export function branch(parent:T.Object3D,m:Palette,x:number,y:number,z:number,w:number,flip=false){
 const leaves=new T.Mesh(new T.PlaneGeometry(w,w*.49),new T.MeshBasicMaterial({
   map:m.map('maple'),color:0xd5ae96,alphaTest:.41,side:T.DoubleSide
 }))
 leaves.material.onBeforeCompile=shader=>{
   shader.uniforms.gust=m.wind
   shader.vertexShader='uniform float gust;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float wave=sin(gust*.92+modelMatrix[3].x*.5+uv.x*3.)+.36*sin(gust*2.1+uv.y*4.);
    transformed.y+=wave*.033*(1.-uv.x)*(1.-uv.y);
    transformed.z+=wave*.036*(1.-uv.x);
   `)
 }
 leaves.position.set(x,y,z)
 if(flip)leaves.scale.x=-1
 parent.add(leaves)
 return leaves
}
export function study(scene:T.Scene,m:Palette,manager:T.LoadingManager) {
 const b=new Batch()
 for(let i=0;i<22;i++)b.box(m.timber,0,-.08,5.68-i*.27,11,.16,.266)
 for(const sx of [-5.1,-1.81,2.18,4.7]){
   b.cyl(m.trim,sx,.12,.54,.235,.24,.188)
   b.cyl(m.cedar,sx,1.72,.54,.155,3,.138,24)
   for(const y of [.28,.36,2.62,2.73])b.cyl(m.dark,sx,y,.54,.168,.045)
   for(let i=0;i<3;i++)b.box(m.timber,sx,2.7+i*.155,.54,.44+i*.39,.15,.46)
 }
 for(let j=0;j<=9;j++){
  const x=-1.81+.67*j
  b.box(m.timber,x,.505,.47,.113,1.01,.133,.009)
  b.box(m.dark,x,1.015,.47,.15,.036,.16)
  if(j===9)break
  for(const y of [.17,.68,.905])b.box(m.timber,x+.335,y,.47,.67,.087,.12,.006)
  for(let i=0;i<3;i++)b.box(m.cedar,x+.16+.21*i,.793,.47,.044,.152,.05)
  for(const i of [-1,1])b.box(m.cedar,x+.335+i*.15,.425,.47,.05,.56,.05,0,0,i*.56)
 }
 // Timber lintel, rafter ends and a hand-bound rolled bamboo blind.
 b.box(m.dark,0,2.77,.34,10,.3,.43)
 for(let i=0;i<40;i++)b.box(m.timber,-5+i*.26,2.97,.9,.119,.167,3.1,0,0,0,-.098)
 for(let i=0;i<24;i++)b.cyl(m.timber,-.67,2.38+i*.016,.392,.009,3.02,.009,6,half)
 for(let i=0;i<8;i++)b.box(m.ink,i*.406-2.09,2.57,.414,.012,.392,.017)
 b.cyl(m.dark,-.67,2.355,.39,.035,3.1,.035,16,half)
 lantern(b,m,1.57,1.68,.92,1.02)
 b.box(m.dark,-4.64,1.49,1.68,.145,3,2.3)
 for(let j=0;j<10;j++)b.box(m.cedar,-4.55,1.55,.72+j*.21,.055,2.94,.055)
 for(let j=0;j<11;j++)b.box(m.cedar,-4.55,.2+j*.26,1.66,.066,.045,2.23)
 b.cyl(m.cedar,-4.525,1.6,2.69,.147,3.2)
 // Mortised writing table with an inset top, lower moulding and corner caps.
 for(let j=0;j<5;j++)b.box(m.timber,1.345,.798,1.62+j*.283,2.78,.104,.282,.006)
 for(let j=0;j<2;j++){
  b.box(m.dark,1.35,.753-j*.073,2.18,2.837-j*.04,.05,1.46-j*.04,.009)
  b.box(m.bronze,1.35,.764-j*.081,2.18,2.843-j*.04,.008,1.47-j*.04)
 }
 for(const x of [.05,2.62])for(const z of [1.59,2.78])b.box(m.dark,x,.35,z,.14,.7,.14,.009)
 // Bound volumes, pigment dish and seal.
 for(let j=0;j<3;j++){
   const x=.117+j*.017, z=1.991-j*.012, a=.08-j*.19
   b.box(m.paper,x,.881+j*.062,z,.315,.054,.448,.005,a)
   for(const s of [-1,1])b.box(j===1?m.oxidized:m.ink,x,.881+j*.062+s*.027,z,.326,.007,.462,0,a)
   for(let i=0;i<4;i++)b.box(m.bronze,x-.14*Math.cos(a)+Math.sin(a)*(.14-i*.09),.914+j*.062,z+.14*Math.sin(a)+Math.cos(a)*(.14-i*.09),.043,.006,.005,0,a)
 }
 // Bound title slip on the upper volume, following the angle of its cover.
 const cover=canvasMap(256,384,c=>{
   c.fillStyle='#293835';c.fillRect(0,0,256,384)
   for(let i=0;i<384;i+=3){c.fillStyle='#fff7bd0a';c.fillRect(0,i,256,1)}
   c.fillStyle='#dbc38c';c.fillRect(118,22,110,157)
   c.strokeStyle='#7b532d';c.strokeRect(122,26,102,149)
   c.textAlign='center';c.fillStyle='#342c1c';c.font='22px serif'
   c.fillText('Celestial',173,62);c.fillText('Bureau',173,89)
   c.strokeStyle='#923d28';c.lineWidth=4;c.strokeRect(155,111,36,36)
   c.beginPath();c.moveTo(159,138);c.lineTo(172,118);c.lineTo(186,138);c.stroke()
   c.fillStyle='#af8d5c';c.fillRect(26,7,3,370)
   for(let y=32;y<370;y+=75)c.fillRect(0,y,30,4)
 })
 b.add(new T.MeshStandardMaterial({map:cover,roughness:.81}),new T.PlaneGeometry(.323,.459),.151,1.0365,1.967,-half,-.3)
 for(let i=0;i<3;i++){
   const x=.117+i*.017,z=1.991-i*.012,a=.08-i*.19
   for(const dy of [-.014,.004,.018])
     b.box(m.trim,x+Math.sin(a)*.224,.881+i*.062+dy,z+Math.cos(a)*.224,.314,.0014,.001,0,a)
 }
 // Graduated foot, fixed to the plinth of the existing Blender equatorial.
 for(let i=0;i<48;i++){
   const a=i*Math.PI/24
   b.box(i%4?m.brass:m.ink,.669+.173*Math.sin(a),.862,1.881+.173*Math.cos(a),.003,i%4?.008:.016,.002,0,a)
 }
 b.cyl(m.ink,1.048,.87,2.27,.124,.04,.143,36)
 b.cyl(m.red,1.048,.895,2.27,.108,.005,.105,36)
 b.ring(m.bronze,1.048,.896,2.27,.123,.008,half)
 b.box(m.jade,.828,.904,2.269,.103,.107,.098,.009,.35)
 b.box(m.bronze,.828,.956,2.269,.106,.014,.105,.004,.35)
 for(const y of [.859,.875,.941])b.box(m.oxidized,.828,y,2.269,.107,.006,.106,.002,.35)
 b.box(m.jade,.828,.966,2.269,.073,.012,.068,.003,.35)
 b.ball(m.jade,.828,.991,2.269,.038)
 for(let i=0;i<3;i++)b.ring(m.jade,.828,1.006,2.269,.029,.008,0,i*.65)
 // Brush pot and varied calligraphy brushes.
 const px=1.165, pz=1.905
 b.cyl(m.oxidized,px,.964,pz,.078,.228,.091,32)
 for(const y of [.858,.88,1.047,1.074])b.cyl(m.bronze,px,y,pz,y<1?.083:.095,.009,y<1?.083:.095,28)
 for(let i=0;i<24;i++){
   const a=i*Math.PI/12
   b.box(m.bronze,px+.085*Math.sin(a),.967,pz+.085*Math.cos(a),.013,.012,.006,0,a,Math.PI/4)
 }
 b.cyl(m.ink,px,1.08,pz,.08,.005)
 for(let i=0;i<7;i++){
   const a=.32-i*.099,h=.19+Math.sin(i*87)*.061,dz=pz+.04*Math.cos(i*4)
   const ox=px-a*.11
   b.cyl(i%2?m.bronze:m.dark,ox-a*h*.5,1.069+h*.5,dz,.009,h+.032,.008,10,a)
   b.cyl(m.brass,ox-a*h,1.07+h,dz,.01,.038,.01,10,a)
   b.cyl(m.ink,ox-a*(h+.05),1.115+h,dz,.016,.061,.002,12,a)
 }
 b.cyl(m.dark,.55,.864,2.787,.009,.496,.009,12,half)
 b.cyl(m.bronze,.31,.864,2.787,.01,.067,.01,10,half)
 b.cyl(m.ink,.237,.864,2.787,.014,.081,.001,10,half)
 const home=b.finish(scene,'Scholar’s Terrace')
 const scroll=new T.Group()
 scroll.position.set(.493,.859,2.493);scroll.rotation.y=-.14
 home.add(scroll)
 for(const s of [-1,1]){
  b.cyl(m.paper,s*.406,.046,0,.05,.475,.05,32,0,half)
  for(const t of [-1,1]){
    for(const r of [.036,.045])b.ring(m.trim,s*.406,.046,t*.238,r,.0009)
   b.cyl(m.dark,s*.406,.046,t*.26,.026,.06,.026,20,0,half)
   b.cyl(m.brass,s*.406,.046,t*.28,.029,.009,.029,20,0,half)
   for(let i=0;i<3;i++)b.cyl(m.bronze,s*.406,.046,t*(.195+i*.011),.0507,.004,.0507,24,0,half)
  }
 }
 b.finish(scroll,'Rollers')
 const sheet=new T.PlaneGeometry(.82,.47,40,6).rotateX(-half)
 const paper=new T.MeshStandardMaterial({map:m.manuscript,side:T.DoubleSide,roughness:.91})
 const ink=new T.Vector2(.5,.5)
 const reveal={value:0}
 paper.onBeforeCompile=shader=>{
   shader.uniforms.inkCenter={value:ink}
   shader.uniforms.reveal=reveal
   shader.fragmentShader='uniform vec2 inkCenter; uniform float reveal;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float wet = 1.0 - smoothstep(.01,.19,length((vMapUv-inkCenter)*vec2(1.,.55)));
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.241,.028,.013),reveal*wet*1.2*(1.-sampledDiffuseColor.a));
      diffuseColor.rgb *= 1. - reveal * wet * .105;
      diffuseColor.a=1.;
   `)
 }
 const page=new T.Mesh(sheet,paper)
 page.receiveShadow=true;scroll.add(page)
 const pos=sheet.attributes.position
 for(let i=0;i<pos.count;i++){
   const z=pos.getZ(i)
   pos.setZ(i,z+.0019*Math.sin(i*3.74)*(Math.abs(z)/.235)**4)
 }
 function flutter(t:number,over:boolean){
   for(let i=0;i<pos.count;i++){
    pos.setY(i,.0012*Math.sin(pos.getX(i)*59+pos.getZ(i)*11)+.035*Math.pow(Math.abs(pos.getX(i))/.41,12)+.004*Math.sin(16*pos.getX(i)+t)*Math.pow(pos.getZ(i)*2+.5,2))
   }
   pos.needsUpdate=true
   sheet.computeVertexNormals()
   reveal.value=over?1:0
 }
 const shade=m.wash
 const ao=new T.MeshBasicMaterial({map:shade,color:0x190d06,transparent:true,opacity:.87,depthWrite:false})
 for(const [x,z,w,d] of [[.671,1.881,.67,.62],[.814,2.28,.205,.18],[px,pz,.29,.28],[1.05,2.27,.39,.34],[.482,2.5,1.24,.78],[.13,2,.66,.7]]){
   const shadow=new T.Mesh(new T.PlaneGeometry(w,d),ao)
   shadow.rotation.x=-half;shadow.position.set(x,.852,z); home.add(shadow)
 }
 const glow=new T.Sprite(new T.SpriteMaterial({map:shade,color:0xff9b4a,opacity:.16,blending:T.AdditiveBlending,depthWrite:false}))
 glow.position.set(1.57,1.68,1.085);glow.scale.set(.87,1.01,1);home.add(glow)
 const maple=branch(home,m,1.64,2.42,-.06,3.85)
 branch(home,m,3.06,2.1,-1.4,3.4)
 branch(home,m,-3.74,2.7,-1.74,2.72,true)
 const {signal}=manager.abortController
 const task=new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder)
 task.load(m.url('equatorial.glb'),({scene:model})=>{
  if(signal.aborted){
   model.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
   return
  }
  const alloys=[m.oxidized,m.bronze,m.ink]
  let i=0
  model.traverse(o=>{if(o instanceof T.Mesh){o.material.dispose();o.material=alloys[i++];o.castShadow=o.receiveShadow=true}})
  model.scale.setScalar(.84);model.position.set(.669,.85,1.881);model.rotation.y=-.39;home.add(model)
 })
 return {home,scroll,maple,flutter,studyInteraction:{page,ink}}
}
