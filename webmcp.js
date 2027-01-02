// Read public page content before the carousels and year filters initialize.
(() => {
  const context = document.modelContext ?? navigator.modelContext
  if (typeof context?.registerTool !== 'function') return

  const graph = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph']
  const person = graph.find(item => item['@type'] === 'Person')
  const home = person.url
  const text = node => {
    const copy = node.cloneNode(true)
    copy.querySelectorAll('br').forEach(br => br.replaceWith(' · '))
    return copy.textContent.replace(/\s+/g, ' ').trim()
  }
  const list = (root, selector) => Array.from(root.querySelectorAll(selector), text)
  const cards = id => Array.from(document.querySelectorAll('#' + id + ' article'), article => ({
    title: text(article.querySelector('h3')),
    details: list(article, 'small,b,p')
  }))
  const pairs = id => Array.from(document.querySelectorAll('#' + id + ' dt'), dt => ({
    title: text(dt), details: [text(dt.nextElementSibling)]
  }))
  const cv = new URL(document.querySelector('#tentang a[download]').getAttribute('href'), home)
  const orcid = person.identifier?.propertyID === 'ORCID' ? person.identifier.url : null
  const sections = {
    profile: ['tentang', [person.name, person.alternateName, person.description, ...person.sameAs]],
    experience: ['pengalaman', cards('pengalaman')],
    projects: ['proyek', cards('proyek')],
    education: ['tentang', list(document, '#tentang h3 + p')],
    certifications: ['sertifikasi', list(document, '#sertifikasi li')],
    publications: ['publikasi', [
      ...list(document, '#publikasi small,#publikasi h2,#publikasi p:not(.researcher)'),
      ...(orcid ? ['Profil ORCID ' + person.name + ' · ' + orcid] : [])
    ]],
    businesses: ['bisnis', cards('bisnis')],
    cv: ['tentang', [cv.href]],
    organisasi: ['organisasi', [...cards('organisasi'), ...pairs('organisasi')]],
    keahlian: ['keahlian', pairs('keahlian')],
    faq: ['faq', Array.from(document.querySelectorAll('#faq details'), el =>
      list(el, 'summary,p').join(' '))]
  }
  const descriptions = {
    profile: 'Baca biodata singkat Iqlima Fasha Rizqia (Qia) dan tautan resmi profil publiknya.',
    experience: 'Lihat riwayat pekerjaan Qia, peran, periode dan tugas yang tercantum.',
    projects: 'Lihat proyek Qia, metode analisis, teknologi dan hasil yang dilaporkan.',
    education: 'Lihat perguruan tinggi, program studi, masa studi dan IPK Qia.',
    certifications: 'Lihat semua sertifikasi dan pelatihan Qia beserta penyelenggara dan tahun.',
    publications: 'Baca judul penelitian Qia, nama jurnal, status penerbitan, ringkasan, dan profil ORCID Qia.',
    businesses: 'Lihat peran Qia di CV Mars Electronics dan DearQia Store serta bidang usahanya.',
    cv: 'Dapatkan tautan PDF CV publik Iqlima Fasha Rizqia tanpa mengunduh berkas.'
  }
  const register = async (name, description, execute, properties = {}) => {
    try {
      await context.registerTool({
        name, description,
        inputSchema: {type: 'object', properties, required: Object.keys(properties), additionalProperties: false},
        annotations: {readOnlyHint: true},
        execute
      })
    } catch (err) {
      console.warn('WebMCP registration failed', name, err.name)
    }
  }
  for (const [key, description] of Object.entries(descriptions)) {
    const [id, items] = sections[key]
    register('get_' + key, description, async () => ({source: home + '#' + id, items}))
  }

  // Search stays in this tab. Never send user queries or open links.
  const words = s => s.toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu) || []
  const records = Object.entries(sections).flatMap(([key, [id, items]]) =>
    items.map(item => {
      const snippet = typeof item === 'string' ? item : [item.title, ...item.details].join(' · ')
      return {source: home + '#' + id, snippet, tokens: new Set(words(key + ' ' + id + ' ' + snippet))}
    }))
  register('search_portfolio', 'Cari kata kunci di portofolio Qia, termasuk organisasi, keahlian dan FAQ. Maksimal delapan cuplikan dengan sumber.', async input => {
    const q = input?.query
    if (typeof q !== 'string' || q.length > 160 || !words(q).length) throw TypeError('Masukkan 1–160 karakter dengan huruf atau angka.')
    const terms = [...new Set(words(q))]
    const results = records.map(({source, snippet, tokens}) => ({
      source, snippet, matches: terms.filter(term => tokens.has(term)).length
    })).filter(row => row.matches).sort((a,b) => b.matches - a.matches).slice(0,8)
    return {results}
  }, {query: {type: 'string', minLength: 1, maxLength: 160, description: 'Kata kunci, misalnya KNIME, BPS Depok atau DearQia.'}})
})()
