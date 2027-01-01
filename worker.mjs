// Explicit Markdown requests only. A wildcard on its own is a browser/HTML request.
function prefersMarkdown(accept) {
  const quality = new Map()
  for (const range of (accept || '').toLowerCase().split(',')) {
    const [type, ...params] = range.split(';').map(s => s.trim())
    const weight = params.find(p => /^q\s*=/.test(p))
    const q = weight ? Number(weight.split('=')[1]) : 1
    if (q >= 0 && q <= 1) quality.set(type, Math.max(quality.get(type) ?? 0, q))
  }
  const md = quality.get('text/markdown') ?? 0
  const html = quality.get('text/html') ?? quality.get('text/*') ?? quality.get('*/*') ?? 0
  return md > 0 && md >= html
}

function varyAccept(headers) {
  const fields = (headers.get('Vary') || '').toLowerCase().split(',').map(s => s.trim())
  if (!fields.includes('accept') && !fields.includes('*')) headers.append('Vary', 'Accept')
}

// Extract the public portfolio from the source HTML, before any animation or carousel clones.
async function portfolioMarkdown(response) {
  const base = 'https://iqlimafasha.my.id/'
  const discovery = [
    '---', 'agent:',
    '  instructions: "Search the public portfolio of Iqlima Fasha Rizqia (Qia) for work experience, projects, research and businesses. Results are Markdown excerpts."',
    '  endpoint: "https://iqlimafasha.my.id/.well-known/search?q={query}"',
    '  method: "GET"',
    '  documentation: "https://developers.cloudflare.com/ai-search/how-to/search-for-agents/"',
    '---'
  ].join('\n')
  const blocks = [discovery, '# Iqlima Fasha Rizqia (Qia)', '[Portofolio resmi](' + base + ')']
  const parser = new HTMLRewriter()
  const selectors = [
    '#faq summary',
    'main section h2', 'main section h3', 'main section p', 'main section dt',
    'main section dd', 'main article small', '#pengalaman article b',
    '#publikasi small', '#sertifikasi li', '#bisnis article > a', '#kontak .socials a'
  ]
  // Select only non-overlapping content blocks. Inline emphasis stays plain text.
  let active = null
  for (const selector of selectors) {
    parser.on(selector, {
      element(el) {
        const tag = el.tagName
        const prefix = {h2:'## ', h3:'### ', dt:'### ', summary:'### ', li:'- '}[tag] || ''
        const block = {text: '', tag}
        active = block
        const href = el.getAttribute('href')
        el.onEndTag(() => {
          active = null
          const text = block.text.replace(/\s+/g, ' ').trim()
            .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
            .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
          if (!text) return
          const link = href?.startsWith('https://') ? '[' + text + '](' + href + ')' : text
          blocks.push(prefix + link)
        })
      },
      text(chunk) { if (active) active.text += chunk.text }
    })
  }
  parser.on('main br', {element() { if (active) active.text += active.tag === 'h2' ? ' ' : ' · ' }})
  parser.on('main p a', {element(el) {
    const href = el.getAttribute('href')
    if (!active || !(href?.startsWith('#') || href?.startsWith('https://'))) return
    const block = active
    block.text += '['
    el.onEndTag(() => { block.text += '](' + new URL(href, base).href + ')' })
  }})
  await parser.transform(response).arrayBuffer()
  blocks.push('[Kontak Qia](' + base + '#kontak)')
  return blocks.join('\n\n') + '\n'
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if ((path !== '/' && path !== '/index.html') || !['GET', 'HEAD'].includes(request.method)) {
      return env.ASSETS.fetch(request)
    }
    const markdown = prefersMarkdown(request.headers.get('Accept'))
    // Never apply an HTML range or cache validator to the generated representation.
    const source = markdown
      ? new Request(request.url, {headers: {Accept: 'text/html'}})
      : request
    const asset = await env.ASSETS.fetch(source)
    const headers = new Headers(asset.headers)
    varyAccept(headers)
    for (const link of [
      '</.well-known/api-catalog>; rel="api-catalog"',
      '</.well-known/ai-catalog.json>; rel="ai-catalog"',
      '</openapi.json>; rel="service-desc"; type="application/json"',
      '</.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"',
      '</profile.json>; rel="alternate"; type="application/json"'
    ]) headers.append('Link', link)
    if (!markdown || asset.status !== 200 || !headers.get('Content-Type')?.startsWith('text/html')) {
      return new Response(asset.body, {status: asset.status, headers})
    }
    const body = request.method === 'HEAD' ? null : await portfolioMarkdown(asset)
    for (const key of ['Content-Length','Content-Encoding','Content-Range','ETag','Last-Modified','Accept-Ranges','Content-Digest']) headers.delete(key)
    headers.set('Content-Type', 'text/markdown; charset=utf-8')
    headers.set('Cache-Control', 'no-store')
    return new Response(body, {headers})
  }
}
