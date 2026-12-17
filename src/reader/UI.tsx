import { useEffect, useRef, useState, type ReactNode } from 'react'
import data from '../content/archive.json'

const paths = {
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  external: 'M5 19 19 5M6 5h13v13',
  down: 'M12 3v17m-6-6 6 6 6-6',
  up: 'M12 21V4m-6 6 6-6 6 6',
  download: 'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',
  cinema: 'M3 4h18v16H3z M3 8h18M3 16h18M8 4v4m8-4v4M8 16v4m8-4v4',
  pin: 'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  mail: 'M2 5h20v14H2z M3 6l9 7 9-7',
  menu: 'M2 7h20M2 16h20',
  close: 'M5 5l14 14M5 19 19 5',
  zoom: 'M10 6v8m-4-4h8m2 6 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  github: 'M9 21v-3c0-.85.22-1.48.7-1.95-3.5-.39-6.3-1.6-6.3-6.05 0-1.38.5-2.54 1.4-3.48C4.43 5.67 4.4 4.3 5 3c0 0 1.19-.38 3.78 1.4A13.2 13.2 0 0 1 12 4c1.11 0 2.19.14 3.22.4C17.81 2.62 19 3 19 3c.6 1.3.57 2.67.2 3.52.9.94 1.4 2.1 1.4 3.48 0 4.45-2.8 5.66-6.3 6.05.48.47.7 1.1.7 1.95v3M9 19c-3.82 1.25-4.16-2.05-5.8-2.55',
  linkedin: 'M3 3h18v18H3zM7.5 10v7M7.5 7v.2M11.5 17v-7m0 3a2.9 2.9 0 0 1 5.8 0v4',
  git: 'M7 7v10M17 17v-3q0-5-5-5h-1M9 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M9 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0M19 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
}

export function Mark({ name, size=17 }: { name:keyof typeof paths, size?:number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}

export function Resume() {
  return <a className="r-action solid" download href={data.siteMeta.resumePath}><Mark name="download"/>Download résumé</a>
}

export function Heading({children, link}: {children:ReactNode, link?:ReactNode}) {
  return <div className="r-heading">
    <h2>{children}</h2>{link}
  </div>
}

export function External({href, children}: {href:string, children:ReactNode}) {
  return <a className="r-link" href={href} target="_blank" rel="noopener noreferrer">{children}<Mark name="external" size={14}/></a>
}

export function ImageViewer({src, alt, close}: {src:string, alt:string, close:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const el=ref.current!
    const previous=document.activeElement as HTMLElement
    const overflow=document.body.style.overflow
    el.showModal()
    document.body.style.overflow='hidden'
    return ()=>{
      el.close()
      document.body.style.overflow=overflow
      previous?.focus({preventScroll:true})
    }
  },[])
  return <dialog ref={ref} aria-label={alt} className="r-viewer" onCancel={close}
    onClick={e=>{if(e.target===ref.current)close()}}>
    <div>
      <div className="r-viewer-title"><strong>{alt}</strong>
        <External href={src}>Open original</External>
        <button onClick={close} aria-label="Close image"><Mark name="close" size={24}/></button>
      </div>
      <img src={src} alt={alt}/>
    </div>
  </dialog>
}

export function Figure({src, alt}: {src:string, alt:string}) {
  const [open,setOpen]=useState(false)
  return <figure className="r-figure">
    <button aria-label={'Enlarge '+alt} onClick={()=>setOpen(true)}>
      <img alt={alt} src={src} loading="lazy"/><span><Mark name="zoom" size={19}/></span>
    </button>
    <figcaption>{alt}</figcaption>
    {open&&<ImageViewer src={src} alt={alt} close={()=>setOpen(false)}/>}
  </figure>
}

export function Search({value, update, label}: {value:string, update:(s:string)=>void, label:string}) {
  return <label className="r-search"><Mark name="search" size={21}/>
    <input type="search" value={value} onChange={e=>update(e.target.value)} aria-label={label} placeholder={label}/>
  </label>
}
