import * as T from 'three'
import {lanternPaper,manuscript,wash} from './paper'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {bevels} from './boxes'

export type Mat = T.Material
export type Point = [number,number,number]
export function palette(loader:T.TextureLoader) {
 const wind={value:0}
 const url=(file:string)=>(import.meta.env.BUREAU_WORLD||'/world/')+file
 const maps=new Map<string,T.Texture>()
 // Decode and orient the scans before handing them to WebGL. ImageBitmap
 // ignores UNPACK_FLIP_Y_WEBGL, so do that work in the decoder.
 const bitmaps=typeof createImageBitmap==='function'
   ?new T.ImageBitmapLoader(loader.manager).setOptions({imageOrientation:'flipY',premultiplyAlpha:'none'})
   :null
 const {signal}=loader.manager.abortController
 function map(file:string) {
   if(!maps.has(file)){
    const src=url(file+'.webp')
    const m=bitmaps?new T.Texture():loader.load(src)
    if(bitmaps)bitmaps.load(src,image=>{
      if(signal.aborted){image.close();return}
      m.image=image
      m.needsUpdate=true
      m.addEventListener('dispose',()=>image.close())
    })
    m.wrapS=m.wrapT=T.RepeatWrapping
    m.anisotropy=4
    if(!file.endsWith('-normal')) m.colorSpace=T.SRGBColorSpace
    maps.set(file,m)
   }
   return maps.get(file)!
 }
 // Scans share UVs across colour and roughness. Keep the measured grain
 // under worn lacquer, including on the cut ends of the shorter rails.
 function surface(color:string,file?:string,roughness=.76,metalness=0,normal=0) {
   const grain=file==='dark_wood'||file==='lacquered_cherry_wood'
   const mat=new T.MeshStandardMaterial({color,roughness,metalness,
     map:file?map(file):null,normalMap:normal?map(file+'-normal'):null,
     normalScale:new T.Vector2(normal,normal),
     vertexColors:grain||file==='granite_wall'||file==='mossy_stone_wall'||file==='grey_roof_tiles'})
   mat.userData.grain=grain
   mat.userData.stone=file==='granite_wall'||file==='mossy_stone_wall'
   const packed=grain||file==='granite_wall'||file==='green_metal_rust'
   mat.customProgramCacheKey=()=>packed?'scanned-finish':'mineral'
   mat.onBeforeCompile=shader=>{
     if(packed)shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor = clamp(roughnessFactor + .36 * (sampledDiffuseColor.a - .5), .24, .97);
     `)
     // Valley mist collects below the walking surfaces. Compute its
     // height term per vertex, without another screen pass or depth texture.
     shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>',`
       #include <fog_vertex>
       #ifdef USE_FOG
         float elevation = (modelMatrix * vec4(transformed,1.)).y;
         float distanceFalloff = mix(.32,1.,smoothstep(3.,23.,vFogDepth));
         vFogDepth *= distanceFalloff * mix(1.42,.76,smoothstep(-2.,6.,elevation));
       #endif
     `)
     // A soft shoulder in linear light. Scale all channels together to
     // retain the hue of sunlit metal. Shadows keep a little sky fill.
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       float peak = max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
       float excess = max(0.,peak-.66);
       outgoingLight *= 1. - excess*excess / max(.0001,peak*(.34+excess));
       outgoingLight += vec3(.0009,.0015,.0024);
       #include <opaque_fragment>
     `)
   }
   return mat
 }
 const trim=surface('#c4c2ba','grey_plaster',.84)
 trim.vertexColors=true
 const jade=surface('#80bda6','grey_plaster',.23,.09)
 jade.emissive.set('#173429');jade.emissiveIntensity=.34
 const silk=surface('#ad4937','quatrefoil_jacquard_fabric',.83)
 silk.side=T.DoubleSide
 // All free hems share the same gust. UV distance to the support
 // constrains the top seam, even after static geometry has been merged.
 const fabric=surface('#a84331','quatrefoil_jacquard_fabric',.83)
 fabric.side=T.DoubleSide
 const base=fabric.onBeforeCompile
 fabric.customProgramCacheKey=()=>'woven-hem'
 fabric.onBeforeCompile=(shader,renderer)=>{
   base.call(fabric,shader,renderer)
   shader.uniforms.gust=wind
   shader.vertexShader='uniform float gust;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float freeEdge = 1.-uv.y;
     float sway = freeEdge * freeEdge * (.072*sin(gust*1.58+position.x+uv.y*5.)+.046*sin(gust*.89+position.y*3.7));
     transformed += vec3(.46*sway,abs(sway)*.17,sway);
   `)
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 edge = min(vMapUv,1.-vMapUv);
     float seam = min(edge.x,edge.y*3.);
     float band = 1.-smoothstep(.005,.013,min(abs(seam-.058),abs(seam-.099)));
     float mark = abs(abs(vMapUv.x-.5)+abs(vMapUv.y-.78)*3.-.221);
     diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42,.233,.083),.62*max(band,1.-smoothstep(.012,.022,mark)));
   `)
 }
 return {url,map,maps,surface,wind,fabric,shade:lanternPaper(),wash:wash(),manuscript:manuscript(),
   timber:surface('#f4c89d','dark_wood',.56,0,.65), dark:surface('#917965','dark_wood',.72),
   cedar:surface('#e2aa83','lacquered_cherry_wood',.51), red:surface('#ec745e','lacquered_cherry_wood',.47),
   stone:surface('#aab4b6','granite_wall',.84,0,.73),trim,
   tile:surface('#657278','grey_roof_tiles',.82,0,.69), plaster:surface('#dcd2bd','grey_plaster'),
   bronze:surface('#dba66d','grey_plaster',.32,.76), oxidized:surface('#d3cdb9','green_metal_rust',.45,.51),
   brass:surface('#f4d2a1','grey_plaster',.245,.76), ink:surface('#2b2925',undefined,.5,.27),
   paper:surface('#ffedc5','grey_plaster',.94),silk,jade,
   lamp:new T.MeshBasicMaterial({color:'#ffdc9a'}), shadow:new T.MeshBasicMaterial({color:0x170e09,transparent:true,opacity:.52,depthWrite:false}),
 }
}
export type Palette=ReturnType<typeof palette>

