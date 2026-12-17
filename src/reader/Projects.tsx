import { useState } from 'react'
import data from '../content/archive.json'
import { External, Figure, Heading, Mark, Search } from './UI'

type Project=typeof data.projects[number]
function ProjectLinks({project}: {project:Project}) {
  return <div className="project-links">
    {project.writeupSlug&&<a className="r-link" href={'/writeups/'+project.writeupSlug}>Technical writeup <Mark name="arrow"/></a>}
    <External href={project.link}><Mark name="github" size={19}/>Source code</External>
  </div>
}

function ProjectRow({project}: {project:Project}) {
  return <article className="project-row">
    <div><div className="r-tag">{project.category}</div><h3>{project.title}</h3></div>
    <p>{project.description}</p>
    <ProjectLinks project={project}/>
  </article>
}

export function ProjectIndex() {
  const [query,set]=useState('')
  const matches=data.projects.filter(p=>[p.title,p.description,p.category,p.subtitle].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <div className="r-width index-page">
    <div className="index-title"><h1>Engineering projects</h1>
      <Search label="Search projects" value={query} update={set}/></div>
    {matches.map(p=><ProjectRow key={p.slug} project={p}/>)}
    {!matches.length&&<p role="status">No matching projects. Try a project name or a technology.</p>}
  </div>
}

export function Projects() {
  const [pipeline,linux,peelr,...more]=data.projects
  return <section tabIndex={-1} className="r-projects r-section" id="projects" data-place="projects">
    <div className="r-width">
      <span className="anchor" id="workshop"/>
      <Heading link={<a href="/projects" className="r-link">All projects <Mark name="arrow"/></a>}>Engineering projects</Heading>
      <div id="observatory" className="featured-project">
        <div>
          <div className="r-tag">{pipeline.category}</div>
          <h3>{pipeline.title}</h3>
          <p>{pipeline.description}</p>
          <ProjectLinks project={pipeline}/>
        </div>
        <Figure src="/assets/writeups/threat-intel-pipeline/01-architecture-diagram.webp" alt="Feed ingestion, enrichment and Wazuh export"/>
      </div>
      <div className="project-pair">
        {[linux,peelr].map((p,i)=><article key={p.slug} id={i?'peelr':'wall'}>
          <Figure src={i?'/assets/writeups/peelr/peelr-web-01.webp':'/assets/writeups/linux-hardening/CIS-83.webp'}
            alt={i?'Peelr web console':'Wazuh configuration assessment after hardening'}/>
          <div className="r-tag">{p.category}</div>
          <h3>{p.title}{i?' · '+p.subtitle:''}</h3>
          <p>{p.description}</p>
          <ProjectLinks project={p}/>
        </article>)}
      </div>
    </div>
    <div className="project-more"><div className="r-width">{more.map(p=><ProjectRow project={p} key={p.slug}/>)}</div></div>
  </section>
}
