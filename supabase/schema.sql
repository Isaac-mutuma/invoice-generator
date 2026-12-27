-- Run in the Supabase SQL editor. All records are scoped to the authenticated user.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_name text not null default '', email text, address text, phone text, website text,
  kra_pin text, currency text not null default 'KES', payment_terms text default '14 days',
  number_format text default 'INV-YYYY-###', notes text, terms text, payment_instructions text,
  brand_color text default '#315caa', logo_path text, created_at timestamptz not null default now(),
  unique (user_id, id)
);
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete cascade,
  name text not null, email text, phone text, address text, kra_pin text,
  created_at timestamptz not null default now()
);
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  invoice_number text not null, client_name text not null, client_email text, client_address text,
  issue_date date not null, due_date date, status text not null default 'Draft',
  currency text not null default 'KES', extra_amount numeric(14,2) not null default 0,
  reference text, notes text, terms text, created_at timestamptz not null default now(),
  unique (business_id, invoice_number)
);
create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null, quantity numeric(14,3) not null default 1 check (quantity >= 0),
  unit_price numeric(14,2) not null default 0 check (unit_price >= 0),
  discount numeric(14,2) not null default 0 check (discount >= 0),
  tax_rate numeric(6,3) not null default 0 check (tax_rate >= 0), created_at timestamptz not null default now()
);
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0), payment_date date not null default current_date,
  method text, reference text, notes text, created_at timestamptz not null default now()
);
create table if not exists public.invoice_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete cascade,
  name text not null, template_key text not null, settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), unique (business_id, template_key)
);

create index if not exists invoices_user_created_idx on public.invoices(user_id, created_at desc);
create index if not exists clients_user_name_idx on public.clients(user_id, name);
create index if not exists invoice_items_invoice_idx on public.invoice_items(invoice_id);
create index if not exists payments_invoice_date_idx on public.payments(invoice_id, payment_date desc);

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.clients enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;
alter table public.invoice_templates enable row level security;

create policy "profile owner" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "business owner" on public.businesses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "client owner" on public.clients for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "invoice owner" on public.invoices for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "invoice item owner" on public.invoice_items for all using (exists (select 1 from public.invoices i where i.id = invoice_id and i.user_id = auth.uid())) with check (exists (select 1 from public.invoices i where i.id = invoice_id and i.user_id = auth.uid()));
create policy "payment owner" on public.payments for all using (user_id = auth.uid() and exists (select 1 from public.invoices i where i.id = invoice_id and i.user_id = auth.uid())) with check (user_id = auth.uid() and exists (select 1 from public.invoices i where i.id = invoice_id and i.user_id = auth.uid()));
create policy "template owner" on public.invoice_templates for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Keep profiles in sync with Auth signups.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', '')) on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

-- Logo bucket: private storage, with an owner-id first path segment.
insert into storage.buckets (id, name, public) values ('business-logos', 'business-logos', false) on conflict (id) do nothing;
create policy "logo owner read" on storage.objects for select using (bucket_id = 'business-logos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "logo owner insert" on storage.objects for insert with check (bucket_id = 'business-logos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "logo owner update" on storage.objects for update using (bucket_id = 'business-logos' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'business-logos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "logo owner delete" on storage.objects for delete using (bucket_id = 'business-logos' and (storage.foldername(name))[1] = auth.uid()::text);
