# Forever in My Heart — master development blueprint
Version 1.0 • 5 December 2026 • Planning baseline, not a released product

## Product and brand
A private home for authentic memories, for people of all ages and abilities. Inspired by the founder's mother; publish her story only with consent. Operate under existing marketing business pending legal/name review. No public feed, followers, targeted ads, sale of private content or AI imitation of loved ones. Exact copy: **Your Story Matters.** / **Because love never says goodbye.** Palette: Signature Sage #82967E, Deep Forest #344B40, Warm Ivory #FAF7F0, Muted Gold #C4A574, Warm Charcoal #353C38, Dusty Rose #B98688 (optional accent). Heart/leaf motif, nature imagery, restrained decoration, readable sans body and serif headings. No registered trademark symbol unless registration confirmed. Existing images are visual references only; current written requirements override image errors, old pricing, rose-heavy styling, and unsupported claims such as “most popular”.

## Approved pricing (USD)
| Plan | Monthly | Annual | One-time | Intro one-time | Cloud allowance |
|---|---:|---:|---:|---:|---:|
| Forever | 7.99 | 59.99 | 99.99 | 79.99 | 10 GB |
| Forever Plus | 12.99 | 99.99 | 149.99 | 119.99 | 50 GB |
Gift one-time memberships at identical prices; no recurring charge or recipient payment card. 14-day trial, no payment required or automatic charge. Proposed trial quota 1 GB. One-time includes first year managed cloud from activation; subscriptions include hosting while active. No mandatory subscription for purchased local features. Existing memories remain accessible/exportable while retained; offline exports independent of membership. No unlimited lifetime cloud promise. After expiration stop new premium creation or uploads as applicable, never block export; retention/recovery policy must be approved before paid launch. Intro period proposed 30 days with trial price honored; confirm before marketing. Installments and upgrade credit deferred pending platform feasibility. No payment processing until owner approves sandbox and platform review.

## Feature requirements and screen inventory
| Screen | Required content and actions | Phase |
|---|---|---|
| Welcome/sign-in | Brand, start, accessibility, local demo; sign-in later | 1/3 |
| Home | Quick record, recent memories, feature shortcuts, backup status | 1 |
| Voice journal | Record/pause/stop where supported, title, save, playback, export original; optional transcription later | 2 |
| Video memories | Record/import, thumbnails, playback, title, favorites, original export | 2 |
| Letters From My Heart | Write/dictate via device keyboard, photo of handwriting, recipient, draft, export | 2 |
| Soundtrack of My Life | Collections, custom cover, title/artist/link, song/collection dedication via text/audio/video, reorder, open external service, export | 2 |
| My Life Story | Optional prompts, skip, text/voice/video response, chapters, reminders opt-in | 4 |
| From My Kitchen | Ingredients, steps, photo/video, story, printable recipe | 4 |
| Special Moments | Occasion, custom date, recipient, draft, timezone; delivery disabled until verified | 4/7 |
| My Loved Ones | Local contacts/collections, relationship optional; consent-based sharing later | 4/7 |
| Moments Together | Photo import, caption, albums, original export | 2 |
| Private Memory Vault | Search, filter, open, export item/all, backup state, restore | 2/3 |
| Living Legacy Trees | Dedication, optional photo, preview, entitlement or optional purchase, status, certificate export | 5 |
| Gift membership | Tier, message, printable/digital gift, recipient redemption, activation | 5 |
| Membership | Monthly/annual/one-time, trial, terms, restore purchases, manage subscription | 5 |
| Digital memory books | Select memories, preview, basic PDF, advanced layouts for Plus | 4 |
| Trusted legacy guardian | Invite, consent, revoke, verification, audit; no live release until reviewed | 7 |
| Our Story & Inspiration | Mission, consented founder story | 1 |
| Settings & accessibility | Text size, contrast, captions, reminders, privacy, account deletion | 1/3 |
| Storage & downloads | Usage, quota, backup/restore, export ZIP, help | 2/3 |

Core features in both tiers; Plus advanced organization, themes, prompts, family collections, keepsake templates and occasion planning. Exact feature gating subject to owner approval; essential privacy/accessibility/export never gated. Suggested navigation: Home, Memories, Create, Loved Ones, Account; Trees and Music prominent home shortcuts. All screens accessible via feature directory. No social feed. Large controls (44pt iOS/48dp Android minimum), dynamic type, screen reader labels, high contrast, captions/transcripts when available, reduced motion, no time pressure. Test with older users and fatigue/mobility/hearing/vision needs.

## Trees, gifting and music
Living Legacy Trees: “Love takes root. Memories live on.” One complimentary tree with each Forever or Plus one-time purchase including gifts, and each paid Plus annual term (renewal rule proposed). No complimentary tree for monthly or Forever annual. Optional additional trees proposed $9.99 each; budget $1/tree pending quote. Dedicate to living/deceased person, pet or occasion; private by default. No public dedication without consent. Preview certificate clearly marked preview; confirm actual planting only on partner confirmation; region/species only if supplied. No guarantee individual marked tree or visitation. Partner adapter disabled until contract, privacy and cost review. Tree-Nation, Arbor Day Foundation and One Tree Planted candidates. Gift redemption: single-use opaque token, hashed server-side, expiry/refund terms pending, no purchaser access to recipient memories, cloud year begins at activation. Verify platform rules before implementing sale/redemption. Music: save user-entered song metadata and HTTPS links to Spotify, Apple Music, YouTube Music, Amazon Music; external playback, no copyrighted audio copying, no scraping or automatic Spotify playlist creation without approved access. Export metadata and original dedications.

