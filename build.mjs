// Runs before Wrangler bundles the Worker. No API keys or additional packages required.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'

const base = 'https://iqlimafasha.my.id'
const home = base + '/'
const read = file => readFileSync(file, 'utf8')
function save(path, data) {
  const value = typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n'
  if (existsSync(path) && read(path) === value) return
  mkdirSync(dirname(path), {recursive: true})
  writeFileSync(path, value)
}

// Only public, self-canonical HTML pages belong in the sitemap. Skip draft,
// duplicate and noindex documents, and never treat #section links as URLs.
function* pages(dir) {
  for (const item of readdirSync(dir, {withFileTypes: true})) {
    if (/^[._]/.test(item.name) || ['node_modules','404.html','500.html'].includes(item.name)) continue
    const file = join(dir, item.name)
    if (item.isDirectory()) yield* pages(file)
    else if (item.isFile() && item.name.endsWith('.html')) yield file
  }
}
function attr(tag, name) {
  return tag.match(new RegExp('\\s' + name + '\\s*=\\s*(["\x27])(.*?)\\1', 'i'))?.[2]
}
function modified(file) {
  try {
    // A shallow clone may attribute every file to its boundary commit.
    const log = execFileSync('git',['log','-1','--format=%H %cI','--',file],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()
    const [sha,time] = log.split(' ')
    if (!time) return ''
    const shallow = execFileSync('git',['rev-parse','--git-path','shallow'],{encoding:'utf8'}).trim()
    if (existsSync(shallow) && read(shallow).includes(sha)) return ''
    return new Date(time).toISOString().slice(0,19) + 'Z'
  } catch { return '' }
}
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const urls = []
for (const file of pages('.')) {
  const head = read(file).split(/<\/head>/i)[0]
  const tags = head.match(/<(?:link|meta)\s[^>]*>/gi) || []
  if (tags.some(t => /^(robots|googlebot)$/i.test(attr(t,'name')) && /\b(noindex|none)\b/i.test(attr(t,'content')))) continue
  const loc = attr(tags.find(t => attr(t,'rel') === 'canonical') || '', 'href')
  const route = relative('.', file).replaceAll('\\','/').replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')
  if (!loc || new URL(loc,home).href !== new URL(route,home).href) continue
  const image = attr(tags.find(t => attr(t,'property') === 'og:image') || '', 'content')
  const last = modified(file)
  const fields = ['<loc>'+esc(new URL(loc,home).href)+'</loc>']
  if (last) fields.push('<lastmod>'+last+'</lastmod>')
  if (image && image.startsWith(home)) fields.push('<image:image><image:loc>'+esc(image)+'</image:loc></image:image>')
  urls.push('  <url>\n    '+fields.join('\n    ')+'\n  </url>')
}
if (!urls.some(u => u.includes('<loc>'+home+'</loc>'))) throw Error('Missing indexable homepage')
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+urls.sort().join('\n')+'\n</urlset>\n')

const html = read('index.html')
const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
// Google ProfilePage expects a complete ISO timestamp if an optional date is supplied.
const page = graph['@graph'].find(item => item['@type'] === 'ProfilePage')
if (!page?.mainEntity?.['@id'] || !graph['@graph'].some(item =>
  item['@type'] === 'Person' && item['@id'] === page.mainEntity['@id'])) {
  throw Error('ProfilePage must reference its Person')
}
for (const key of ['dateCreated', 'dateModified']) {
  if (!(key in page)) continue
  const value = page[key]
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) ||
      !Number.isFinite(Date.parse(value)) ||
      new Date(value.slice(0,10)).toISOString().slice(0,10) !== value.slice(0,10)) {
    throw Error('Invalid ProfilePage datetime: ' + key)
  }
}
if (page.dateCreated && page.dateModified && Date.parse(page.dateCreated) > Date.parse(page.dateModified)) {
  throw Error('Profile creation cannot be later than modification')
}
save('profile.json', graph)

const searchPath = '/.well-known/search'
const skillPath = '/.well-known/agent-skills/qia-profile/SKILL.md'
const skill = read('qia-profile.md')
const description = skill.match(/^description: (.+)$/m)[1]
save(skillPath.slice(1), skill)
save('.well-known/agent-skills/index.json', {
  $schema:'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
  skills:[{name:'qia-profile',type:'skill-md',description,url:base+skillPath,
    digest:'sha256:'+createHash('sha256').update(skill).digest('hex')}]
})
const api = {
  openapi:'3.1.0',info:{title:'Portofolio Iqlima Fasha Rizqia',version:'1.0.0'},
  servers:[{url:base}],
  paths:{
    '/profile.json':{get:{operationId:'readQiaProfile',summary:'Baca profil publik Qia dalam JSON-LD',
      responses:{200:{description:'Profil, proyek, dan rujukan publik',content:{
        'application/json':{schema:{type:'object',required:['@context','@graph'],properties:{
          '@context':{type:'string'},'@graph':{type:'array',items:{type:'object'}}}}}}}}}},
    [searchPath]:{get:{operationId:'searchQiaPortfolio',summary:'Telusuri isi portofolio Qia',
      parameters:[{in:'query',name:'q',required:true,schema:{type:'string',minLength:1},example:'DearQia Store'}],
      responses:{200:{description:'Cuplikan dari indeks pencarian Cloudflare',content:{'text/markdown':{schema:{type:'string'}}}},
        400:{description:'Kueri tidak valid'},429:{description:'Terlalu banyak permintaan'}}}}
  }
}
save('openapi.json',api)
save('.well-known/api-catalog',{linkset:Object.keys(api.paths).map(path=>({
  anchor:base+path,'service-desc':[{href:base+'/openapi.json',type:'application/json'}],
  'service-doc':[{href:base+skillPath,type:'text/markdown'}]
}))})
// Public Cloudflare AI Search instance verified with initialize, tools/list and search.
const card = '/portfolio/mcp/server-card'
const cardType = 'application/mcp-server-card+json'
save(card.slice(1), {
  $schema:'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name:'id.my.iqlimafasha/portfolio',title:'Iqlima Fasha Rizqia (Qia)',version:'1.0.0',
  description:'Telusuri profil, pengalaman, proyek, dan usaha Iqlima Fasha Rizqia (Qia).',
  remotes:[{type:'streamable-http',url:'https://1a4a51f1-2d47-44af-bf29-678f5acba8c6.search.ai.cloudflare.com/mcp'}]
})
save('.well-known/ai-catalog.json',{specVersion:'0.9',entries:[
  {identifier:'urn:air:iqlimafasha.my.id:portfolio:mcp',type:cardType,url:base+card,
   representativeQueries:[
     'Siapa Iqlima Fasha Rizqia dan apa latar belakang pendidikannya?',
     'Apa pengalaman kerja Qia di bidang HR dan operasional data?',
     'Proyek analisis data apa saja yang dikerjakan Iqlima Fasha Rizqia?',
     'Apa peran Qia di CV Mars Electronics dan DearQia Store?'
   ]}
]})
console.log('Portfolio pages in sitemap:',urls.length)
