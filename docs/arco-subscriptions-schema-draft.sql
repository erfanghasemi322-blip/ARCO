-- ARCO subscription data model draft.
-- REVIEW BEFORE APPLYING. This file is a design artifact, not an applied migration.
-- Keep these records inaccessible to browser clients; server-side Edge Functions perform writes.

create schema if not exists private;

create table if not exists private.trial_grants (
  user_id uuid primary key references auth.users(id) on delete cascade,
  started_at timestamptz not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint trial_grants_valid_window check (expires_at > started_at),
  constraint trial_grants_seven_days check (expires_at = started_at + interval '7 days')
);

create table if not exists private.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_code text not null default 'quarterly',
  amount_toman integer not null default 250000,
  currency text not null default 'IRR',
  status text not null check (status in ('pending','active','expired','cancelled','refunded')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  constraint subscriptions_amount check (amount_toman = 250000),
  constraint subscriptions_plan check (plan_code = 'quarterly'),
  constraint subscriptions_valid_window check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create index if not exists subscriptions_user_expiry_idx
  on private.subscriptions (user_id, ends_at desc);

create table if not exists private.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid references private.subscriptions(id) on delete set null,
  provider text not null,
  provider_reference text unique,
  amount_toman integer not null default 250000,
  status text not null check (status in ('created','pending','paid','failed','refunded')),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint payment_attempts_amount check (amount_toman = 250000)
);

-- Defense in depth. These tables are intended for server-side access only.
alter table private.trial_grants enable row level security;
alter table private.subscriptions enable row level security;
alter table private.payment_attempts enable row level security;

-- No client policies are intentionally created. Edge Functions must authenticate
-- the caller and use server-only credentials for controlled reads/writes.
-- Never expose a Supabase secret/service-role key in index.html or any JS asset.
