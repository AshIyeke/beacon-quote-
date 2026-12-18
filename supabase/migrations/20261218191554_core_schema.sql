
-- ========== helpers ==========
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ========== team ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'pending' check (role in ('owner','staff','pending')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ========== settings (single row) ==========
create table public.settings (
  id boolean primary key default true check (id),
  company_name text not null default 'Beacon Originals',
  tagline text,
  email text,
  whatsapp text,
  phone text,
  locations text,
  address text,
  rc_number text,
  tin text,
  bank_details text,
  logo_url text,
  quote_prefix text not null default 'BO',
  validity_days int not null default 30,
  late_payment_days int not null default 14,
  referral_discount_pct numeric(5,2) not null default 0,
  rush_surcharge_pct numeric(5,2) not null default 0,
  ai_usage_markup_pct numeric(5,2) not null default 0,
  fx_rates jsonb not null default '{}'::jsonb,  -- e.g. {"USD": 1500, "GBP": 1900} = naira per unit
  updated_at timestamptz not null default now()
);

-- ========== client types ==========
create table public.client_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  currency text not null default 'NGN',
  tax_rate numeric(5,4) not null default 0,
  tax_label text,
  show_wht boolean not null default false,
  show_po_number boolean not null default false,
  payment_terms text,
  payment_schedule jsonb not null default '[]'::jsonb, -- [{label, pct, when}]
  billing text not null default 'one_off' check (billing in ('one_off','monthly')),
  sort int not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ========== rate card ==========
create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort int not null default 0
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.service_categories(id) on delete set null,
  name text not null,
  client_description text,            -- plain-English line the client sees
  deliverables text[] not null default '{}',
  unit text not null default 'one_off' check (unit in ('one_off','monthly','hourly','per_item')),
  price numeric(14,2) not null default 0,   -- in NGN
  cost numeric(14,2) not null default 0,    -- your cost, never shown to clients
  is_from_price boolean not null default false,
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client_description text,
  billing text not null default 'one_off' check (billing in ('one_off','monthly')),
  price_override numeric(14,2),        -- null = sum of items
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.package_items (
  package_id uuid not null references public.packages(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  qty numeric(10,2) not null default 1,
  sort int not null default 0,
  primary key (package_id, service_id)
);

-- ========== reusable wording ==========
create table public.text_blocks (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('intro','included','excluded','terms','payment_note')),
  title text,
  body text not null,
  is_default boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.timeline_phases (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  duration_text text,
  description text,
  client_approves text,
  sort int not null default 0
);

-- ========== enquiries from the website ==========
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  topic text,               -- A new project / A support plan / I'm already a client
  name text not null,
  email text not null,
  phone text,
  business_name text,
  about text,
  services text[] not null default '{}',
  budget text,
  start_timing text,
  status text not null default 'new' check (status in ('new','contacted','quoted','won','lost')),
  created_at timestamptz not null default now()
);

-- ========== clients & quotes ==========
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  business_name text,
  contact_name text not null,
  email text,
  phone text,
  address text,
  client_type_id uuid references public.client_types(id),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  public_token uuid not null unique default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  client_type_id uuid references public.client_types(id),
  title text not null default 'New quote',
  summary text,
  status text not null default 'draft'
    check (status in ('draft','sent','viewed','accepted','declined','expired')),
  -- snapshot of terms at send time, so later rate-card edits never change a sent quote
  currency text not null default 'NGN',
  fx_rate numeric(14,4) not null default 1,
  tax_rate numeric(5,4) not null default 0,
  tax_label text,
  payment_schedule jsonb not null default '[]'::jsonb,
  switches jsonb not null default '{}'::jsonb,  -- {referral:true, rush:false, ...}
  discount_pct numeric(5,2) not null default 0,
  surcharge_pct numeric(5,2) not null default 0,
  po_number text,
  valid_until date,
  selected_option_id uuid,
  current_version int not null default 1,
  internal_notes text,                           -- never shown to clients
  created_by uuid references public.profiles(id),
  sent_at timestamptz,
  first_viewed_at timestamptz,
  accepted_at timestamptz,
  accepted_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quote_options (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  name text not null,
  description text,
  is_recommended boolean not null default false,
  sort int not null default 0
);

alter table public.quotes
  add constraint quotes_selected_option_fk
  foreign key (selected_option_id) references public.quote_options(id) on delete set null;

create table public.quote_lines (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  option_id uuid references public.quote_options(id) on delete cascade, -- null = in every option
  service_id uuid references public.services(id) on delete set null,
  name text not null,
  description text,
  qty numeric(10,2) not null default 1,
  unit text not null default 'one_off',
  unit_price numeric(14,2) not null default 0,  -- copied from rate card, editable per quote
  unit_cost numeric(14,2) not null default 0,   -- never shown to clients
  sort int not null default 0
);

create table public.quote_text (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  kind text not null check (kind in ('intro','included','excluded','terms','payment_note','timeline')),
  title text,
  body text not null,
  sort int not null default 0
);

create table public.quote_versions (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  version int not null,
  snapshot jsonb not null,
  change_note text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (quote_id, version)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  label text not null,
  amount numeric(14,2) not null,
  currency text not null default 'NGN',
  due_on date,
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded','cancelled')),
  provider text,           -- paystack / stripe / transfer
  provider_ref text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.activity_log (
  id bigint generated always as identity primary key,
  actor uuid references public.profiles(id),
  entity text not null,
  entity_id uuid,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- indexes for foreign keys / common lookups
create index on public.services(category_id);
create index on public.package_items(service_id);
create index on public.clients(client_type_id);
create index on public.quotes(client_id);
create index on public.quotes(lead_id);
create index on public.quotes(client_type_id);
create index on public.quotes(created_by);
create index on public.quotes(selected_option_id);
create index on public.quotes(status);
create index on public.quote_options(quote_id);
create index on public.quote_lines(quote_id);
create index on public.quote_lines(option_id);
create index on public.quote_lines(service_id);
create index on public.quote_text(quote_id);
create index on public.quote_versions(created_by);
create index on public.payments(quote_id);
create index on public.activity_log(actor);
create index on public.activity_log(entity, entity_id);

-- updated_at triggers
create trigger t_profiles_upd before update on public.profiles for each row execute function public.set_updated_at();
create trigger t_settings_upd before update on public.settings for each row execute function public.set_updated_at();
create trigger t_client_types_upd before update on public.client_types for each row execute function public.set_updated_at();
create trigger t_services_upd before update on public.services for each row execute function public.set_updated_at();
create trigger t_packages_upd before update on public.packages for each row execute function public.set_updated_at();
create trigger t_text_blocks_upd before update on public.text_blocks for each row execute function public.set_updated_at();
create trigger t_clients_upd before update on public.clients for each row execute function public.set_updated_at();
create trigger t_quotes_upd before update on public.quotes for each row execute function public.set_updated_at();;
