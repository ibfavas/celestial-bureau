import { CatmullRomCurve3, Vector3, MathUtils } from 'three'

import { chapters } from '../content/chapters.ts'
export { chapters, chapterAt } from '../content/chapters.ts'

export const gateX = -3.65
export const doorAngle = (p:number) => MathUtils.smoothstep(p,17.6,21.3) * Math.PI * .491
type Triplet = [number,number,number]
type Shot = [progress:number, eye:Triplet, aim:Triplet, fov:number, portrait?:[Triplet,Triplet,number]]
const x=gateX
export const shots:Shot[] = [
 [0,[0,1.46,4],[.29,.86,0],43,[[.38,1.49,4.3],[.49,1.46,0],55]],
 [4,[-.08,1.43,3.91],[.315,.84,0],43,[[.31,1.45,4.24],[.48,1.43,0],55]],
 [6.5,[-1.76,1.62,3.25],[-2.75,1.25,-2],46],
 [8.5,[x+.32,1.68,1.18],[x-.25,1.95,-7],49],
 [11,[x-.32,1.65,-3.8],[x,3.3,-21],47],
 [13,[x-.65,1.64,-5.85],[x-.8,3.45,-21],47],
 [15,[x-.38,1.61,-7.86],[x-1.94,4.13,-21],49,[[x,1.6,-7.6],[x,4.84,-21],73]],
 [17,[x-.28,1.61,-8.14],[x-1.86,4.08,-21],49,[[x,1.6,-7.9],[x,4.84,-21],73]],
 [19,[x,2.36,-15.34],[x,3.12,-21],48],
 [20.5,[x,2.84,-17.4],[x,3,-23],47],
 [22.6,[x,2.85,-22],[x,2.7,-30],46],
 [25,[x-.32,2.77,-27.6],[x+.24,2.45,-33],44],
 [29,[x-.23,2.8,-29.63],[x-.06,2.33,-33.5],41,[[x+.31,2.76,-29.1],[x+.83,3.06,-33.5],59]],
 [34,[x-.13,2.79,-29.76],[x-.012,2.33,-33.5],41,[[x+.36,2.73,-29.2],[x+.83,3.02,-33.5],59]],
 [37,[x-.92,2.82,-32.55],[x-.52,2.6,-36],43],
 [40,[x,2.83,-39],[x,3.8,-47],47],
 [43,[x,4.63,-46],[x,4.4,-51],46],
 [46,[x-.7,4.6,-48.1],[x+.34,4.76,-52],47,[[x-.33,4.72,-47.32],[-2.15,5.61,-52],69]],
 [49,[x-.5,4.6,-48.22],[x+.38,4.77,-52],47,[[x-.24,4.72,-47.39],[-2.15,5.61,-52],69]],
 [52,[x+2,4.65,-49.9],[5,4.5,-50],47],
 [56,[7,4.66,-50],[17,4.85,-50],48],
 [59,[12.42,4.67,-50],[22,6.77,-52.98],58,[[12.02,4.57,-50],[22,8.86,-50],72]],
 [61,[12.66,4.67,-50],[22,6.77,-52.96],58,[[12.21,4.57,-50],[22,8.86,-50],72]],
 [64,[20,4.62,-49],[20,4.2,-41],49],
 [67,[20,3.42,-41],[20,3.3,-34],47],
 [72,[20,3.4,-35],[19.74,3.23,-31],45,[[19.43,3.46,-35.34],[18.59,4.07,-31.85],62]],
 [75,[20,3.4,-34.65],[19.74,3.23,-31],45,[[19.43,3.46,-35.34],[18.59,4.07,-31.85],62]],
 [78,[20,3.4,-28],[20,3.3,-22],46],
 [82,[20,3.42,-18],[20,3.2,-11],47],
 [86,[20,3.39,-11],[19.81,3.09,-7],45,[[19.54,3.39,-11.07],[18.61,3.87,-7.4],61]],
 [89,[20,3.39,-10.75],[19.81,3.09,-7],45,[[19.54,3.39,-11.07],[18.61,3.87,-7.4],61]],
 [92,[20,3.45,-3],[20,4,3],48],
 [95,[20,5.83,4],[16,5.9,8],49],
 [98,[19.5,5.86,7],[1,4.04,-2.7],53,[[19.5,5.86,7],[1,6.83,-3.69],67]],
 [100,[19.2,5.86,7],[1,4,-3.18],53,[[19.2,5.86,7],[1,6.78,-4.02],67]],
]
// Equal spline segments, unequal scroll intervals. Ease at holds so adjacent
// travelling shots cannot pull the camera through a table during reading.
function track(portrait:boolean) {
 const frames=shots.map(([,eye,aim,fov,m])=>portrait && m ? m : [eye,aim,fov+(portrait?18:0)] as const)
 const curve=(key:0|1)=>new CatmullRomCurve3(frames.map(f=>new Vector3(...f[key])),false,'catmullrom',.38)
 const position=curve(0), target=curve(1)
 return (p:number)=>{
   const i=MathUtils.clamp(shots.findLastIndex(s=>p>=s[0]),0,shots.length-2)
   const a=shots[i][0], b=shots[i+1][0]
   let t=MathUtils.clamp((p-a)/(b-a),0,1)
   const hold=chapters.some(c=>c.at===a&&c.end===b)
   if(hold || chapters.some(c=>c.end===a)) t=t*t*(2-t)
   if(hold || chapters.some(c=>c.at===b)) t=t+t*t*(1-t)
   const u=(i+t)/(shots.length-1)
   const point=(c:CatmullRomCurve3)=>hold?c.points[i].clone().lerp(c.points[i+1],t):c.getPoint(u)
   return {eye:point(position),aim:point(target),fov:MathUtils.lerp(frames[i][2],frames[i+1][2],t)}
 }
}
export const landscape=track(false), portrait=track(true)

// The study overlooks the east valley at an angle to the bridge.
const pivot=new Vector3(gateX,0,.4), up=new Vector3(0,1,0)
export function fromStudy(point:Vector3) {
 return point.sub(pivot).applyAxisAngle(up,-.76).add(pivot)
}
export function frameAt(p:number,tall:boolean){
 const frame=(tall?portrait:landscape)(p)
 if(p<8.5){
   const {eye,aim}=frame
   const t=MathUtils.smoothstep(p,5,8.5)
   aim.lerp(fromStudy(aim.clone()),1-t)
   eye.lerp(fromStudy(eye.clone()),1-MathUtils.smoothstep(p,6.5,8.5))
 }
 return frame
}
