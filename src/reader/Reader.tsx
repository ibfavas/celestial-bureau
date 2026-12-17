import { useLayoutEffect, useRef, useState } from 'react'
import data from '../content/archive.json'
import { Research } from './Research'
import { ProjectIndex, Projects } from './Projects'
import { Credentials, Experience, Expertise } from './Record'
import { Article, Publications } from './Publications'
import { Mark, Resume, External } from './UI'
import './reader.css'

const {profile}=data
const {github,linkedin,email,tryhackme}=profile.contact
const sections=[
  ['home','Overview'],['research','Research'],['projects','Projects'],
  ['expertise','Expertise'],['experience','Experience'],['credentials','Credentials'],['writing','Writeups'],['contact','Contact'],
]
const destinations:Record<string,number>={
  home:0,expertise:1,research:2,observatory:3,wall:4,projects:5,writing:6,experience:6,credentials:6,contact:7,
}

function Masthead({place,index,switchMode}:{place:string,index:boolean,switchMode:()=>void}) {
  const [open,setOpen]=useState(false)
  const menu=useRef<HTMLButtonElement>(null)
  const prefix=index?'/read':''
  useLayoutEffect(()=>{
    if(open)document.querySelector<HTMLAnchorElement>('#reader-nav a')?.focus()
  },[open])
  return <header className="r-header" onKeyDown={e=>{
    if(e.key==='Escape'){setOpen(false);menu.current?.focus()}
  }} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
    <a className="skip" href="#content">Skip to content</a>
    <div className="r-width masthead">
      <a className="mast-logo" href={prefix+'#home'} onClick={()=>setOpen(false)}><img src="/seal.svg" alt=""/>The Celestial Bureau</a>
      <nav id="reader-nav" aria-label="Portfolio" className={open?'is-open':''} onClick={()=>setOpen(false)}>
        {sections.map(([id,label])=><a key={id} href={prefix+'#'+id} aria-current={id===place?'location':undefined}>{label}</a>)}
        <a className="mobile-only" href={data.siteMeta.resumePath} download>Résumé <Mark name="download"/></a>
      </nav>
      <button className="cinema-link" aria-label="Switch to cinematic mode" onClick={switchMode}><Mark name="cinema" size={18}/>Cinematic<span> mode</span></button>
      <button className="mobile-only menu-trigger" ref={menu} onClick={()=>setOpen(!open)} aria-expanded={open}
        aria-controls="reader-nav" aria-label="Portfolio menu"><Mark name={open?'close':'menu'} size={22}/></button>
    </div>
  </header>
}

function Overview() {
  return <section tabIndex={-1} id="home" className="overview r-width" data-place="home">
    <div className="introduction">
      <div className="overview-line"><span className="r-tag">{profile.role}</span><span><Mark name="pin" size={15}/>{profile.location}</span></div>
      <h1>{profile.name}</h1>
      <div className="specialties">Application Security <i/> SOC <i/> VAPT</div>
      <p>{profile.heroIntro.split('. ')[0]}. As a freelance VAPT consultant, I test web applications and APIs. I also build tooling for threat detection and Linux hardening.</p>
      <div className="quick-actions">
        <Resume/>
        <a className="r-action" href="#research">View research <Mark name="down"/></a>
        <div className="social">
          <a aria-label="GitHub" title="GitHub" href={github}><Mark name="github" size={23}/></a>
          <a aria-label="LinkedIn" title="LinkedIn" href={linkedin}><Mark name="linkedin" size={23}/></a>
          <a aria-label="Email Mohammad Favas S" title="Email" href={'mailto:'+email}><Mark name="mail" size={22}/></a>
        </div>
      </div>
    </div>
    <img className="equatorial" alt="" width="1420" height="862" fetchPriority="high" src="/assets/ui/equatorial-plate.webp"/>
  </section>
}

function Contact({index}: {index:boolean}) {
  return <section tabIndex={-1} id="contact" className="r-contact" data-place="contact">
    <div className="r-width">
      <div className="contact-main">
        <div><h2>Contact</h2><p>{profile.contactIntro}</p>
          <a href={'mailto:'+email}>{email}<Mark name="external" size={25}/></a>
        </div>
        <div><Resume/><div className="networks">
          <External href={github}>GitHub</External><External href={linkedin}>LinkedIn</External><External href={tryhackme}>TryHackMe</External>
        </div></div>
      </div>
      <footer className="r-footer"><span><img src="/seal.svg" alt=""/>{profile.name} · {profile.role}</span>
        <a href={index?'#content':'#home'}>Back to top <Mark name="up"/></a>
      </footer>
    </div>
  </section>
}

type Props={path:string,failed:boolean,cinema:(target:number)=>void,openCabinet:(trigger:HTMLButtonElement)=>void}
export function Reader({path,failed,cinema,openCabinet}:Props) {
  const [active,setActive]=useState('home')
  const route=path==='/projects'?'projects':path==='/lab'?'expertise':path?'writing':''
  useLayoutEffect(()=>{
    if(!path.startsWith('/writeups/')){
      const target=document.getElementById(location.hash.slice(1))
      if(target)target.scrollIntoView()
    }
    const anchors=Array.from(document.querySelectorAll<HTMLElement>('[data-place]'))
    function track(){
      const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-3
      const place=anchors.findLast(el=>el.getBoundingClientRect().top<=125)?.dataset.place
      setActive(bottom?'contact':place||route||'home')
    }
    track()
    addEventListener('scroll',track,{passive:true})
    addEventListener('resize',track)
    return ()=>{removeEventListener('scroll',track);removeEventListener('resize',track)}
  },[path,route])

  function switchMode(){
    let target=destinations[active]
    if(!path&&active==='projects'){
      const inView=(id:string)=>{
        const bounds=document.getElementById(id)?.getBoundingClientRect()
        return bounds&&bounds.top<=125&&bounds.bottom>125
      }
      if(inView('wall'))target=4
      else if(inView('observatory'))target=3
    }
    cinema(target)
  }
  return <>
    <Masthead place={active} index={!!path} switchMode={switchMode}/>
    <main className="text" id="content" tabIndex={-1}>
      {failed&&<p role="status" className="r-width fallback">3D is unavailable. The complete portfolio is available below. <button onClick={switchMode}><u>Retry cinematic mode</u></button></p>}
      {path==='/projects'?<ProjectIndex/>:path==='/writeups'?<Publications index/>:path==='/lab'?
        <><div className="r-width lab-title"><h1>Research lab</h1><p>{profile.summary}</p></div><Expertise lab/><Experience/><Credentials/></>:
        path?<Article path={path}/>:<>
          <Overview/><Research openCabinet={openCabinet}/><Projects/><Expertise/><Experience/><Credentials/><Publications/>
        </>}
      <Contact index={!!path}/>
    </main>
  </>
}
