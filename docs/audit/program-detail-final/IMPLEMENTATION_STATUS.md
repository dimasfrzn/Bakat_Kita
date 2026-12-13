# Implementation Status — Master Prompt v2

Status values follow the Master Prompt exactly. “Verified” here means static or isolated unit verification only unless explicitly marked runtime; no feature received live runtime verification.

| Feature | Status | Audit note |
|---|---|---|
| Detail route redesign | IMPLEMENTED BUT NOT FULLY VERIFIED | `/program-belajar/[slug]` is present and uses slug lookup; no live DB page request. |
| Navbar/footer reuse | IMPLEMENTED BUT NOT FULLY VERIFIED | Shared header/footer are used; static review only. Some footer destinations are omitted because no implemented route was found. |
| Hero | IMPLEMENTED BUT NOT FULLY VERIFIED | Reads Program data and mapped image; hidden schema fields are not fabricated. |
| Curriculum panel and accordion | IMPLEMENTED BUT NOT FULLY VERIFIED | Modules/material titles and types, lock presentation, plus/minus disclosure. No browser/keyboard runtime test. |
| Restricted materials | PARTIALLY IMPLEMENTED | Public payload omits content/resource fields; lesson/quiz endpoints fail closed pending server entitlement and sequencing validator. |
| Progress & Sertifikat | PARTIALLY IMPLEMENTED | Shows truthful enrollment status; completion progress and claim are withheld without validators. |
| Auth flow | IMPLEMENTED BUT NOT FULLY VERIFIED | Login return target is preserved; no live auth session tested. |
| Enrollment and duplicate protection | IMPLEMENTED BUT NOT FULLY VERIFIED | Free path has server-side transaction and active duplicate handling; DB constraints were not tested live. Re-enrollment policy conflicts with K-32. |
| Free vs paid | PARTIALLY IMPLEMENTED | Free enrollment can proceed; paid is explicitly disabled; NULL price is blocked. |
| Payment creation and resume | BLOCKED BY INFRASTRUCTURE | No provider integration, methods, payment URL, pending-resume, or expiry authority found. |
| Webhook verification and idempotency | BLOCKED BY INFRASTRUCTURE | No Program webhook endpoint or provider signature/settlement verifier found. |
| Material access | PARTIALLY IMPLEMENTED | Unsafe prototype serving is closed; authorized delivery is not implemented because server entitlement and K-14 contracts are unavailable. |
| Progress calculation | BLOCKED BY INFRASTRUCTURE | K-14 enforcement contract and implemented LessonProgress/K-41 evidence validators are absent from the active route. |
| Review display | IMPLEMENTED BUT NOT FULLY VERIFIED | Read query calculates rating distribution and only includes reviews linked to an ISSUED certificate. No DB runtime. |
| Review via claim modal | NOT IMPLEMENTED | Standalone POST is disabled; integrated atomic review/certificate claim is unavailable without validators. |
| Certificate issuance | BLOCKED BY INFRASTRUCTURE | Claim intentionally refuses issuance without approved completion validators/evidence; schema 0012 is unapplied. |
| PDF | IMPLEMENTED BUT NOT FULLY VERIFIED | Existing PDF generator and protected route are included; no live route/PDF download tested. |
| Public verification | IMPLEMENTED BUT NOT FULLY VERIFIED | Token route/page includes ISSUED/REVOKED handling; schema 0012 not deployed and route not run. |
| LinkedIn | IMPLEMENTED BUT NOT FULLY VERIFIED | Share link points at public verification URL; no external publishing occurs and no browser test was run. |
| Recommendations | IMPLEMENTED BUT NOT FULLY VERIFIED | Query ranks same Career Path, then shared skills, then other eligible published Programs; no live query. |
| Image mapping | IMPLEMENTED AND VERIFIED | Isolated test confirms mapped current image files exist and unknown slugs have no fallback. |
| Responsive design | IMPLEMENTED BUT NOT FULLY VERIFIED | Responsive utility classes are present; no browser viewport/screenshot verification. |

## Discovered facts and discrepancies

- **Payment provider/method source/resume:** none found for Program payments. `lib/elearning/mock-purchase-service.js` and checkout/payment-success UI are a separate mock-purchase flow, not a Program payment settlement provider.
- **Schema:** 0012 is known to be unapplied. The code handles selected missing 0012 table/column failures safely, but no live schema check was allowed. No migration state is asserted for 0009–0011.
- **K-14:** sequence rule is approved in `DECISION_LOG.md`; the current public material path has no implementing LessonProgress gate. Do not describe the product rule itself as undecided.
- **K-41:** four categories and publication/completion principles are approved; actual validator/evidence implementation remains unavailable. Completion/certificate issuance stays blocked.
- **Re-enrollment:** K-32 says new/re-enrollment uses the latest PUBLISHED version/class. `program-service.js` currently blocks COMPLETED and ARCHIVED histories. Reconcile before activating re-enrollment.
- **Preview policy:** schema has no preview/access policy; public materials remain locked.
- **Fields hidden due to missing schema:** difficulty, duration, target participant, short description, and material duration/preview tags.
- **Images:** ten known Program slugs are mapped to local `public/images/section-04-elearning/` files; unknown slug returns `null` instead of fabricated artwork.
- **Footer routes:** FAQ/home section links are only kept where the destination exists; unsupported policy/social destinations are omitted. Verify destination availability before adding any links.

## Remaining runtime blockers

An authorized operator must establish the target migration state and apply approved migrations through 0012 before the dependent public catalog/certificate schema can be runtime-confirmed. Payment provider ownership/configuration, pending payment contract, webhook verification, K-14 server enforcement, K-41 evidence validators, and the K-32 re-enrollment resolution are separate prerequisites. No such operations were performed during audit packaging.