// Flatten each static cell once. Keep hinges, page edges and the specimen independent.
export class Batch {
 private bevel=bevels()
 private pieces=new Map<Mat,T.BufferGeometry[]>()
 private sprays=new Map<Mat,T.Matrix4[]>()
 spray(m:Mat,x:number,y:number,z:number,w:number,rx:number,ry:number,rz:number){
   const transform=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
   transform.scale(new T.Vector3(w,w*(.42+.09*Math.sin(x*4+ry)),1)).setPosition(x,y,z)
   if(!this.sprays.has(m))this.sprays.set(m,[])
   this.sprays.get(m)!.push(transform)
 }
 add(m:Mat,g:T.BufferGeometry,x:number,y:number,z:number,rx=0,ry=0,rz=0){
   if(m.vertexColors){
     const pos=g.attributes.position,norm=g.attributes.normal
     const colors=new T.Uint8BufferAttribute(new Uint8Array(pos.count*3),3,true)
     const timber=m.userData.grain
     const variation=.905+.08*Math.sin(73.3*x+194.9*z+29.1*y)
     g.computeBoundingBox()
     const {min,max}=g.boundingBox!
     // Local bounds serve the color calculation only. The merged geometry
     // owns the final bounds, so avoid a full rescan after every transform.
     g.boundingBox=null
     const height=Math.max(max.y-min.y,.001)
     for(let i=0;i<pos.count;i++){
       const t=(pos.getY(i)-min.y)/height
       const ny=norm.getY(i)
       const wear=1-Math.max(Math.abs(ny),Math.abs(norm.getX(i)),Math.abs(norm.getZ(i)))
       const shade=variation*(1-(timber?.19:.24)*(1-t)*Math.min(1,height*2))*(ny<-.5?.76:1)
       const warm=timber?wear*.55:0
       colors.setXYZ(i,Math.min(1,shade+warm),Math.min(1,shade+warm*.79),Math.min(1,shade+warm*.63))
     }
     g.setAttribute('color',colors)
   }
   // mergeGeometries requires a common index mode. Keep the shared
   // vertices on cylinders, rings and slabs instead of expanding every face.
   if(!g.index){
     const count=g.attributes.position.count
     const ids=count>65535?new Uint32Array(count):new Uint16Array(count)
     for(let i=0;i<count;i++)ids[i]=i
     g.setIndex(new T.BufferAttribute(ids,1))
   }
   if(rz)g.rotateZ(rz)
   if(rx)g.rotateX(rx)
   if(ry)g.rotateY(ry)
   g.translate(x,y,z)
   if(!this.pieces.has(m))this.pieces.set(m,[])
   this.pieces.get(m)!.push(g)
 }
 box(m:Mat,x:number,y:number,z:number,w:number,h:number,d:number,r=0,ry=0,rz=0,rx=0){
   const g=r?this.bevel(w,h,d,r):new T.BoxGeometry(w,h,d)
   const uv=g.attributes.uv,norm=g.attributes.normal
   const grain=m.userData.grain
   const offset=Math.sin(3.87*x+13.3*y+47.7*z)
   for(let i=0;i<uv.count;i++){
     const side=Math.abs(norm.getX(i))>.6,top=Math.abs(norm.getY(i))>.6
     const a=side?d:w,b=top?d:h
     const u=uv.getX(i)*a,v=uv.getY(i)*b
     if(grain){
       const turn=b>a
       uv.setXY(i,(turn?v:u)*.52+offset,(turn?-u:v)*.94+y*.8+offset*.37)
     }else if(m.userData.stone){
       // Preserve uninterrupted mortar courses across adjacent rampart bays.
       uv.setXY(i,(u-a/2+(side?z:x))*.39,(v-b/2+(top?z:y))*.39)
     }else{
       uv.setXY(i,uv.getX(i)*Math.max(.13,a*.58)+x+offset,uv.getY(i)*Math.max(.12,b*.58)+z)
     }
   }
   this.add(m,g,x,y,z,rx,ry,rz)
 }
 cyl(m:Mat,x:number,y:number,z:number,r:number,h:number,rt=r,n=16,rz=0,rx=0){
   const g=new T.CylinderGeometry(rt,r,h,n)
   if(m.userData.grain){
     const uv=g.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*h*.54+x,uv.getX(i)*Math.max(.15,2*Math.PI*r)+z)
   }
   this.add(m,g,x,y,z,rx,0,rz)
 }
 ring(m:Mat,x:number,y:number,z:number,r:number,t:number,rx=0,ry=0){
   this.add(m,new T.TorusGeometry(r,t,6,36),x,y,z,rx,ry)
 }
 ball(m:Mat,x:number,y:number,z:number,r:number){
   this.add(m,new T.SphereGeometry(r,12,8),x,y,z)
 }
 beam(m:Mat,a:Point,b:Point,w:number,h=w) {
   const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5)
   const g=new T.BoxGeometry(w,h,start.distanceTo(end))
   if(m.userData.grain){
     const uv=g.attributes.uv,norm=g.attributes.normal,length=start.distanceTo(end)
     for(let i=0;i<uv.count;i++){
       const top=Math.abs(norm.getY(i))>.6
       uv.setXY(i,(top?uv.getY(i):uv.getX(i))*length*.54+mid.x,(top?uv.getX(i):uv.getY(i))*h+mid.z)
     }
   }
   g.lookAt(end.sub(start))
   this.add(m,g,mid.x,mid.y,mid.z)
 }
 finish(parent:T.Object3D,name:string){
   const group=new T.Group()
   group.name=name
   for(const [mat,matrices] of this.sprays){
     const foliage=new T.InstancedMesh(new T.PlaneGeometry(),mat,matrices.length)
     matrices.forEach((matrix,i)=>{
       foliage.setMatrixAt(i,matrix)
       // The exposed side of each spray catches the key. Shaded fans
       // are cooler, with a common tint fixed to the branch as we pass.
       const light=.5+.5*matrix.elements[10]
       foliage.setColorAt(i,new T.Color(.69+.52*light,.76+.39*light,.82+.13*light))
     })
     group.add(foliage)
   }
   this.sprays.clear()
   for(const [m,gs] of this.pieces){
     const g=mergeGeometries(gs)
     const mesh=new T.Mesh(g,m)
     mesh.castShadow=!m.transparent && !(m instanceof T.MeshBasicMaterial)
     mesh.receiveShadow=true
     group.add(mesh)
     gs.forEach(part=>part.dispose())
   }
   this.pieces.clear()
   parent.add(group)
   return group
 }
}
