import { useState } from 'react'
import data from '../content/archive.json'
import { External, Heading, Mark } from './UI'

function ScanComparison() {
  const [blocks, setBlocks]=useState(4)
  const work=blocks*(blocks+1)/2
  return <div className="scan-model">
    <p>The original reader rescans an unfinished fragment. The patch remembers the last opening delimiter and continues from there.</p>
    <label>Incoming blocks <input type="range" min="1" max="8" value={blocks}
      onChange={e=>setBlocks(Number(e.target.value))}/><output>{blocks}</output></label>
    <div aria-live="polite">
      {([['Original',work],['Patched',blocks]] as const).map(([label,count])=>
        <div key={label} className="scan-line">{label}<span><i style={{width:count/36*100+'%'}}/></span><b>{count}</b></div>)}
    </div>
    <p>Illustrative block reads for equal-sized inputs. Counts show the growth pattern, independent of CPU timing.</p>
  </div>
}

export function Research({openCabinet}: {openCabinet:(trigger:HTMLButtonElement)=>void}) {
  const [show,setShow]=useState(false)
  return <section tabIndex={-1} id="research" className="r-section research" data-place="research">
    <div className="r-width">
      <Heading link={<a className="r-link" href="/writeups">All writeups <Mark name="arrow"/></a>}>Vulnerability research</Heading>
      <div className="studies">
        {data.cves.map((c,i)=>{
          const [source,score]=c.rating.split(' · ')
          return <article key={c.slug}>
            <div className="study-meta">
              <a href={'/writeups/'+c.slug}>{c.cveId}</a>
              <span className={'score level'+i}>{score}</span><span>{source}</span>
            </div>
            <h3><a href={'/writeups/'+c.slug}>{c.title}</a></h3>
            <p>{c.summary}</p>
            <dl className="record">
              <dt>Affected</dt><dd>{c.affected}</dd>
              <dt>Weakness</dt><dd>{c.weakness}</dd>
              <dt>Remediation</dt><dd>{c.status}</dd>
            </dl>
            <div className="evidence-links">
              <a className="r-link" href={'/writeups/'+c.slug}>Read writeup <Mark name="arrow"/></a>
              <External href={c.disclosure}>{i?'Advisory':'CVE record'}</External>
              <External href={c.advisoryLink}>NVD</External>
              <External href={c.prLink}><Mark name="git"/>{i?'Commit 7808692':'PR #3625'}</External>
            </div>
            {i===0?<button className="model-toggle" onClick={e=>openCabinet(e.currentTarget)}><Mark name="cinema"/> Compare package checks</button>:
              <button className="model-toggle" aria-expanded={show} aria-controls="scan" onClick={()=>setShow(!show)}>
                <Mark name="cinema"/>{show?'Close comparison':'Compare XML processing'}</button>}
            {i===1&&<div id="scan" hidden={!show}><ScanComparison/></div>}
          </article>
        })}
      </div>
    </div>
  </section>
}
