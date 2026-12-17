import * as T from 'three'
import {Batch} from './kit'
import {type Finish,half,foot,sides} from './architecture'
import {canvasMap} from './paper'

// Each piece shares the same turntable and bearing height. Indices match
// the project collection, including the challenge with no separate article.
export function instruments(parent:T.Group,m:Finish){
 const b=new Batch()
 const parts:T.Group[]=[]
 function mount(name:string){
   const item=b.finish(parent,name)
   item.visible=false;parts.push(item)
   return item
 }
 foot(b,m,0,0,0,1.08,1.08)
 b.cyl(m.oxidized,0,.089,0,.37,.175,.23,16)
 b.ring(m.brass,0,.052,0,.333,.012,half)
 for(const s of sides)b.beam(m.bronze,[.21*s,.1,0],[.49*s,.58,0],.049)
 b.ring(m.oxidized,0,.61,0,.49,.037)
 b.ring(m.bronze,0,.61,0,.47,.024,1.31)
 b.ring(m.brass,0,.61,0,.4,.014,.26,.97)
 b.cyl(m.bronze,0,.61,0,.018,1.08,.018,10,.46)
 for(const s of sides){
   b.cyl(m.oxidized,s*.486,.61,0,.066,.107,.059,10,half)
   b.cyl(m.brass,s*.541,.61,0,.034,.026,.034,8,half)
 }
 b.ball(m.jade,0,.61,0,.125)
 mount('Feed integrator')
 foot(b,m,0,0,0,1.13,.94)
 for(let i=0;i<3;i++){
   const w=1.04-i*.19,zz=-.29+i*.24
   b.box(m.stone,0,.125+i*.082,zz,w,.25+i*.164,.163)
   for(let j=-2;j<=2;j++)b.box(m.trim,j*w*.19,.295+i*.164,zz,.085,.095,.167)
   for(const s of sides)b.box(m.dark,s*w*.39,.163+i*.084,zz,.083,.33+i*.168,.195)
 }
 b.box(m.cedar,0,.661,.18,.41,.285,.34)
 b.box(m.ink,0,.103,-.383,.221,.206,.031)
 for(const s of sides){
   b.box(m.bronze,s*.058,.103,-.402,.094,.192,.013)
   b.box(m.dark,s*.091,.69,-.002,.036,.217,.03)
 }
 b.box(m.cedar,0,.226,-.4,.285,.039,.053)
 for(const s of sides)b.box(m.brass,s*.052,.119,-.414,.018,.022,.011)
 for(let j=-2;j<=2;j++)b.box(m.oxidized,j*.068,.695,-.002,.022,.136,.018)
 for(const s of sides)b.box(m.tile,0,.851,.18+s*.131,.61,.064,.317,0,0,0,s*.48)
 mount('Three lines of defence')
 // Optical bench. Three glass elements sit on separate sliding carriages.
 const glass=new T.MeshStandardMaterial({color:'#6aa49b',metalness:.23,roughness:.21,transparent:true,opacity:.24,depthWrite:false})
 const carriage=new Batch()
 for(const s of sides){
   foot(b,m,s*.172,0,0,.32,1.02)
   b.box(m.dark,s*.172,.036,0,.119,.072,.89)
   b.cyl(m.brass,s*.172,.041,-.451,.038,.024,.038,12,0,half)
 }
 for(const s of sides)b.cyl(m.bronze,s*.174,.066,0,.029,.92,.029,12,0,half)
 for(let i=0;i<3;i++){
   const z=i*.311-.31,r=.308+i*.033
   const part=i===1?carriage:b
   part.box(m.oxidized,0,.095,z,.53,.132,.132,.018)
   for(const s of sides){
     part.beam(m.bronze,[s*.18,.151,z],[s*r,.694,z],.037)
     part.ball(m.brass,s*r,.694,z,.045)
     part.cyl(m.brass,s*.208,.167,z,.027,.029,.027,8)
   }
   part.ring(i===1?m.oxidized:m.bronze,0,.694,z,r,.038)
   part.ring(m.brass,0,.694,z,r-.037,.009)
   if(!i)for(let j=0;j<48;j++){
     const a=j*Math.PI/24
     b.box(m.brass,r*Math.sin(a),.694+r*Math.cos(a),z-.038,.007,j%4?.018:.042,.006,0,0,-a)
   }
   part.add(glass,new T.SphereGeometry(1,28,12).scale(r-.038,r-.038,.059),0,.694,z)
 }
 for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3
   b.beam(m.bronze,[0,.694,.375],[.372*Math.sin(a),.694+.372*Math.cos(a),.328],.012)
 }
 b.cyl(m.jade,0,.69,.355,.079,.16,.081,14,0,half)
 for(let j=-5;j<=5;j++)b.box(m.brass,j*.033,.162,-.314,.007,.004,j%3?.044:.095)
 const lens=carriage.finish(mount('Peelr · sliding lenses'),'Focusing carriage')
 // A knurled focus wheel rides with the central glass.
 b.cyl(m.oxidized,.301,.108,0,.032,.139,.032,12,half)
 b.cyl(m.brass,.374,.108,0,.096,.042,.096,24,half)
 for(let j=0;j<18;j++){
   const a=j*Math.PI/9
   b.box(m.bronze,.375,.108+.096*Math.cos(a),.096*Math.sin(a),.044,.009,.009,0,0,0,a)
 }
 b.finish(lens,'Knurled focus wheel')
 foot(b,m,0,0,0,1.09,1.09)
 b.cyl(m.cedar,0,.086,0,.395,.172,.32,8)
 b.cyl(m.oxidized,0,.19,0,.34,.052,.33,8)
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   b.cyl(m.bronze,Math.cos(a)*.28,.513,Math.sin(a)*.28,.023,.61,.023,8)
   b.beam(m.bronze,[.426*Math.cos(a),.902,.426*Math.sin(a)],[.048*Math.cos(a),1.141,.048*Math.sin(a)],.019)
   for(const y of [.248,.774])b.cyl(m.brass,Math.cos(a)*.28,y,Math.sin(a)*.28,.038,.048,.038,8)
 }
 b.cyl(m.dark,0,.844,0,.423,.094,.39,8)
 b.cyl(m.oxidized,0,1.008,0,.465,.251,.051,8)
 b.ball(m.brass,0,1.164,0,.055)
 const watch=mount('SiteGuard · watch drum')
 b.cyl(m.bronze,0,.5,0,.073,.624,.073,12)
 b.cyl(m.jade,0,.524,0,.18,.481,.18,8)
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   b.box(m.oxidized,.193*Math.sin(a),.52,.193*Math.cos(a),.047,.483,.019,0,a)
 }
 for(let i=0;i<3;i++)b.cyl(m.brass,0,.37+i*.14,0,.194,.017,.194,8)
 const drum=b.finish(watch,'Slotted drum')
 foot(b,m,0,0,0,1.12,.89)
 b.box(m.timber,0,.096,0,.947,.19,.534,.022)
 for(const s of sides){
   b.cyl(m.oxidized,s*.366,.424,0,.051,.67,.045,12)
   b.ball(m.brass,s*.366,.781,0,.063)
 }
 b.cyl(m.oxidized,0,.645,0,.364,.23,.364,40,0,half)
 const dial=canvasMap(512,512,c=>{
   c.translate(256,256)
   const paper=c.createRadialGradient(-40,-35,13,0,0,254)
   paper.addColorStop(0,'#efdfb5');paper.addColorStop(.83,'#d6bf8e');paper.addColorStop(1,'#a28154')
   c.fillStyle=paper;c.fillRect(-256,-256,512,512)
   c.strokeStyle='#473e30'
   for(const r of [159,214,225,231]){
     c.lineWidth=r===214?3:1.4;c.beginPath();c.arc(0,0,r,Math.PI*.84,Math.PI*2.16);c.stroke()
   }
   for(let j=-40;j<=40;j++){
     c.save();c.rotate(j*.0515)
     c.fillStyle=j>29?'#913d29':'#302d26'
     c.fillRect(-1.5,-211,j%5?2:5,j%5?18:49);c.restore()
   }
   c.fillStyle='#3f3628';c.font='32px serif';c.textAlign='center';c.fillText('NetPulse',0,104)
   c.strokeStyle='#873a2d';c.lineWidth=4;c.beginPath();c.moveTo(-66,138)
   for(const [x,y] of [[-27,138],[-13,122],[0,158],[15,131],[25,138],[66,138]])c.lineTo(x,y)
   c.stroke()
 })
 b.add(new T.MeshStandardMaterial({map:dial,roughness:.88}),new T.CircleGeometry(.354,48),0,.645,-.117,0,Math.PI)
 b.ring(m.bronze,0,.645,-.112,.371,.045)
 for(const side of sides){
   b.cyl(m.brass,side*.366,.207,0,.081,.042,.074,12)
   b.cyl(m.bronze,side*.366,.638,-.055,.057,.208,.048,12,0,half)
 }
 const gauge=mount('NetPulse · interval gauge')
 b.cyl(m.ink,0,.107,0,.019,.377,.003,8)
 b.cyl(m.brass,0,0,0,.043,.042,.043,16,0,half)
 b.cyl(m.red,0,0,-.025,.023,.013,.023,12,0,half)
 const hand=b.finish(gauge,'Sweep hand');hand.position.set(0,.645,-.145)
 foot(b,m,0,0,0,1.11,.77)
 for(let i=0;i<13;i++){
   b.box(i%4?m.paper:m.trim,.008*Math.sin(i*4),.063+.032*i,0,.922,.031,.43,0,Math.sin(i*6)*.017)
   if(i%3===1)b.box(m.red,.394,.062+.032*i,-.218,.062,.012,.022)
 }
 for(const s of sides){
   b.box(m.timber,0,.251+s*.228,0,.969,.055,.466,.012)
   b.box(m.silk,s*.296,.25,0,.084,.519,.481)
   for(const dx of [-.026,.026])b.box(m.brass,s*.296+dx,.25,-.242,.004,.506,.005)
   b.cyl(m.oxidized,s*.296,.514,0,.038,.023,.038,10)
 }
 b.box(m.silk,0,.25,-.25,.945,.099,.016)
 b.cyl(m.red,0,.25,-.279,.122,.056,.126,12,0,half)
 b.box(m.brass,0,.25,-.313,.107,.107,.012,0,0,.785)
 mount('The Palm-Leaf Curse · sealed bundle')
 return {parts,hand,lens,drum}
}
