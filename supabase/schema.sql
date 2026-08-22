-- Lior Joyería — esquema de base de datos
-- Cómo usarlo: en tu proyecto de Supabase, ve a "SQL Editor" -> "New query",
-- pega este archivo completo y ejecútalo (Run). Luego haz lo mismo con seed.sql
-- para cargar el catálogo de 113 productos.

create extension if not exists pgcrypto;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  price numeric(10, 2) not null check (price >= 0),
  category text not null references categories (slug) on update cascade,
  variant text,
  size_note text,
  type text,
  on_sale boolean not null default false,
  active boolean not null default true,
  in_stock boolean not null default true,
  stock_quantity int,
  sizes jsonb not null default '[]',
  colors jsonb not null default '[]',
  images text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on products (category);
create index if not exists products_active_idx on products (active);

create table if not exists faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order int not null default 0
);

create table if not exists site_settings (
  id int primary key default 1,
  brand_name text not null default 'Lior',
  tagline text not null default '',
  about text not null default '',
  whatsapp text not null default '',
  whatsapp_display text not null default '',
  instagram text not null default '',
  instagram_handle text not null default '',
  badges text[] not null default '{}',
  mp_surcharge_percent numeric(5, 2) not null default 5.00,
  hero_image text,
  logo_url text,
  warehouse_address text not null default '',
  constraint single_row check (id = 1)
);

-- Zonas de reparto: cada una tiene un costo de envío fijo. El admin las
-- edita libremente desde /admin/envios según qué tan lejos estén del
-- almacén (Alberto del Campo 452, San Isidro).
create table if not exists shipping_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  price numeric(10, 2) not null default 0 check (price >= 0),
  sort_order int not null default 0,
  active boolean not null default true
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  mp_preference_id text,
  mp_payment_id text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  customer_name text not null default '',
  customer_phone text not null default '',
  delivery_address text not null default '',
  delivery_zone text not null default '',
  items jsonb not null,
  subtotal numeric(10, 2) not null,
  shipping numeric(10, 2) not null default 0,
  surcharge numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  created_at timestamptz not null default now()
);

-- Mantiene updated_at al día en products
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists products_set_updated_at on products;
create trigger products_set_updated_at
  before update on products
  for each row execute function set_updated_at();

-- Row Level Security: lectura pública, escritura solo para usuarios autenticados (el admin)
alter table categories enable row level security;
alter table products enable row level security;
alter table faqs enable row level security;
alter table site_settings enable row level security;
alter table shipping_zones enable row level security;
alter table orders enable row level security;

drop policy if exists "public read categories" on categories;
create policy "public read categories" on categories for select using (true);
drop policy if exists "admin write categories" on categories;
create policy "admin write categories" on categories for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "public read products" on products;
create policy "public read products" on products for select using (true);
drop policy if exists "admin write products" on products;
create policy "admin write products" on products for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "public read faqs" on faqs;
create policy "public read faqs" on faqs for select using (true);
drop policy if exists "admin write faqs" on faqs;
create policy "admin write faqs" on faqs for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "public read site_settings" on site_settings;
create policy "public read site_settings" on site_settings for select using (true);
drop policy if exists "admin write site_settings" on site_settings;
create policy "admin write site_settings" on site_settings for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "public read shipping_zones" on shipping_zones;
create policy "public read shipping_zones" on shipping_zones for select using (true);
drop policy if exists "admin write shipping_zones" on shipping_zones;
create policy "admin write shipping_zones" on shipping_zones for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Los pedidos solo los puede leer el admin autenticado; se insertan/actualizan
-- desde el servidor (API routes) con la service role key, que se salta RLS.
drop policy if exists "admin read orders" on orders;
create policy "admin read orders" on orders for select
  using (auth.role() = 'authenticated');

insert into site_settings (id, warehouse_address) values (1, 'Alberto del Campo 452, San Isidro, Lima')
  on conflict (id) do nothing;

insert into shipping_zones (name, price, sort_order) values
  ('Recojo en el almacén (San Isidro)', 0, 0),
  ('San Isidro, Miraflores, San Borja, Surquillo, Lince, Jesús María, Magdalena, Pueblo Libre', 8, 1),
  ('Surco, La Molina, San Miguel, Barranco, Chorrillos', 12, 2),
  ('Cercado de Lima, Breña, La Victoria, Rímac, San Luis, El Agustino', 15, 3),
  ('Callao, Lima Norte, Lima Sur, Lima Este (zonas más alejadas)', 20, 4)
on conflict (name) do nothing;

-- Bucket de Storage para las fotos de producto (créalo también desde
-- Storage -> New bucket -> nombre "products" -> Public bucket = ON,
-- o descomenta las líneas siguientes si tu plan permite crearlo por SQL).
-- insert into storage.buckets (id, name, public) values ('products', 'products', true)
--   on conflict (id) do nothing;

-- Permisos del bucket "products": cualquiera puede ver las fotos, pero
-- solo el admin autenticado puede subir, reemplazar o borrar.
drop policy if exists "public read product photos" on storage.objects;
create policy "public read product photos" on storage.objects for select
  using (bucket_id = 'products');

drop policy if exists "admin upload product photos" on storage.objects;
create policy "admin upload product photos" on storage.objects for insert
  with check (bucket_id = 'products' and auth.role() = 'authenticated');

drop policy if exists "admin update product photos" on storage.objects;
create policy "admin update product photos" on storage.objects for update
  using (bucket_id = 'products' and auth.role() = 'authenticated');

drop policy if exists "admin delete product photos" on storage.objects;
create policy "admin delete product photos" on storage.objects for delete
  using (bucket_id = 'products' and auth.role() = 'authenticated');
