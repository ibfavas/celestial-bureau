import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import {preview,release,version} from './scripts/production.mjs'

export default defineConfig(({command})=>{
 const id=command==='build'?version():''
 return {
  define:{'import.meta.env.BUREAU_WORLD':JSON.stringify(id?'/world/'+id+'/':'/world/')},
  plugins:[react(),{
   name:'bureau-pages',
   writeBundle(options){release(options.dir,id)},
   configurePreviewServer:preview
  }]
 }
})
