-- Apply only to the owner-approved, isolated Starburst donation database first.
-- No donor names, email addresses, card data, or raw event payloads are stored.
begin;
create table if not exists public.starburst_payment_events (
  event_id text primary key,
  stripe_account text not null,
  event_type text not null,
  object_id text not null,
  event_created bigint not null,
  livemode boolean not null,
  payment_status text,
  received_at timestamptz not null default now()
);
alter table public.starburst_payment_events enable row level security;
revoke all on public.starburst_payment_events from anon, authenticated;
grant insert, select on public.starburst_payment_events to service_role;
commit;
