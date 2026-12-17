export const chapters = [
  { id:'home', name:'Scholar’s Terrace', subject:'Home', at:0, end:4 },
  { id:'gate', name:'Heavenly Gate', subject:'Disciplines', at:15, end:17 },
  { id:'research', name:'Court of Imperfections', subject:'Vulnerability research', at:29, end:34 },
  { id:'observatory', name:'Observatory of Ten Thousand Signals', subject:'Threat intelligence', at:46, end:49 },
  { id:'wall', name:'Unbroken Wall', subject:'Linux hardening', at:59, end:61 },
  { id:'workshop', name:'Pavilion of Heavenly Crafts', subject:'Engineering projects', at:72, end:75 },
  { id:'library', name:'Library of Forgotten Knowledge', subject:'Writing and credentials', at:86, end:89 },
  { id:'contact', name:'Restoration', subject:'Contact', at:100, end:100 },
]

export function chapterAt(p:number) {
  return chapters.findLastIndex((c,i)=> !i || p >= (chapters[i-1].end + c.at)/2)
}
