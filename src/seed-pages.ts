// Copies the current page text into the admin so it can be edited there. Run: npm run seed:pages
// Safe to re-run: anything already in the admin is left alone. Privacy and Terms are read from the live site (SEED_SITE_URL or NEXT_PUBLIC_SITE_URL).
import { getPayload } from 'payload'
import config from '@payload-config'
import path from 'path'
import { ABOUT, HOME, PRESENCE_DEFAULT } from './lib/defaults'
import { SERVICE_AREAS } from './lib/serviceAreas'

type Seg = string | [string, string] | { b: string }
const textNode = (text: string, format = 0) => ({ type: 'text', version: 1, text, detail: 0, format, mode: 'normal', style: '' })
const inline = (segs: Seg[]) =>
  segs.map((s) =>
    s === '\n' ? { type: 'linebreak', version: 1 }
    : typeof s === 'string' ? textNode(s)
    : Array.isArray(s) ? { type: 'link', version: 3, fields: { linkType: 'custom', url: s[1], newTab: false }, direction: 'ltr', format: '', indent: 0, children: [textNode(s[0])] }
    : textNode(s.b, 1))
const block = (type: string, extra: object, children: unknown[]) => ({ type, version: 1, direction: 'ltr', format: '', indent: 0, children, ...extra })
const para = (segs: Seg[]) => block('paragraph', { textFormat: 0, textStyle: '' }, inline(segs))
const root = (children: unknown[]) => ({ root: { type: 'root', version: 1, direction: 'ltr', format: '', indent: 0, children } })

const FAQS: [string, Seg[]][] = [
  ['Which businesses do you work with?', ['Startups, small and medium-sized enterprises, established businesses, contractors, industrial establishments and other organisations that need support with statutory, labour law, HR or legal requirements.']],
  ['Which states do you cover?', ['Our associate network currently covers 28 states and 4 union territories, listed on our ', ['About page', '/about#presence'], '. If your location is not listed, contact us and we will tell you whether we can help.']],
  ['How do I get started?', ['Send us your requirement through the ', ['contact page', '/contact'], ', with your business details, location and the service you need. Our team reviews it and gets back to you about the scope, documents, fees and expected timelines.']],
  ['How long does a registration or licence take?', ['It depends on the service, the state, how ready your documents are and how long the department takes to process the application. We give you an estimate once we have reviewed your requirement.']],
  ['How are your fees decided?', ['Fees depend on the scope of work, the number of locations and whether the service is one-time or recurring. We share a quotation after understanding your requirement.']],
  ['Can you guarantee an approval?', ['No. Approvals, registrations and licences are decided by the relevant authorities. We prepare the documentation, file the application correctly and follow up until a decision is made.']],
  ['Do you provide legal opinions or representation?', ['Services that involve legal opinions, representation or other reserved professional work are provided through appropriately qualified and authorised professionals.']],
  ['How can I join your network as an associate?', ['Register through the ', ['Partner With Us', '/register-vendor'], ' page. Our team reviews each registration and contacts you about verification and terms. Registration does not guarantee work assignments.']],
  ['How do you handle the information I share?', ['We use it only to provide the services you request and keep access limited to the people working on it. Details are in our ', ['Privacy Policy', '/privacy'], '.']],
]

// Rendered page HTML -> Lexical (headings, paragraphs, lists, links, bold).
const decode = (s: string) => s.replace(/<!--.*?-->/g, '').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
function segments(html: string): Seg[] {
  const out: Seg[] = []
  const re = /<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>|<(strong|b)>([\s\S]*?)<\/\3>|(<br\s*\/?>)|<[^>]+>|([^<]+)/g
  for (let m; (m = re.exec(html)); ) {
    if (m[1] !== undefined) out.push([decode(m[2].replace(/<[^>]+>/g, '')), decode(m[1])])
    else if (m[3]) out.push({ b: decode(m[4].replace(/<[^>]+>/g, '')) })
    else if (m[5]) out.push('\n')
    else if (m[6]) out.push(decode(m[6]))
  }
  return out.filter((s) => s !== '')
}
function htmlToLexical(html: string) {
  const nodes: unknown[] = []
  let updated = ''
  const re = /<(h2|h3|p|ul|ol)\b([^>]*)>([\s\S]*?)<\/\1>/g
  for (let m; (m = re.exec(html)); ) {
    const [, tag, attrs, inner] = m
    if (tag === 'p' && /class="muted"/.test(attrs)) updated = decode(inner.replace(/<[^>]+>/g, ''))
    else if (tag === 'p') nodes.push(para(segments(inner)))
    else if (tag === 'h2' || tag === 'h3') nodes.push(block('heading', { tag }, inline(segments(inner))))
    else {
      const items = [...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((x, i) => block('listitem', { value: i + 1 }, inline(segments(x[1]))))
      nodes.push(block('list', { listType: tag === 'ul' ? 'bullet' : 'number', start: 1, tag }, items))
    }
  }
  return { updated, body: root(nodes) }
}

const payload = await getPayload({ config })
const count = async (collection: 'service-areas' | 'faqs' | 'pages') => (await payload.count({ collection })).totalDocs
const log = (m: string) => payload.logger.info(m)
const upload = async (file: string, alt: string) =>
  (await payload.create({ collection: 'media', data: { alt }, filePath: path.resolve(process.cwd(), 'public/images', file) })).id

if (!(await count('service-areas'))) {
  for (const [order, a] of SERVICE_AREAS.entries()) {
    await payload.create({
      collection: 'service-areas',
      data: {
        title: a.title, slug: a.id, order, icon: a.icon, short: a.short, intro: a.intro, note: a.note,
        items: a.items.map((text) => ({ text })),
        image: await upload(a.image.split('/').pop()!, a.title),
      },
    })
  }
  log('Service categories added')
}

const home = await payload.findGlobal({ slug: 'homepage' })
if (!home.headlineStart) {
  await payload.updateGlobal({ slug: 'homepage', data: HOME as never })
  log('Homepage text added')
}
const about = await payload.findGlobal({ slug: 'about' })
if (!about.heroTitle) {
  await payload.updateGlobal({ slug: 'about', data: ABOUT })
  log('About text added')
}
const settings = await payload.findGlobal({ slug: 'settings' })
if (!settings.presence?.length) {
  await payload.updateGlobal({ slug: 'settings', data: { presence: PRESENCE_DEFAULT } })
  log('Presence list added')
}

if (!(await count('faqs'))) {
  for (const [order, [question, answer]] of FAQS.entries()) {
    await payload.create({ collection: 'faqs', data: { question, order, answer: root([para(answer)]) as never } })
  }
  log('FAQs added')
}

const site = (process.env.SEED_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')
for (const [slug, title] of [['privacy', 'Privacy Policy'], ['terms', 'Terms of Use']] as const) {
  const have = await payload.count({ collection: 'pages', where: { slug: { equals: slug } } })
  if (have.totalDocs) continue
  const html = await fetch(`${site}/${slug}`).then((r) => r.text())
  const section = html.match(/<div class="wrap prose">([\s\S]*?)<\/div><\/section>/)?.[1]
  if (!section) { log(`Could not read ${site}/${slug}, skipped`); continue }
  const { updated, body } = htmlToLexical(section)
  await payload.create({ collection: 'pages', data: { title, slug, updated, body: body as never } })
  log(`${title} added`)
}
process.exit(0)
