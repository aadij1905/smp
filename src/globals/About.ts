import type { Field, GlobalConfig } from 'payload'

const text = (name: string, label: string, textarea = false): Field => (textarea ? { name, label, type: 'textarea' } : { name, label, type: 'text' })
const paras = (name: string, label: string): Field => ({ name, label, type: 'array', fields: [{ name: 'text', type: 'textarea', required: true }] })

export const About: GlobalConfig = {
  admin: { group: 'Settings', description: 'All text on the About Us page. Leadership comes from Partners & Team; the map list from Contact settings.' },
  slug: 'about',
  label: 'About page',
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  fields: [
    text('heroTitle', 'Page title'),
    text('introLead', 'Opening sentence', true),
    paras('introParagraphs', 'Opening paragraphs'),
    text('whatWeDoTitle', '"What we do" heading'),
    paras('whatWeDoParagraphs', '"What we do" paragraphs'),
    text('approachTitle', '"How we work" heading'),
    {
      name: 'approach', label: 'Steps', type: 'array',
      fields: [{ name: 'title', type: 'text', required: true }, { name: 'text', type: 'textarea' }],
    },
    text('mission', 'Mission', true),
    text('vision', 'Vision', true),
    text('networkTitle', 'Network heading'),
    paras('networkParagraphs', 'Network paragraphs'),
    text('commitmentTitle', 'Commitment heading'),
    paras('commitmentParagraphs', 'Commitment paragraphs'),
    text('commitmentGoal', 'Bold closing line'),
    text('technologyTitle', 'Technology heading'),
    paras('technologyParagraphs', 'Technology paragraphs'),
    text('leadershipTitle', 'Leadership heading'),
    text('presenceTitle', 'Presence heading'),
  ],
}
