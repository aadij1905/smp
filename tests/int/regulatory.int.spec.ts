import { describe, expect, it } from 'vitest'
import { internalMatch, parseEpfo, parseEsic } from '@/lib/regulatory/sources'

describe('regulatory source parsers', () => {
  it('reads ESIC table rows', () => {
    const html = `<tr><td>4</td><td>E-VI</td><td>06-11-2026</td><td> <a href="/attachments/circularfile/Relax_1.pdf" target="_blank">Relaxation for J &amp; K - extension- PDF <img src="x.png" /> size:(453.33 KB) .</a></td><td>2026-11-06</td><td>26995/2026</td></tr>
      <tr><th>S.No.</th></tr>`
    expect(parseEsic(html)).toEqual([
      { source: 'esic', title: 'Relaxation for J & K - extension', url: 'https://esic.gov.in/attachments/circularfile/Relax_1.pdf', date: '2026-11-06' },
    ])
  })

  it('reads EPFO boxes and the date inside the title', () => {
    const html = `<div class="download-box"><h3 class="download-title">EDLI applications - Regarding No. 1189 dated 3/11/2025</h3><div class="meta-row"></div></div><a href="https://cdn.epfindia.gov.in/a.pdf" class="view-pdf-btn">View PDF</a>
      <div class="download-box"><h3 class="download-title">Holidays for 2026</h3></div><a href="/b.pdf">View PDF</a>`
    expect(parseEpfo(html)).toEqual([
      { source: 'epfo', title: 'EDLI applications - Regarding No. 1189 dated 3/11/2025', url: 'https://cdn.epfindia.gov.in/a.pdf', date: '2025-11-03' },
      { source: 'epfo', title: 'Holidays for 2026', url: 'https://www.epfo.gov.in/b.pdf', date: undefined },
    ])
  })
})

describe('internal circular filter', () => {
  it('hides department-internal titles and keeps employer ones', () => {
    expect(internalMatch('Transfer and posting of Assistant Directors')).toBe('Transfer')
    expect(internalMatch('Holidays for 2026')).toBe('Holidays')
    expect(internalMatch('Tender for housekeeping at ESIC Hospital, Okhla')).toBe('Tender')
    expect(internalMatch('कार्यालय आदेश संख्या 19 /2026')).toBe('कार्यालय आदेश')
    expect(internalMatch('Timely Deposite of NPS contribution and sent report')).toBe('NPS')
    expect(internalMatch('Relaxation for J & K - extension')).toBeUndefined()
    expect(internalMatch('EDLI applications - Regarding No. 1189 dated 3/11/2025')).toBeUndefined()
    expect(internalMatch('Extension of due date for filing ECR for October 2026')).toBeUndefined()
  })
})
