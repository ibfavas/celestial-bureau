import { useEffect, useLayoutEffect, useState } from 'react'
import data from '../content/archive.json'
import { Heading, ImageViewer, Mark, Search } from './UI'

const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const publicationDate=(date:string)=>dateFormat.format(new Date(date))

export function Publications({index=false}: {index?:boolean}) {
  const [query,set]=useState('')
  const entries=data.writeups.filter(w=>[w.title,w.summary,w.kind,...w.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <section tabIndex={-1} className={'r-width r-section publications'+(index?' index-page':'')} id="writing" data-place="writing">
    <span className="anchor" id="library"/>
    {index?<div className="index-title"><h1>Technical writeups</h1><Search label="Search writeups" value={query} update={set}/></div>:
      <Heading link={<a href="/writeups" className="r-link"><Mark name="search"/> Search writeups</a>}>Technical writeups</Heading>}
    {entries.map(w=><article key={w.slug}>
      <a className="publication" href={'/writeups/'+w.slug}>
        <span className="pub-meta"><span className="r-tag">{w.kind}</span>
          <time dateTime={w.date}>{publicationDate(w.date)}</time><span>{w.readingTime}</span>
        </span>
        <span><strong>{w.title}</strong><span>{w.summary}</span></span>
        <Mark name="arrow" size={24}/>
      </a>
    </article>)}
    {!entries.length&&<p role="status">No matching writeups. Try a CVE identifier, topic or tool.</p>}
  </section>
}

type DocumentContent={html:string,outline:{id:string,title:string}[]}
function prepareArticle(html:string):DocumentContent {
  // These are trusted local article exports. The page supplies the title.
  const doc=new DOMParser().parseFromString(html,'text/html')
  doc.querySelector('h1')?.remove()
  doc.querySelectorAll('img').forEach(image=>{
    if(image.closest('a'))return
    const button=doc.createElement('button')
    button.setAttribute('aria-label','Enlarge '+image.alt)
    image.replaceWith(button)
    button.append(image)
  })
  doc.querySelectorAll('pre, table').forEach(el=>el.setAttribute('tabindex','0'))
  const outline=Array.from(doc.querySelectorAll('h2[id]'),h=>({id:h.id,title:h.textContent??''}))
  return {html:doc.body.innerHTML,outline}
}

export function Article({path}: {path:string}) {
  const entry=data.writeups.find(w=>path==='/writeups/'+w.slug)
  const [content,setContent]=useState<DocumentContent>()
  const [error,fail]=useState(false)
  const [active,select]=useState('')
  const [photo,inspect]=useState<{src:string,alt:string}>()
  useEffect(()=>{
    if(!entry)return
    import('../content/pages.json').then(({default:pages})=>{
      setContent(prepareArticle(pages[entry.slug as keyof typeof pages]))
    }).catch(()=>fail(true))
  },[entry])
  useLayoutEffect(()=>{
    if(!content)return
    const headings=content.outline.map(item=>document.getElementById(item.id)!)
    function track(){
      select((headings.findLast(el=>el.getBoundingClientRect().top<=135)??headings[0])?.id??'')
    }
    if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
    track()
    addEventListener('scroll',track)
    return ()=>removeEventListener('scroll',track)
  },[content])

  if(!entry)return <div className="r-width index-page"><h1>Record not found</h1><a href="/writeups">Browse writeups</a></div>
  return <div className="r-width article-page">
    <div className="article-heading">
      <a className="r-link" href="/writeups">← All writeups</a>
      <h1>{entry.title}</h1>
      <div className="byline"><b>{data.profile.name}</b><time dateTime={entry.date}>{publicationDate(entry.date)}</time>
        <span>{entry.readingTime}</span><span>{entry.kind}</span></div>
    </div>
    {error?<p role="alert">This article could not load. <a href={path}>Reload the article</a></p>:
      !content?<p role="status">Loading article…</p>:
      <div className="reading-grid">
        <nav className="contents" aria-label="On this page">
          <div className="r-tag">On this page</div>
          {content.outline.map(({id,title})=><a key={id} href={'#'+id} aria-current={id===active?'location':undefined}>{title}</a>)}
        </nav>
        <article className="body" onClick={e=>{
          const img=(e.target as Element).closest('button')?.querySelector('img')
          if(img)inspect({src:img.src,alt:img.alt})
        }} dangerouslySetInnerHTML={{__html:content.html}}/>
      </div>}
    {photo&&<ImageViewer {...photo} close={()=>inspect(undefined)}/>}
  </div>
}