## Technical architecture
Expo React Native TypeScript, Expo Router, iOS/Android/web. Select compatible stable Expo SDK at setup; use npx expo install for compatible modules. Local-first repository interface; native SQLite metadata and persistent app document directory for media (not cache); web IndexedDB/OPFS or supported equivalent, warn about browser eviction and offer export. Native audio/video via current supported Expo modules; web feature-detect recording and provide import fallback. Save via staged file + atomic metadata transaction, verify bytes, recover orphan drafts after crash; never silently discard recordings. Store UUIDs, MIME, size, SHA-256 where supported, created/updated timestamps, ownership, local/remote state. No secrets in client or Git. Private Git repository, lockfile, .env.example, ignored credentials and media. Separate dev/test/prod. Use synthetic data only until security review.

Cloud candidate: Supabase auth/Postgres with row-level security; private Backblaze B2 buckets via server-side authorization and short-lived signed URLs. Never expose master credentials. Owner-scoped access, least privilege, rate limits, quota reservation and actual-byte validation, retry/resumable upload, integrity verification, encrypted transport and at-rest storage; independent backup copy with separate credentials/failure domain and tested restore. No claim of end-to-end encryption unless implemented and reviewed. Keep local copy until verified; explicit status local/pending/uploading/verified/failed. Server enforces entitlements, not UI. Account recovery and deletion with identity verification. No personal content in analytics, crash logs or push notification previews. Use opt-in notifications. Signed download URLs expire; authorize every request. Export ZIP with originals, manifest JSON, human-readable index HTML/text, letters/recipes PDF or text, song links, occasions and certificates; no dependency on app to read exported files. Verify checksums and restore. Large exports streamed/chunked, not loaded into memory. Backup is not GitHub; GitHub holds code only.

## Data model (proposed)
profiles, memories, media_assets, collections, collection_items, loved_ones, dedications, songs, prompts, responses, recipes, occasions, consent_grants, entitlements, purchases, gifts, tree_orders, backup_jobs, audit_events, legacy_requests. Every private record owner_id; sharing separate scoped grants, revocable; timestamps and soft-delete only within approved retention. Store provider identifiers and status, never card details. Server purchase receipt verification, idempotent webhooks, replay protection and refund/revocation handling. Gift token single use transaction. Tree order idempotency prevents duplicate charges/planting. Legacy release requires verified death/authority, explicit owner consent, recipient readiness, review and audit; no automatic release based solely on inactivity. Legal review required.

## Phases and acceptance gates
1. Foundation: routes, design tokens, accessible shell, synthetic data, local demo. Build/typecheck/lint; test iOS/Android/web where available. No cloud or billing.
2. Core memories: first milestone record voice, save, force-close, reopen, play, export and open independently; repeat airplane mode and permission denial, interruption, low storage, failed write. Then video, photos, letters, music and vault. Test original bytes and ZIP.
3. Cloud: only after cost approval; auth, private upload/download, quota, backup, restore, account recovery. Test cross-account denial, expired links, retry, checksum mismatch, deletion and recovery. Restore independent backup on clean device. No production data until reviewed.
4. Stories and keepsakes: prompts, recipes, loved ones, occasions drafts, books, accessibility and themes. Test no loss on edits and exported files readable offline.
5. Commerce: sandbox subscriptions, one-time, gifts, tree adapter; receipt verification, restore, refund, duplicate webhook, trial expiry, no forced charge, entitlement tests. Real payments/trees disabled until owner approval and partner/platform validation.
6. Release: device QA, privacy disclosures, accessibility review, security review, store testing rules, support and retention plan, backup drills, pricing validation. No release until owner signs off.
7. Expansion: verified future delivery, guardian, family sharing, printed books, Spotify integration, Compassion/Pay It Forward after funding/legal review. No promised launch dates.

## Budget and business assumptions
Pre-Cursor additional spend target $0; existing Cursor, free local tools. Publishing planning allowance Apple $99/year + Google $25 one-time, verify current terms. Base hosting estimate $25–65/month, not a quote. Raw storage planning rate $6.95/TB/month decimal, two copies = $0.0139/GB/month. At 10GB average, 100 users $13.90 storage/month + base; 1,000 users $139 + base. Full 10GB allowance two copies $1.67/year; 50GB $8.34/year. 15% store fee illustrative subject to eligibility. One-time intro net after fee: $67.99/$101.99; after full-year two-copy storage and $1 tree: $65.32/$92.65 before other costs. 1,000 equal-mix intro sales $99,990 gross; after assumed fee $84,991.50, full allowance two-copy annual storage $5,004, trees $1,000, leaving $78,987.50 before base hosting, taxes, labor, refunds, bandwidth etc. Not profit forecast. Trial abuse limits, payout delay and cash reserve required. No new paid service without approval. Optional cloud renewal prices/retention unresolved; model before release. No donations/tax-deductibility claims; future sponsorship legal/CPA review.

## Preflight and external gates
Prepared: product scope, pricing, architecture proposal, screen specifications, design references, cost model, acceptance tests, Cursor rules. Pending owner actions: verify trademark/name/domain (USPTO, Ohio Secretary of State, registrar; search is not clearance); install/check Node LTS, Git, Cursor, Expo account if needed; create private repo; confirm device availability. Pending during build: current vendor quotes and terms, payment/gift rules, cloud retention, partner agreement, legal privacy/terms and legacy review, final design approval, real-device testing. Do not claim these complete. Partner outreach after working demo, before live integration. No partner letters sent. No app built by this document.
