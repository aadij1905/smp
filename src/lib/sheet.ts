// Appends a row to Google Sheets via an Apps Script web app (see README).
export async function pushToSheet(row: Record<string, unknown>) {
  const url = process.env.GOOGLE_SHEET_WEBHOOK_URL
  if (!url) return
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: process.env.GOOGLE_SHEET_SECRET, at: new Date().toISOString(), ...row }),
  })
  // Apps Script answers 200 even when it rejects the secret, so check the body too.
  const text = await res.text()
  if (!res.ok || text !== 'ok') throw new Error(`Sheet webhook ${res.status}: ${text.slice(0, 100)}`)
}
