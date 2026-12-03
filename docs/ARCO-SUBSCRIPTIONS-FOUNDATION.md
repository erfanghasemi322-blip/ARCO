# ARCO subscription foundation

Status: preparation only. This branch is not deployed to GitHub Pages.

## Product rules
- Phone-number sign-in with SMS OTP.
- One seven-day trial per verified account. Trial start and expiry are assigned server-side only.
- Paid plan: 250,000 IRR? No: **250,000 toman** for 90 days. Store monetary values as integer toman and label the unit explicitly.
- Renewals extend from the later of the current active expiry or the verified payment time.
- A payment is not trusted from a browser redirect. Only a verified server-side provider callback/webhook may mark it paid.
- Trial and subscription entitlement decisions are server-side.

## Existing site findings
- The current account panel in `index.html` stores local browser profiles in `localStorage`; it is not phone authentication and cannot enforce entitlements.
- GitHub Pages serves static assets publicly. Hiding UI or disabling buttons does not protect direct URLs to PDFs, videos, scripts, or other files.
- The live site must not be switched to paid access until private content delivery and server-side authorization are in place and tested.

## Proposed architecture
- Keep GitHub Pages for the public shell and marketing/preview pages.
- Supabase Auth phone OTP for identity, with an SMS provider configured only after the account owner approves its cost and contract.
- Private database records for trial grants, subscriptions, and payment attempts.
- Edge Functions for entitlement checks and payment callbacks. Keep provider secrets and Supabase secret/service-role keys server-side only.
- Move paid documents/media to private object storage or an authenticated content endpoint; issue short-lived signed URLs only after an entitlement check.
- Do not store card/bank credentials. Do not mark a payment successful based only on query parameters or a client-side response.

## Before activation
1. Create/select the Supabase organization and project; verify current Free-plan limits and inactivity behavior.
2. Configure phone OTP and a suitable SMS provider. Supabase phone verification requires a configured SMS provider; SMS costs are separate.
3. Confirm an eligible adult account holder and payment gateway account with a parent/guardian. The payment provider's current terms, identity requirements, and fees must be checked directly.
4. Agree the exact payment provider and webhook signature-verification method.
5. Decide which existing ARCO resources are paid, and whether public previews remain.
6. Deploy schema and functions to a non-production project, test trial abuse cases, payment replay, duplicate callbacks, renewal, expiry, and direct file URL access.
7. Only then merge/deploy to the live site.

## Important limitation
A GitHub Pages site cannot itself enforce access control for files that it publicly serves. A front-end-only lock is cosmetic and must not be presented as a secure paywall.
