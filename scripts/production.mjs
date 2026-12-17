import {createHash} from 'node:crypto'
import {readdirSync,readFileSync,writeFileSync,renameSync,mkdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import archive from '../src/content/archive.json' with {type:'json'}

const {profile,siteMeta,writeups,projects,cves}=archive
const {domain}=siteMeta
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pages=new Map([
 ['/',[siteMeta.homeTitle,siteMeta.description]],
 ['/read',['Security research portfolio | '+profile.name,siteMeta.description]],
 ['/lab',['Research lab | '+profile.name,profile.summary]],
 ['/projects',['Engineering projects | '+profile.name,projects.map(p=>p.title).join(', ')]],
 ['/writeups',['Technical writeups | '+profile.name,profile.heroIntro]],
 ...writeups.map(w=>['/writeups/'+w.slug,[w.title+' | '+profile.name,w.summary]])
])
// Allow only the exact early mode-selection script, even on a slow JS load.
const entry=readFileSync('index.html','utf8').match(/<script id="entry-mode">([\s\S]*?)<\/script>/)[1]
const entryHash=createHash('sha256').update(entry).digest('base64')
const policy={
 'Content-Security-Policy':"default-src 'none'; script-src 'self' 'sha256-"+entryHash+"' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self' blob:; media-src 'self'; worker-src 'self' blob:; base-uri 'none'; object-src 'none'; form-action 'none'; frame-ancestors 'none'",
 'X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
}
const immutable='public, max-age=31536000, immutable'
const revalidate='public, max-age=0, must-revalidate'
export function version(){
 const hash=createHash('sha256')
 for(const file of readdirSync('public/world').sort())hash.update(file).update(readFileSync(join('public/world',file)))
 return hash.digest('hex').slice(0,16)
}
function head(path,title,description){
 const url=domain+path
 const entry=writeups.find(w=>'/writeups/'+w.slug===path)
 const person={'@type':'Person',name:profile.name,jobTitle:profile.role,url:domain+'/',sameAs:[profile.contact.github,profile.contact.linkedin,profile.contact.tryhackme]}
 const content=entry?{'@type':'TechArticle',headline:entry.title,datePublished:entry.date,author:person,url,description}:person
 return [
  '<title>'+esc(title)+'</title>',
  '<meta name="description" content="'+esc(description)+'"/>',
  '<link rel="canonical" href="'+url+'"/>',
  ...Object.entries({type:entry?'article':'website',title,description,url,image:domain+'/assets/ui/equatorial-plate.webp','image:alt':'The Celestial Bureau equatorial instrument'}).map(([k,v])=>'<meta property="og:'+k+'" content="'+esc(v)+'"/>'),
  '<meta name="twitter:card" content="summary_large_image"/>',
  '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...content}).replaceAll('<','\\u003c')+'</script>'
 ].join('\n')
}
function fallback(path,posts){
 const entry=writeups.find(w=>'/writeups/'+w.slug===path)
 const list=items=>'<ul>'+items.map(([url,label])=>'<li><a href="'+esc(url)+'">'+esc(label)+'</a></li>').join('')+'</ul>'
 const text=entry?'<h1>'+esc(entry.title)+'</h1>'+posts[entry.slug].replace(/<h1[^>]*>.*?<\/h1>/gs,''):
  '<h1>'+esc(pages.get(path)[0])+'</h1><p>'+esc(profile.heroIntro)+'</p><h2>Vulnerability research</h2>'+cves.map(c=>'<h3>'+esc(c.cveId+' · '+c.title)+'</h3><p>'+esc(c.affected+' · '+c.rating)+'</p><p>'+esc(c.status)+'</p>'+list([[c.advisoryLink,'NVD record'],[c.prLink,'Upstream contribution']])).join('')+
  '<h2>Engineering projects</h2>'+list(projects.map(p=>[p.link,p.title]))+
  '<h2>Experience and education</h2>'+archive.timeline.map(t=>'<p>'+esc(t.period+' · '+t.title+' · '+t.role)+'</p>').join('')+
  '<h2>Credentials</h2>'+list(archive.certifications.map(c=>[c.image,c.title+' · '+c.issuer]))
 const content='<main><a href="/read">'+profile.name+'</a> · <a href="'+siteMeta.resumePath+'">Download résumé</a>'+text+
 '<h2>Technical writeups</h2>'+list(writeups.map(w=>['/writeups/'+w.slug,w.title]))+
 list([['mailto:'+profile.contact.email,profile.contact.email],[profile.contact.github,'GitHub'],[profile.contact.linkedin,'LinkedIn']])+'</main>'
 const paper='background:#f2ebdb!important;color:#222a25;font:17px/1.6 system-ui;margin:auto!important;max-width:72ch;padding:1.5rem;overflow-wrap:anywhere'
 if(path==='/'||path==='/read'){
   return '<noscript><style>#static-read{display:block!important}#boot,.retry-entry{display:none}</style></noscript>'+
    '<div id="static-read" hidden style="'+paper+'"><p class="retry-entry" role="status">The interactive portfolio could not load. <a href="/">Retry</a></p>'+content+'</div>'
 }
 return '<noscript><style>body{'+paper+'}#root{display:none}img,video{max-width:100%}pre,table{display:block;overflow:auto}</style>'+content+'</noscript>'
}
export function release(dir,id){
 const posts=JSON.parse(readFileSync('src/content/pages.json','utf8'))
 // Only reviewed repository HTML is accepted, never URL or user input.
 for(const html of Object.values(posts)){
  if(/<(?!\/?(?:div|span|h[1-4]|table|thead|tbody|tr|th|td|section|p|ol|li|ul|strong|br|figure|figcaption|em|code|pre|input|label|a|img|video)\b)[a-z!/]|<[^>]*\s(?:on\w+|style|srcdoc)\s*=|(?:href|src|poster)=(?!"(?:https:\/\/|\/assets\/))/i.test(html))throw Error('Review unexpected HTML in article export')
 }
 const template=readFileSync(join(dir,'index.html'),'utf8').replace(/<meta name="description".*|<link rel="canonical".*|<title>.*<\/title>/g,'')
 for(const [path,[title,desc]] of pages){
   const file=path==='/'?'index.html':path.slice(1)+'.html'
   if(path.includes('/writeups/'))mkdirSync(join(dir,'writeups'),{recursive:true})
   const shell=path==='/'||path==='/read'
     ?template.replace('<!--static-read-->',()=>fallback(path,posts))
     :template.replace(/<section id="overture"[\s\S]*?<\/script>/,'').replace('</body>',()=>fallback(path,posts)+'\n</body>')
   const page=shell.replace('</head>',()=>head(path,title,desc)+'\n</head>')
   writeFileSync(join(dir,file),page)
 }
 writeFileSync(join(dir,'404.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | '+profile.name+'</title><h1>Page not found</h1><a href="/read">Open the portfolio</a></html>')
 writeFileSync(join(dir,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n')
 writeFileSync(join(dir,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...pages.keys()].map(p=>'  <url><loc>'+domain+p+'</loc></url>').join('\n')+'\n</urlset>\n')
 const world=join(dir,'world')
 mkdirSync(join(world,id))
 for(const file of readdirSync(world))if(file!==id)renameSync(join(world,file),join(world,id,file))
 const assets=readdirSync(join(dir,'assets')).filter(f=>/\.(js|css)$/.test(f)).map(f=>'/assets/'+f)
 const cache=(paths,rule)=>paths.map(path=>path+'\n  Cache-Control: '+rule)
 const headers=['/*',...Object.entries(policy).map(([k,v])=>'  '+k+': '+v),
   ...cache(['/world/*',...assets],immutable),
   ...cache([...pages.keys(),'/assets/ui/*','/assets/writeups/*','/fonts/*','/sitemap.xml','/robots.txt',siteMeta.resumePath,'/seal.svg'],revalidate)]
 writeFileSync(join(dir,'_headers'),headers.join('\n')+'\n')
}
// Model Pages' extensionless HTML routes and response policy in vite preview.
export function preview(server){
 const dir=server.config.build.outDir
 if(!existsSync(join(dir,'_headers')))return
 server.middlewares.use((req,res,next)=>{
   const url=new URL(req.url,'http://localhost')
   const path=url.pathname
   for(const [name,value] of Object.entries(policy))res.setHeader(name,value)
   res.setHeader('Cache-Control',/^\/(world\/|assets\/[^/]+\.(js|css)$)/.test(path)?immutable:revalidate)
   if(pages.has(path))req.url=(path==='/'?'/index':path)+'.html'+url.search
   else if(!existsSync(join(dir,path))||path==='/_headers'){
     res.statusCode=404
     res.setHeader('Content-Type','text/html; charset=utf-8')
     res.end(readFileSync(join(dir,'404.html')))
     return
   }
   next()
 })
}
