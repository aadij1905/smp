# Phase 2: Aggregator platform blueprint

Phase 1 (live now) is the marketing site plus a manual matching desk. Phase 2 turns that into a two-sided platform where clients and vendors each get a dashboard, documents are checked automatically, mapping is automated, and payments and invoices run through the platform.

This doc is the plan. Only what Phase 1 already uses has been built.

## What Phase 1 already provides (the base)

| Piece | Where | Phase 2 role |
|---|---|---|
| `services` | `collections/content.ts` | The service catalogue both sides pick from |
| `enquiries` (client leads) with `status` (incl. **approved**) and `services` | `collections/Enquiries.ts` | Becomes the client's **requirement** (one client can raise many) |
| `vendors` with `status`, `services`, `city`, `statesServed` | `collections/Vendors.ts` | The vendor profile behind the vendor login |
| `engagements` (client ↔ vendor mapping, `status`, approval rules enforced server-side) | `collections/Engagements.ts` | **The anchor record.** Documents, milestones, invoices and payments attach here |
| `match()` (services + location scoring) | `lib/matching.ts` | Powers auto-suggest and later auto-assign |
| Email + Google Sheet notifications | `lib/notify.ts` | Reused for platform notifications |

## Roles and logins

Add one auth collection `accounts` (separate from admin `users`), with `role: client | vendor` and a link to either an `organisations` record (client) or a `vendors` record. Payload auth gives sign-up, email verification, password reset and sessions. Login can be email OTP (the flow already exists in `actions.ts`) or a password.

Access rules (Payload access functions):
- A **client** sees only their organisation's requirements, documents, engagements and invoices.
- A **vendor** sees only engagements assigned to them, plus the client documents shared on those engagements.
- **Admin** sees everything.

## New collections

| Collection | Key fields |
|---|---|
| `organisations` | name, GSTIN, PAN, address, city/state, contacts, status (pending → approved) |
| `requirements` | organisation, services, location, description, due date, status (draft → submitted → docs-pending → ready → mapped → closed) |
| `documents` | owner (org or vendor), requirement/engagement, type (PAN, GST certificate, rent agreement, …), file, **verification** group (below) |
| `engagements` (extend) | requirement, milestones[], quoted fee, vendor payout |
| `invoices` | engagement, line items, GST split (CGST/SGST or IGST), number series, PDF, status |
| `payments` | invoice, gateway order/payment IDs, amount, status, webhook log |

## Document verification pipeline

When a client uploads a document:

1. **Upload** to private storage (never public URLs; signed links only).
2. **Quality check**: blur/sharpness score, resolution, crop, and whether pages are missing.
3. **Read and classify**: OCR plus an AI vision model (e.g. Claude) extracts the document type and key fields (name, number, dates, address).
4. **Validate**:
   - check the format of each number (PAN, GSTIN with checksum, Aadhaar masked)
   - cross-check names and addresses against the organisation profile
   - check expiry dates
   - optionally verify against government APIs, e.g. GSTIN lookup through a GSP or a provider such as Surepass/IDfy
5. **Tamper signals**: metadata anomalies, font/edit inconsistencies, duplicate hashes across accounts.
6. **Decide**:
   - Pass: `verified`; the requirement moves forward.
   - Fail with a clear reason ("Image is blurred", "PAN name doesn't match company"): `rejected`, and the client is notified to re-upload. The requirement stays in `docs-pending`, which blocks the next step.
   - Low confidence: `needs-review`, sent to a human queue in the admin.

Store every check's result on the document (`verification.checks[]`, `score`, `reason`, `checkedAt`) so admins can audit decisions. Run the pipeline as a Payload **job** (`jobs` queue), not inside the upload request.

## Automated mapping

When a requirement reaches `ready`, run `match()` against approved vendors and rank them by:
- service overlap and location
- the vendor's current workload (open engagements)
- rating and turnaround history (from completed engagements)

Start with **suggest, admin confirms**. That's today's "Suggested vendors" panel, moved into a queue. Switch to auto-assign per service once the suggestions prove reliable.

## Payments and invoices

- **Razorpay** (or Cashfree): orders API, UPI/cards/netbanking, webhooks to update `payments`.
- **Route/marketplace** split (Razorpay Route): collect from the client, pay out the vendor's share, keep the commission.
- GST-compliant invoice PDFs with sequential numbering, plus e-invoicing (IRN) once turnover requires it.
- Milestone billing: invoices can be raised per engagement milestone.

## Dashboards

- **Client:**
  - raise a requirement
  - upload documents, with the verification status and re-upload prompts
  - track engagements
  - pay invoices
  - download certificates and licences
- **Vendor:**
  - accept or decline assigned engagements
  - view the shared documents
  - update milestones
  - upload deliverables
  - see payouts
- **Admin** (the existing Payload admin):
  - review queues: approvals, documents needing review, unmapped requirements
  - payments and reports

The dashboards are Next.js routes under `/portal/*` in this same app, reading Payload through the local API with the logged-in account's access rules.

## Compliance and security

- **DPDP Act 2023**: consent at sign-up, a stated purpose for each document, retention limits, and the right to deletion.
- Encrypt documents at rest. Use signed, expiring download links, and keep an audit log of who viewed which document.
- Never store full Aadhaar numbers; mask them, or use an offline-XML/DigiLocker flow if needed.
- Rate-limit uploads and logins. Scan files for malware.

## Suggested build order

1. Accounts plus organisation onboarding (client and vendor sign-up, admin approval).
2. Requirements plus document upload, with manual verification in the admin.
3. Client and vendor dashboards (read-only first, then actions).
4. Automated document checks (quality, then classification, then validation).
5. Mapping queue with auto-suggest, then auto-assign per service.
6. Invoices and payments (Razorpay), then vendor payouts.

## Decisions to make before Phase 2

- Commission model: percentage, fixed fee, or a subscription for vendors.
- Which documents are needed for each service (drives the required-documents checklist).
- Which government or KYC verification APIs to pay for.
- Hosting moves to Postgres plus S3-compatible private storage (needed for documents and scale).
