-- ARCO Premium core schema (prepared, not yet applied to any Supabase project).
-- Access grants and payment status must be written only by trusted server-side code.

create table if not exists public.arco_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.arco_access_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  grant_type text not null check (grant_type in ('trial', 'subscription')),
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint arco_access_grants_valid_window check (expires_at > starts_at)
);

create index if not exists arco_access_grants_user_expiry_idx
  on public.arco_access_grants (user_id, expires_at desc);

-- A verified phone-number account may receive at most one trial grant.
create unique index if not exists arco_one_trial_per_user_idx
  on public.arco_access_grants (user_id)
  where grant_type = 'trial';

create table if not exists public.arco_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  gateway text not null,
  gateway_reference text unique,
  amount_toman integer not null check (amount_toman > 0),
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'failed', 'cancelled', 'refunded')),
  created_at timestamptz not null default now(),
  verified_at timestamptz
);

create index if not exists arco_payments_user_created_idx
  on public.arco_payments (user_id, created_at desc);

alter table public.arco_profiles enable row level security;
alter table public.arco_access_grants enable row level security;
alter table public.arco_payments enable row level security;

revoke all on public.arco_profiles from anon, authenticated;
revoke all on public.arco_access_grants from anon, authenticated;
revoke all on public.arco_payments from anon, authenticated;

grant select on public.arco_profiles to authenticated;
grant select on public.arco_access_grants to authenticated;
grant select on public.arco_payments to authenticated;

create policy "Users can read their own ARCO profile"
  on public.arco_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can read their own ARCO access grants"
  on public.arco_access_grants for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can read their own ARCO payments"
  on public.arco_payments for select to authenticated
  using ((select auth.uid()) = user_id);

-- Intentionally no client INSERT/UPDATE/DELETE policies.
-- Server-side functions using a secret key must never expose that key to the browser.
-- Trial creation, payment verification, and 90-day renewal logic are not implemented here.