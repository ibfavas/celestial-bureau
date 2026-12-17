// Sample consecutive movement frames only. A cold shader or a quiet tab
// must never permanently force the visitor onto the slowest setting.
export class MotionQuality {
 level=0
 private count=0
 private slow=0
 private fast=0
 private backlog=0
 private until=0
 sample(ms:number,now:number,continuous:boolean){
   if(!continuous){this.backlog=0;return}
   this.backlog=ms>180?this.backlog+1:0
   if(now<this.until)return
   this.count++
   if(ms>26)this.slow++
   if(ms<22)this.fast++
   const blocked=this.backlog>=3
   if(!blocked&&this.count<(this.level===0?18:36))return
   const old=this.level
   if(blocked)this.level=3
   else if(this.slow>this.count*.55)this.level=Math.min(3,this.level+1)
   else if(this.fast>=this.count*.94)this.level=Math.max(0,this.level-1)
   if(old!==this.level)this.until=now+2200
   this.count=this.slow=this.fast=this.backlog=0
 }
 scale(full:number,width:number,late:boolean){
   if(this.level===3)return Math.min(full,width>=900&&late?.42:.58)
   if(this.level===2)return Math.min(full,.72)
   if(this.level===1)return Math.min(full,Math.max(.82,full*.78))
   return full
 }
}
