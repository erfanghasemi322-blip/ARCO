# ARCO Premium — Implementation Plan

Status: preparation only. This branch is separate from the live GitHub Pages site. No production files, payment settings, SMS provider, or Supabase project have been changed.

## Confirmed product rules
- Sign-in: phone number + one-time SMS code (OTP).
- Trial: one 7-day trial per verified phone-number account, with access to the full feature set.
- After trial expiry: paid features are unavailable until an active subscription exists.
- Subscription: 250,000 toman for 90 days. Convert to the payment gateway's required currency unit explicitly at checkout; never assume toman/rial units.
- Renewal: a new 90-day period is appended to the current expiry when the user renews early; if expired, it starts from successful payment confirmation.
- Payment: activate or extend access only after server-side verification with the gateway.
- Owner/payout: a parent/guardian must own the eligible gateway/bank arrangement if required by provider and local rules.

## Architecture
- Frontend: existing GitHub Pages site.
- Authentication and database: Supabase Auth + Postgres.
- Server-side operations: Supabase Edge Functions (or another trusted server), never client-side secret keys.
- Payment: Iranian gateway selected and registered by the responsible adult.
- SMS: provider selected after checking Iran delivery, OTP support, pricing, and Supabase integration options.
- Protected files: move paid PDFs/media from public GitHub URLs into a private storage bucket or another protected origin. A front-end-only hide/show gate is not access control.

## Data model proposal
1. profiles: user_id (auth.users primary/foreign key), optional display name, created timestamp.
2. access_grants: user_id, grant_type (trial or subscription), starts_at, expires_at, created_at, optional payment reference. Trial uniqueness must be enforced server-side per user.
3. payments: internal id, user_id, gateway name, gateway transaction reference, amount in toman, currency/unit label, status, verified timestamp, created timestamp. Do not store card numbers, CVV, or OTP codes.
4. Optional admin_audit_log: privileged changes to grants and payment reconciliation.

All exposed tables must have RLS enabled. Users may read only their own profile, grants, and payment history. Clients must not be able to create or extend paid grants or mark payments successful. Those actions belong exclusively to trusted server-side code after gateway verification. Never expose Supabase service-role/secret keys in the browser.

## Required server workflows
- OTP sign-in: configure the SMS provider and rate limits; do not log OTP values.
- Trial grant: after phone verification, create the trial once, with a server-side timestamp and fixed 7-day expiry. Repeated requests must not reset it.
- Entitlement check: check current time against valid trial/subscription grants on every protected data request.
- Checkout: create a pending payment on the server and return the gateway redirect URL.
- Gateway callback: verify the transaction with the gateway server-to-server; make the handler idempotent; only then extend entitlement by 90 days.
- Renewal calculation: new_expiry = max(current_expiry, verified_payment_time) + 90 days.

## Rollout and acceptance checks
- Keep the default production branch untouched until the complete flow passes tests.
- Test a new phone, repeat trial attempt, expired trial, active subscription, early renewal, expired renewal, failed/cancelled payment, duplicate callback, and direct access to protected files.
- Verify RLS policies with both authenticated and unauthenticated clients.
- Confirm all public GitHub asset URLs are removed or intentionally left public only when they are free previews.
- Run Supabase security advisors before launch.

## Blockers requiring the account owner
- Confirm which adult-owned Supabase organization/project should host production data. Current connected Supabase account shows one organization and zero projects; ownership has not been confirmed.
- The organization currently visible is erfanghasemi322@gmail.com's Org; do not create a project there until the responsible account owner confirms it.
- Select and register the SMS provider.
- Select/register the payment gateway and confirm its amount unit, fees, settlement account, callback requirements, and legal eligibility.
- Provide only public/publishable project settings for frontend configuration. Never send passwords, OTPs, service-role keys, gateway secrets, or bank credentials in chat.

## Important pricing unit note
The product price is agreed as 250,000 toman. Some Iranian gateways accept rial values, so implementation must use the gateway's documented unit and convert exactly once (250,000 toman = 2,500,000 rial when the gateway expects rial).