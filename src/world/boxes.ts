import { BoxGeometry, BufferAttribute, BufferGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// RoundedBoxGeometry expands its 3×3 face grid into triangle soup. Restore
// the source grid per face, retaining the seams, normals and triangle order.
const grid=new BoxGeometry(1,1,1,3,3,3).index!
export function indexedBox(w:number,h:number,d:number,r:number){
 const source=new RoundedBoxGeometry(w,h,d,1,r)
 const box=new BufferGeometry()
 box.setIndex(grid)
 for(const name of ['position','normal','uv']){
   const attr=source.getAttribute(name)
   const compact=new BufferAttribute(new Float32Array(96*attr.itemSize),attr.itemSize)
   for(let i=0;i<grid.count;i++)compact.copyAt(grid.getX(i),attr as BufferAttribute,i)
   box.setAttribute(name,compact)
 }
 return box
}

// Templates belong to one construction batch. Only a copy is transformed.
export function bevels(){
 const cache=new Map<string,BufferGeometry>()
 return (w:number,h:number,d:number,r:number)=>{
   const key=[w,h,d,r].join(',')
   let box=cache.get(key)
   if(!box){box=indexedBox(w,h,d,r);cache.set(key,box)}
   return box.clone()
 }
}
