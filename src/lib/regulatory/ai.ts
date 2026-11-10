import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import type { FoundItem } from './sources'

const MODEL = 'claude-opus-5-5'
// "default" re-runs a request that a safety classifier declines on Anthropic's recommended fallback model.
const FALLBACK = { betas: ['server-side-fallback-2026-07-01' as const], fallbacks: 'default' as const }

let client: Anthropic | undefined
const claude = () => (client ??= new Anthropic()) // lazy: creating it at import breaks the jsdom tests that load the config

const AUDIENCE = `You work for Skill Matrix Partners, an Indian consultancy that helps employers, startups, contractors and
industrial establishments with statutory compliance, labour law, EPF/ESI, payroll, HR, POSH and business registrations.`

const Relevance = z.object({
  items: z.array(
    z.object({
      index: z.number().int(),
      relevant: z.boolean(),
      reason: z.string(),
    }),
  ),
})

/** Decides from the titles which circulars matter to employers. Returns one decision per input item. */
export async function classify(items: FoundItem[]) {
  const list = items.map((it, i) => `${i}. [${it.source.toUpperCase()}] ${it.title}`).join('\n')
  const res = await claude().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    ...FALLBACK,
    system: AUDIENCE,
    messages: [
      {
        role: 'user',
        content: `Below are new circulars from official Indian government sources, by title only.

Mark a circular relevant if an employer, HR team or business owner would need to know about it: changes to contribution
rates, filing or payment deadlines, registration or return procedures, compliance requirements, penalties, amnesty or
relaxation schemes, portal changes affecting employers, or employee benefit rules that employers must apply.

Mark it not relevant if it only concerns the department itself: internal office orders, staff transfers, promotions,
recruitment, hospital administration, tenders, holidays, budgets or travel rules for government staff.

Give a decision for every index, with a one-sentence reason.

${list}`,
      },
    ],
    output_config: { format: betaZodOutputFormat(Relevance) },
  })
  if (res.stop_reason === 'refusal' || !res.parsed_output) throw new Error(`Classification failed (${res.stop_reason})`)
  const byIndex = new Map(res.parsed_output.items.map((d) => [d.index, d]))
  return items.map((_, i) => byIndex.get(i) ?? { index: i, relevant: false, reason: 'No decision returned' })
}

const Draft = z.object({
  title: z.string(),
  summary: z.string(),
  markdown: z.string(),
})

/** Writes a draft explainer article from the circular's PDF. Always saved as a draft for a person to review. */
export async function draftArticle(item: FoundItem, pdf: Buffer) {
  const res = await claude().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    ...FALLBACK,
    system: AUDIENCE,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf.toString('base64') } },
          {
            type: 'text',
            text: `This is the official ${item.source.toUpperCase()} circular "${item.title}".

Write a short explainer article for the Skill Matrix Partners Insights page, for employers and HR teams.

- title: a clear, plain-English headline (no clickbait).
- summary: one or two sentences for the article card.
- markdown: the article body in Markdown, about 300-500 words, with these ## sections:
  What has changed; Who it affects; What employers should do; Key dates (omit this section if the circular gives none).
  End with a line giving the circular's reference number and date as stated in the document.

Use only facts stated in the circular. Do not invent deadlines, rates, penalties or reference numbers; if something is
unclear in the document, say so. Write in British/Indian English. Do not give legal advice or promise outcomes.`,
          },
        ],
      },
    ],
    output_config: { format: betaZodOutputFormat(Draft) },
  })
  if (res.stop_reason === 'refusal' || !res.parsed_output) throw new Error(`Draft failed (${res.stop_reason})`)
  return res.parsed_output
}
