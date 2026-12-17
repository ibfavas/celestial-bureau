import {useState} from 'react'
import type {Inspection} from './world/estate'
import data from './content/archive.json'

const {projects,writeups,certifications}=data
const pipeline=[
 ['Collection','URLhaus, Feodo Tracker and AlienVault OTX supplied the feeds. The recorded run processed 55,445 records.'],
 ['Normalization','Each parser maps its feed into the same SQLite schema so the rest of the pipeline can handle indicators consistently.'],
 ['Deduplication','Sightings with the same type and value merge into one indicator. Repeat sightings contribute evidence.'],
 ['Confidence scoring','The scoring snapshot covered 45,024 unique indicators. Recency, source reputation and corroboration inform the ranking.'],
 ['Wazuh export','IP and domain lists become CDB lookups. I verified the resulting rule matches with wazuh-logtest.']
]
const controls=[
 ['Identity','PAM rules and authentication policy govern access to the host.'],
 ['Mounts','Mount flags restrict the operations allowed on individual filesystems.'],
 ['Kernel','Explicit sysctl settings replace permissive kernel defaults.'],
 ['Visibility','Audit rules and file integrity monitoring send evidence to Wazuh.']
]
const names=['Feed integrator','Defensive model','Peelr','SiteGuard','NetPulse','Palm-leaf manuscript']
function Sources({index}:{index:number}){
 const project=projects[index]
 return <div className="links">
   {project.writeupSlug&&<a href={'/writeups/'+project.writeupSlug}>Full writeup ↗</a>}
   <a href={project.link}>GitHub ↗</a>
 </div>
}
export function InspectionNotes({chapter,state}:{chapter:number,state:Inspection}){
 const [,redraw]=useState(0)
 const [control,pick]=useState(0)
 const [credentials,select]=useState(false)
 const [note,annotate]=useState('')
 const set=(change:Partial<Inspection>)=>{Object.assign(state,change);redraw(n=>n+1)}
 const axis=chapter===3?'azimuth':'angle'
 const rotate=<div className="controls rotation" role="group" aria-label="Turn the instrument">
  <button aria-label="Rotate left" onClick={()=>set({[axis]:state[axis]-.48})}>↶</button>
  <button aria-label="Rotate right" onClick={()=>set({[axis]:state[axis]+.48})}>↷</button>
  <span>Drag to turn</span>
 </div>
 if(chapter===3)return <>
   <div className="eyebrow">Illustrative transit · Recorded lab data</div>
   <h2>From feed to detection</h2>
   <div className="controls sequence" role="group" aria-label="Pipeline stages">{pipeline.map(([title],i)=>
    <button key={title} aria-label={title} title={title} onClick={()=>set({stage:i,azimuth:0})} aria-pressed={state.stage===i}>0{i+1}</button>)}</div>
   <div aria-live="polite"><section key={state.stage} className="annotation"><h3>{pipeline[state.stage][0]}</h3><p>{pipeline[state.stage][1]}</p></section></div>
   <div className="apparatus">{rotate}<Sources index={0}/></div>
 </>
 if(chapter===4)return <>
   <div className="eyebrow">One Arch Linux lab host · Wazuh SCA</div>
   <h2>Layers of defence</h2>
   <div className="controls comparison">{['Baseline · 26%','After · 83%'].map((label,i)=>
    <button key={label} aria-pressed={state.secured===!!i} onClick={()=>set({secured:!!i})}>{label}</button>)}</div>
   <p aria-live="polite">{state.secured?'After remediation, some applicable checks still failed.':'The initial assessment flagged gaps in authentication, services, mounts and audit rules.'} The score measures the share of applicable checks passed. The gate beam is illustrative.</p>
   <div className="controls topics">{controls.map(([name],i)=><button key={name} aria-pressed={control===i} onClick={()=>pick(i)}>{name}</button>)}</div>
   <p aria-live="polite">{controls[control][1]}</p><Sources index={1}/>
 </>
 if(chapter===5){
   const project=projects[state.project]
   return <><div className="eyebrow">Workshop · Project index</div>
    <h2>Instrument bench</h2>
    <div className="instrument-index" role="group" aria-label="Projects">{[2,4,3,5,0,1].map((i,n)=>
     <button key={i} aria-pressed={state.project===i} onClick={()=>set({project:i,angle:0})}>
      <span aria-hidden="true">0{n+1}</span>{names[i]}
     </button>)}</div>
    <div aria-live="polite" aria-atomic="true"><section key={state.project} className="annotation">
     <small>{project.category}</small><h3>{project.title}</h3><p>{project.description}</p>
    </section></div>
    <div className="apparatus">{rotate}<Sources index={state.project}/></div>
   </>
 }
 return <><div className="eyebrow">Archive · Accession drawer</div>
   <h2>Research index</h2>
   <div className="controls topics">
    <button aria-pressed={!credentials} onClick={()=>select(false)}>Writeups</button>
    <button aria-pressed={credentials} onClick={()=>select(true)}>Credentials</button>
    <a href="/lab#experience">Experience</a>
   </div>
   <div className="folios">{credentials?certifications.map(c=><a key={c.id} href={c.image}>
    <small>{c.issuer} · {c.date}</small>{c.title}</a>):writeups.map(w=><div className="folio" key={w.slug}>
    <a href={'/writeups/'+w.slug}><small>{w.date} · {w.readingTime}</small>{w.title}</a>
    <button aria-expanded={note===w.slug} aria-label={'Abstract for '+w.title} onClick={()=>annotate(note===w.slug?'':w.slug)}>{note===w.slug?'−':'+'}</button>
    {note===w.slug&&<p>{w.summary}</p>}
   </div>)}</div>
 </>
}
