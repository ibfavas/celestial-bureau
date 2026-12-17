import {useState} from 'react'
import data from '../content/archive.json'
import { Heading, ImageViewer, Mark } from './UI'

import { expertise } from '../content/expertise'

export function Expertise({lab=false}: {lab?:boolean}) {
  return <section tabIndex={-1} className="r-section r-width expertise" id="expertise" data-place="expertise">
    <span className="anchor" id="gate"/>
    <Heading link={lab?null:<a className="r-link" href="/lab">Research lab <Mark name="arrow"/></a>}>Technical expertise</Heading>
    <div className="field-list">
      {Object.values(expertise).map(([name,summary,tools])=><div key={name}>
        <h3>{name}</h3><p>{summary}</p><div className="tools">{tools}</div>
      </div>)}
    </div>
  </section>
}

export function Experience() {
  return <section tabIndex={-1} className="r-section experience" id="experience" data-place="experience"><div className="r-width">
    <Heading>Experience &amp; education</Heading>
    <div className="timelines">
      {['experience','education'].map(category=><div key={category}>
        <div className="r-tag">{category==='experience'?'Professional experience':'Education & training'}</div>
        <ol>{data.timeline.filter(t=>t.category===category).map(t=><li key={t.title}>
          <div className="period">{t.period.replace(' - ',' – ')}</div>
          <h3>{t.title}</h3><strong>{t.role}</strong><p>{t.description}</p>
        </li>)}</ol>
      </div>)}
    </div>
  </div></section>
}

const types:Record<string,string>={
  'cert-csa':'Professional certification',
  'cert-docker':'Learning path',
  'cert-isc2':'Course & assessment',
  'cert-redteam':'Academy certification',
}
export function Credentials() {
  const [selected,set]=useState<typeof data.certifications[number]>()
  return <section tabIndex={-1} className="r-section r-width credentials" id="credentials" data-place="credentials">
    <Heading>Certifications &amp; credentials</Heading>
    <div className="document-list">
      {data.certifications.map(c=><button key={c.id} onClick={()=>set(c)} aria-label={'View credential for '+c.title}>
        <img loading="lazy" alt="" src={c.thumb}/>
        <span><span className="r-tag">{types[c.id]}</span><strong>{c.title}</strong>
          <span>{c.issuer} · {c.date}</span><span>{c.evidence}</span></span>
        <Mark name="zoom" size={21}/>
      </button>)}
    </div>
    {selected&&<ImageViewer src={selected.image} alt={selected.title} close={()=>set(undefined)}/>}
  </section>
}
