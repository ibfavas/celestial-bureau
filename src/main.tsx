import {useEffect,useLayoutEffect,useRef,useState, type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import data from './content/archive.json'
import { expertise } from './content/expertise'
import {chapters,chapterAt} from './content/chapters'
import type {View} from './world/world'
import './style.css'
import {InspectionNotes} from './Inspection'
import {Reader} from './reader/Reader'

const {profile,cves,siteMeta,writeups,projects}=data
const requestedPath=location.pathname.replace(/\/$/,'')
const path=requestedPath==='/read'?'':requestedPath
const link=(i:number)=>'/#'+chapters[i].id
const labels=['Home','Research','Projects','Writeups','Lab','Contact']
const hrefs=[link(0),link(2),'/projects','/writeups','/lab',link(7)]
const disciplines=[
 ['Application security',expertise.research[1]],
 ['SOC and detection',expertise.detection[1]],
 ['Security tooling',expertise.tooling[1]],
 ['Linux hardening',expertise.linux[1]]
]
const number=(n:number)=>String(n).padStart(2,'0')
const overture=document.getElementById('overture')
const root=document.getElementById('root')!
function titleStage(stage:'archive'|'scene'|'materials'|'camera'|'ready'){
 if(!overture)return
 const done=stage==='ready'
 root.inert=!done
 if(done&&overture.contains(document.activeElement)){
   document.querySelector<HTMLButtonElement>('.mode')?.focus({preventScroll:true})
 }
 overture.inert=done
 overture.hidden=false
 overture.dataset.stage=stage
 overture.querySelector('b')!.textContent={
   archive:'Preparing the archive',scene:'Assembling the landscape',materials:'Preparing light and materials',
   camera:'Opening the Bureau',ready:'The Bureau is open'
 }[stage]
}
const debug=import.meta.env.DEV && location.search.includes('debug')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function Icon({id}:{id:string}){
 const paths:Record<string,string>={
   arrow:'M3 12H21M15 6l6 6-6 6', download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
   book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
   menu:'M2 7h20M2 16h20',close:'M5 5l14 14M5 19 19 5',down:'M12 2v19m-6-6 6 6 6-6',
   map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zm7-2v15m6-12v15',plus:'M5 12h14M12 5v14',
 }
 return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={paths[id]}/></svg>
}
function Header({change,active}:{change:()=>void,active:number}){
 const [open,setOpen]=useState(false)
 const menu=useRef<HTMLButtonElement>(null)
 useLayoutEffect(()=>{
   if(open)document.querySelector<HTMLAnchorElement>('#nav a')?.focus()
 },[open])
 return <header onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);menu.current?.focus()}}}>
  <a className="skip" href="/read">Skip to the readable portfolio</a>
  <a href={link(0)} className="identity"><img src="/seal.svg" alt=""/>The Celestial Bureau</a>
  <nav id="nav" className={open?'open':''} onClick={()=>setOpen(false)}>{labels.map((text,i)=>
   <a key={text} href={hrefs[i]} aria-current={path?path.startsWith(hrefs[i])?'page':undefined:[0,2,5,6,-1,7][i]===active?'location':undefined}>{text}</a>)}
   <a href={siteMeta.resumePath} download>Résumé <Icon id="download"/></a></nav>
  <div className="modes"><button className="mode" onClick={()=>{setOpen(false);change()}}><Icon id="book"/>Read mode</button>
  <button className="menu" ref={menu} aria-label="Menu" aria-controls="nav" aria-expanded={open} onClick={()=>setOpen(!open)}><Icon id={open?'close':'menu'}/></button></div>
 </header>
}
function Evidence({index=0}:{index?:number}){
 const c=cves[index]
 return <><p><strong>{c.cveId}</strong> · {c.weakness}<br/>{c.affected}<br/>{c.rating}</p>
 <p>{c.summary}</p><p>{c.status}</p><div className="links"><a href={c.advisoryLink}>NVD record</a><a href={c.prLink}>{index?'Commit 7808692':'PR #3625'}</a><a href={'/writeups/'+c.slug}>Full writeup <Icon id="arrow"/></a></div></>
}
function Disciplines(){return <>{disciplines.map(([name,body])=><div key={name}><h3>{name}</h3><p>{body}</p></div>)}<a href="/lab">Research lab <Icon id="arrow"/></a></>}
function Contact(){
 const {email,github,linkedin,tryhackme}=profile.contact
 return <><p>“{profile.quote.slice(1,-1)}”</p><a className="correspondence" href={'mailto:'+email}>{email}<Icon id="arrow"/></a>
 <div className="links"><a href={github}>GitHub</a><a href={linkedin}>LinkedIn</a><a href={tryhackme}>TryHackMe</a><a href={siteMeta.resumePath} download>Résumé <Icon id="download"/></a></div><a href={link(0)}>Back to top ↑</a></>
}
type Panel='map'|'disciplines'|'cabinet'|'station'
const pinLabels=['Journey map','Disciplines','Inspect cabinet','Trace the feeds','Compare controls','Inspect tools','Open drawer']
type Open=(panel:Panel)=>void
function Chapter({i,open}:{i:number,open:Open}){
 const c=chapters[i]
 if(i===0)return <>
   <div className="eyebrow ornament">An Archive of Imperfections</div>
   <h1>Mohammad<br/>Favas S</h1>
   <div className="role">Security Research <span>·</span> SOC <span>·</span> VAPT</div>
   <p>{profile.summary}</p><div className="actions"><a className="primary" href={link(2)}>Explore research <Icon id="arrow"/></a><a className="resume" href={siteMeta.resumePath} download><Icon id="download"/> Download résumé</a></div>
 </>
 return <><div className="eyebrow ornament">{c.subject}</div><h2>{c.name}</h2>
 {i===1&&(<><p>Application security is my primary practice. Detection engineering and host hardening help me assess what a defender can observe and control.</p><button className="primary" onClick={()=>open('disciplines')}>Four disciplines <Icon id="plus"/></button></>)}
 {i===2&&(<><div className="role">The Broken Boundary</div><p>How one NLTK package could change another’s resources, and how I fixed the ownership check upstream.</p><button className="primary" onClick={()=>open('cabinet')}>Inspect CVE-2026-12261 <Icon id="plus"/></button></>)}
 {(i===3||i===4)&&<><p>{projects[i-3].description}</p><a href={'/writeups/'+projects[i-3].slug}>Read the lab notes <Icon id="arrow"/></a></>}
 {i===5&&<><p>Peelr, SiteGuard, NetPulse and The Palm-Leaf Curse, a challenge set in a fictional Kerala archive.</p><a href="/projects">Browse all six projects <Icon id="arrow"/></a></>}
 {i===6&&<><p>Technical notes on library trust boundaries, Linux hardening, detection engineering and security tooling.</p><div className="links"><a href="/writeups">Seven writeups</a><a href="/lab">Lab and credentials</a></div></>}
 {i===7&&<><div className="role">Nothing is beyond revision.</div><Contact/></>}</>
}
const stages=[
 ['A new resource arrives for package A. The adjacent compartment belongs to package B.','Extraction takes place before integrity verification. Package ownership is unchecked.','The resource appears in B. A late checksum error cannot undo a file already written.'],
 ['Hold the new resource in temporary storage. The installed packages remain untouched.','Check size and integrity first. Reject a failed check before installation.','Check ownership before writing. A resource for B is rejected. Only verified members of A can be installed.']
]
function Mechanism({view,reading}:{view:View,reading:boolean}){
 const [,update]=useState(0)
 const state=view.choice
 const {patched,step,angle}=state
 const set=(patch:Partial<typeof state>)=>{Object.assign(state,patch);update(n=>n+1)}
 return <><div className="eyebrow">CVE-2026-12261 · Local model</div><h2>{reading?'Package ownership':'The Broken Boundary'}</h2>
 <div className="controls">{['Original','Patched'].map((v,i)=><button key={v} aria-pressed={patched===!!i} onClick={()=>set({patched:!!i,step:0})}>{v}</button>)}</div>
 <div className={'diagram '+(patched?'fixed':'')+' step'+step}><span>Package A</span><span>Package B</span><i/></div>
 <p aria-live="polite">{step+1} / 3 · {stages[+patched][step]}</p>
 <div className="controls"><button disabled={!step} onClick={()=>set({step:step-1})}>Previous</button><button onClick={()=>set({step:(step+1)%3})}>{step===2?'Reset':'Next step'}</button>
 {!reading&&view.chapter===2&&<><button aria-label="Rotate left" onClick={()=>set({angle:angle-.24})}>↶</button><button aria-label="Rotate right" onClick={()=>set({angle:angle+.24})}>↷</button></>}</div><Evidence/></>
}
function Modal({close,children,cabinet,station,view,readerTrigger}:{close:()=>void,children:ReactNode,cabinet:boolean,station:boolean,view:View,readerTrigger?:HTMLElement}){
 const rotate=cabinet||station&&(view.chapter===3||view.chapter===5)
 const dragX=useRef(0)
 const dialog=useRef<HTMLDialogElement>(null)
 function dismiss(){
   const el=dialog.current!
   if(readerTrigger||reduced.matches){close();return}
   if(el.dataset.closing)return
   el.dataset.closing='true'
   const exit=el.animate([{opacity:1},{opacity:0,transform:'translateY(5px)'}],{duration:135,easing:'ease-in',fill:'forwards'})
   exit.onfinish=()=>{if(el.isConnected)close()}
 }
 useLayoutEffect(()=>{
  const el=dialog.current!, prev=document.activeElement as HTMLElement
  el.showModal();document.body.style.overflow='hidden'
  return ()=>{
    el.getAnimations().forEach(a=>a.cancel())
    el.close()
    document.body.style.overflow=''
    const trigger=readerTrigger??prev
    requestAnimationFrame(()=>trigger?.focus({preventScroll:true}))
  }
 },[readerTrigger])
 return <dialog ref={dialog} className={station?'inspect station':cabinet?'inspect':''} aria-label={readerTrigger?'Package ownership comparison':cabinet?'Inspect cabinet':station?pinLabels[view.chapter]:'Bureau index'} onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===dialog.current)dismiss()}}>
 <div className="sheet"><button aria-label="Close" className="close" onClick={dismiss}><Icon id="close"/></button>{children}</div>
 {rotate&&<div className="turn" onPointerDown={e=>{
   if(e.isPrimary){dragX.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}
 }} onPointerMove={e=>{
   if(!e.currentTarget.hasPointerCapture(e.pointerId))return
   const delta=(e.clientX-dragX.current)*.009
   dragX.current=e.clientX
   if(cabinet)view.choice.angle+=delta
   else view.inspection[view.chapter===3?'azimuth':'angle']+=delta
 }}/> }</dialog>
}
function Journey({view,fail,open}:{view:View,fail:()=>void,open:Open}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
   titleStage('archive')
   return ()=>{
     root.inert=false
     if(overture)overture.hidden=true
   }
 },[])
 useEffect(()=>{
   let dispose:(()=>void)|undefined,live=true
   const timeout=window.setTimeout(()=>{if(live)fail()},30000)
   import('./world/world').then(({mount})=>{
     if(live){
       titleStage('scene')
       dispose=mount(ref.current!,view,fail,titleStage)
     }
   }).catch(()=>{if(live)fail()}).finally(()=>clearTimeout(timeout))
   return ()=>{live=false;clearTimeout(timeout);dispose?.()}
 },[view,fail])
 const index=view.chapter
 return <>
  <canvas ref={ref} aria-hidden="true"/><div className="vignette"/>
  <main className="journey">{chapters.map((c,i)=><section id={c.id} key={c.id} style={{top:c.at+'%'}} inert={i!==index}>
   <div className={'copy c'+i}><Chapter i={i} open={open}/></div>
  </section>)}</main><div className="tail"/>
  <button className="pin" hidden={index===7} onClick={()=>open((['map','disciplines','cabinet'] as const)[index]??'station')}><span><Icon id="plus"/></span><b>{pinLabels[index]}</b></button>
  <footer><button className="chapterName" onClick={()=>open('map')}><Icon id="map"/><span>{number(index)}</span><em/>{chapters[index].name}</button>
  {index<7&&<a className="scroll" href={link(index+1)}><Icon id="down"/> Scroll to explore</a>}
  <nav className="rail" aria-label="Chapter index">{chapters.map((c,i)=><a key={c.id} href={link(i)} aria-label={c.name} aria-current={index===i?'step':undefined}><span aria-hidden="true">{number(i)} · {c.name}</span></a>)}</nav></footer>
  {debug&&<aside><output/><input aria-label="Scrub" type="range" min="0" max="100" step=".05" defaultValue={view.p} onChange={e=>scrollTo(0,+e.target.value*(document.documentElement.scrollHeight-innerHeight)/100)}/><input id="lens" aria-label="Lens offset" type="range" min="-12" max="12" defaultValue="0"/></aside>}
 </>
}
function App(){
 const [panel,show]=useState<Panel|null>(null)
 const [failed,setFailed]=useState(false)
 const fail=useRef(()=>{
   show(null)
   setFailed(true)
 }).current
 const [read,change]=useState(()=>!!requestedPath||!overture||!!overture.hidden)
 const reading=read||failed
 const readerTrigger=useRef<HTMLButtonElement>(null)
 const [index,select]=useState(0)
 const view=useRef<View>({p:0,chapter:0,paused:false,inspection:{stage:0,azimuth:0,secured:true,project:2,angle:0,station:null},choice:{step:0,angle:0,patched:false}}).current
 useEffect(()=>{
   const back=()=>{
     show(history.state?.panel??null)
     if(!path&&location.pathname==='/read')change(true)
     else if(history.state?.mode==='explore')change(false)
   }
   const motion=()=>{
     if(reduced.matches&&!document.querySelector('.reader')){
       show(null)
       history.replaceState({mode:'read'},'','/read#'+chapters[view.chapter].id)
       change(true)
     }
   }
   addEventListener('popstate',back);reduced.addEventListener('change',motion)
   return ()=>{removeEventListener('popstate',back);reduced.removeEventListener('change',motion)}
 },[])
 useLayoutEffect(()=>{
   if(path||reading)return
   let lastHeight=innerHeight
   let height=document.documentElement.scrollHeight-innerHeight
   function scroll(){
     if(lastHeight!==innerHeight){
       height=document.documentElement.scrollHeight-innerHeight
       lastHeight=innerHeight
       scrollTo(0,height*view.p/100)
     }
     const p=100*Math.max(0,Math.min(1,scrollY/height))
     const i=chapterAt(p)
     view.p=p
     if(view.chapter!==i){view.chapter=i;select(i)}
     const c=chapters[view.chapter]
     const distance=Math.max(c.at-p,p-c.end,0)
     const t=reduced.matches?1:Math.max(0,1-distance/2.4)
     const style=document.documentElement.style
     style.setProperty('--visible',t===0?'hidden':'visible')
     style.setProperty('--arrived',String(t*t*(3-2*t)))
     const from=chapters.findLastIndex(chapter=>chapter.at<=p)
     const span=(chapters[from+1]?.at??101)-chapters[from].end
     style.setProperty('--journey',String((from+Math.max(0,p-chapters[from].end)/span)/(chapters.length-1)))
   }
   const target=document.getElementById(location.hash.slice(1))
   if(target)target.scrollIntoView()
   scroll()
   addEventListener('scroll',scroll);addEventListener('resize',scroll);reduced.addEventListener('change',scroll)
   return ()=>{removeEventListener('scroll',scroll);removeEventListener('resize',scroll);reduced.removeEventListener('change',scroll)}
 },[reading,view])
 useEffect(()=>{
   const article=writeups.find(entry=>path==='/writeups/'+entry.slug)
   const pages:Record<string,string>={'/lab':'Research lab','/projects':'Engineering projects','/writeups':'Technical writeups','/read':'Security research portfolio'}
   const currentPath=location.pathname.replace(/\/$/,'')
   const title=article?.title??pages[currentPath]
   document.title=title?title+' | '+profile.name:siteMeta.homeTitle
   document.querySelector('link[rel="canonical"]')?.setAttribute('href',siteMeta.domain+(currentPath||'/'))
   document.querySelector('meta[name="description"]')?.setAttribute('content',article?.summary??siteMeta.description)
 },[reading])
 const open:Open=panel=>{history.pushState({panel},'');show(panel)}
 function toggle(target=index){
   const next=!reading
   try{localStorage.setItem('bureau-mode',next?'read':'explore')}catch{/* Session-only mode. */}
   if(path){location.assign(link(target));return}
   history.replaceState({mode:next?'read':'explore'},'',next?'/read#'+chapters[target].id:link(target))
   setFailed(false)
   change(next)
 }
 view.paused=panel==='map'||panel==='disciplines'
 view.inspection.station=panel==='station'?index:null
 return <div className={reading?'reader':'explore'} data-chapter={index}>
  {reading?<Reader path={path} failed={failed} cinema={toggle} openCabinet={trigger=>{readerTrigger.current=trigger;open('cabinet')}}/>:
    <><Header change={()=>toggle()} active={index}/><Journey view={view} fail={fail} open={open}/></>}
  {panel&&<Modal close={()=>history.back()} station={panel==='station'} cabinet={panel==='cabinet'&&!reading} view={view} readerTrigger={reading?readerTrigger.current??undefined:undefined}>
   {panel==='station'?<InspectionNotes chapter={index} state={view.inspection}/>:panel==='map'?<><div className="eyebrow">The Celestial Bureau</div><h2>Journey map</h2>{chapters.map((c,i)=><a className="entry" aria-current={i===index?'step':undefined} key={c.id} href={link(i)} onClick={e=>{e.preventDefault();show(null);history.replaceState(null,'',link(i));document.getElementById(c.id)?.scrollIntoView()}}><small>{number(i)}</small>{c.name}<Icon id="arrow"/></a>)}</>:panel==='disciplines'?<><h2>Four disciplines</h2><Disciplines/></>:<Mechanism view={view} reading={reading}/>}
  </Modal>}
 </div>
}
createRoot(root).render(<App/>)
