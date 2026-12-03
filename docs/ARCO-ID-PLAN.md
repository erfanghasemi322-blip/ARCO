# ARCO ID — Foundation Plan

Status: design-only, not deployed.

## Scope and safety boundary

This document prepares an isolated implementation path for ARCO ID. The live GitHub Pages site remains unchanged. No payment gateway has been registered, no money has been collected, and no production database has been created.

Financial, contractual, payment-provider onboarding, bank settlement, and identity-verification steps must be completed by a parent or legal guardian, with their knowledge and consent. This project will not bypass provider age, identity, or legal requirements.

## Current repository findings

- The public site is a static GitHub Pages site.
- The main page is index.html; the consultation feature is isolated in arco-consultation.js and arco-consultation.css.
- The repository README describes a GitHub Pages deployment.
- The connected Supabase account currently has one organization and no projects.
- No ARCO Supabase project, production database, or configured phone/SMS provider was found in the connected Supabase account.

## Proposed architecture

1. Frontend: keep the current GitHub Pages site. Add ARCO ID as a separately scoped feature only after the backend is ready.
2. Authentication: Supabase Auth phone OTP. Phone login requires a supported SMS provider and its configuration; provider availability, delivery to intended countries, and costs must be checked before enabling it.
3. Database: Supabase Postgres with private-by-default access and Row Level Security (RLS) on every exposed table.
4. Server-side operations: Supabase Edge Functions for creating payment requests, validating gateway callbacks, and changing subscription state. Never put gateway credentials, Supabase secret keys, or service-role credentials in browser code or the public repository.
5. Payment provider: gateway choice remains provisional. Zarinpal was suggested, but no provider onboarding or integration is approved or configured.
6. Subscription entitlement: access is granted only after a server-side verification of the payment with the gateway. A browser redirect or a client-provided success flag must never activate a subscription.

## Proposed data model

- profiles: one row per authenticated user; public-facing profile fields only. Phone number remains managed by Auth rather than copied into a public profile table unless a specific need is established.
- subscription_plans: plan code, display name, duration in days, price in IRR, active flag. Initial proposed three-month price: 250,000 toman (2,500,000 rial); other plan prices remain undecided.
- subscriptions: user, plan, start timestamp, end timestamp, status, and server-generated timestamps.
- payments: user, plan, amount in IRR, gateway, unique internal order ID, gateway reference, status, verification timestamp, and timestamps. Never store card numbers, CVV, PIN, or bank credentials.

## Security rules

- Enable RLS on all user-facing tables.
- A signed-in user may read only their own profile, subscriptions, and payment history.
- Users cannot write their own payment status, subscription status, start/end dates, or verification fields.
- Only trusted server-side functions may create payment intents or mark a payment as verified.
- Verify gateway callbacks server-to-server, validate amount and order identity, and make callback processing idempotent to prevent duplicate activation.
- Keep secret keys in the backend's secret store only.
- Apply rate limits and abuse protection to OTP and payment-intent endpoints.
- Do not expose privileged tables through the public Data API unless explicitly needed and protected by reviewed grants and RLS.

## Pricing note

The three-month plan's proposed base price is 250,000 toman. The final checkout total and any gateway fee treatment must be confirmed with the payment provider and the legal account holder before publication. No fee amount is assumed here.

## Work sequence

1. Complete this architecture review on an isolated branch.
2. Have the parent/legal guardian review the provider, payment, settlement, and legal-account requirements.
3. Select the Supabase organization and review any quoted project cost before creating a project.
4. Create a non-production Supabase project, then apply and verify the schema and RLS policies.
5. Configure and test phone OTP with a supported SMS provider.
6. Build and test server-side payment verification using provider sandbox/test mode.
7. Add the ARCO ID frontend behind a disabled feature flag or isolated page.
8. Run security checks and end-to-end tests before any production release.

## Current blockers

- No Supabase project exists yet.
- The Supabase organization must be explicitly selected before project creation.
- SMS provider and its cost/coverage are not configured.
- Payment provider selection and guardian-led onboarding are pending.
- Other plan prices and final checkout fee display are not confirmed.

## References

- Supabase architecture and security guidance: https://supabase.com/docs/guides/getting-started/the-supabase-way-to-build
- Supabase phone login: https://supabase.com/docs/guides/auth/phone-login
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase Edge Functions: https://supabase.com/docs/guides/functions
- Supabase changelog: https://supabase.com/changelog?types=breaking-change
