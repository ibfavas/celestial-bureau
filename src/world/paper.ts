import * as T from 'three'

export function canvasMap(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 draw(el.getContext('2d')!)
 const map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
export function wash(){
 return canvasMap(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#ffffffff');g.addColorStop(.35,'#ffffffaa');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
}
export function lanternPaper(){
 return new T.MeshBasicMaterial({map:canvasMap(256,256,c=>{
  const g=c.createRadialGradient(128,144,0,128,144,171)
  g.addColorStop(0,'#fff9c8');g.addColorStop(.65,'#ffbf60');g.addColorStop(1,'#c3682a')
  c.fillStyle=g;c.fillRect(0,0,256,256)
  c.fillStyle='#71361635'
  for(let i=0;i<256;i+=5)c.fillRect(0,i,256,1)
  c.strokeStyle='#572d1e9a';c.lineWidth=3
  for(const side of [1,-1]){
    c.save();if(side<0){c.translate(256,256);c.rotate(Math.PI)}
    for(let i=0;i<2;i++)c.strokeRect(5+i*11,6+i*11,246-i*22,244-i*22)
    c.restore()
  }
 })})
}
export function manuscript(){
 return canvasMap(1024,512,c=>{
  let seed=416
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const size=c.createLinearGradient(0,0,0,512)
  for(const [t,tint] of [[0,'#9f7849'],[.023,'#d7b987'],[.5,'#e7cfa5'],[.964,'#dfc494'],[1,'#aa834d']] as const)size.addColorStop(t,tint)
  c.fillStyle=size;c.fillRect(0,0,1024,512)
  for(let i=0;i<36000;i++){
   c.fillStyle=i%2?'#613e1510':'#fff3ce22';c.fillRect(rnd()*1024,rnd()*512,rnd()*6,1.4)
  }
  for(let j=0;j<3;j++){
   c.strokeStyle='#886739';c.lineWidth=j===2?3:1
   c.strokeRect(42+j*5,24+j*5,940-j*10,464-j*10)
  }
  c.save();c.beginPath();c.rect(58,40,908,432);c.clip()
  for(let l=0;l<6;l++){

    let noise=0
    for(let i=0;i<954;i++){
     noise=noise*.94+rnd()*10-5
     const y=202+l*44+45*Math.sin(i*.011+l)+32*Math.cos(i*.027+l*7)+noise+15*Math.sin(i*.08+l)

     const g=c.createLinearGradient(0,y,0,y+95)
     g.addColorStop(0,'rgba(45,53,44,'+(.31+l*.083)+')');g.addColorStop(1,'#73543600')
     c.fillStyle=g;c.fillRect(50+i,y,1,92)
     if(i%6===0&&rnd()<.66){
      const h=rnd()*23+l*3
      c.fillStyle='#232c22a8';c.fillRect(50+i,y-h,1,h+7)
      for(let k=0;k<12;k++)c.fillRect(50+i-rnd()*k*.8,y-h+k*h/12,rnd()*k*1.5,1.9)
     }
    }
  }
  c.restore()
  // One hidden route, found under the pointer here and completed at the
  // return desk. Each lozenge corresponds to a stop on the chapter rail.
  const stops=[[107,321],[222,238],[342,271],[453,174],[550,197],[646,233],[732,212],[815,113]] as const
  c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=.92
  c.fillStyle=c.strokeStyle='#000';c.lineWidth=10
  c.beginPath();c.moveTo(...stops[0])
  for(let i=1;i<stops.length;i++){
    const [x,y]=stops[i], [prev,h]=stops[i-1]
    c.bezierCurveTo(prev+51,h,x-37,y,x,y)
  }
  c.stroke()
  for(const [i,[x,y]] of stops.entries()){
    c.save();c.translate(x,y);c.rotate(Math.PI/4)
    c.fillRect(-14,-14,28,28)
    if(i===stops.length-1){c.lineWidth=8;c.strokeRect(-29,-29,58,58)}
    c.restore()
  }
  c.restore();c.fillStyle='#963622';c.beginPath();c.arc(654,135,32,0,7);c.fill()
  c.fillRect(885,394,42,43);c.strokeStyle='#e3c79b';c.strokeRect(890,399,32,33)
  c.fillStyle='#42382b';c.font='small-caps 24px serif';c.fillText('The Celestial Bureau',96,86)
  c.font='italic 16px serif';c.fillText('An Archive of Imperfections',98,109)
 })
}
