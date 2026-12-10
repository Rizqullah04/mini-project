-- =====================================================================
-- supabase/schema.sql
-- Skema toko sederhana: products, orders, order_items
-- Aman dijalankan ulang (idempotent) di Supabase SQL Editor.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. TABEL
-- ---------------------------------------------------------------------

create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  price       integer not null check (price >= 0),
  image_url   text,
  stock       integer not null default 0 check (stock >= 0),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  customer_name  text not null,
  customer_phone text not null,
  notes          text,
  total          bigint not null default 0 check (total >= 0),
  status         text not null default 'pending'
                 check (status in ('pending', 'processing', 'completed', 'cancelled')),
  created_at     timestamptz not null default now()
);

create table if not exists public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders(id) on delete cascade,
  product_id   uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price   integer not null check (unit_price >= 0),
  quantity     integer not null check (quantity > 0),
  subtotal     bigint not null check (subtotal >= 0)
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists orders_created_at_idx    on public.orders(created_at desc);
create index if not exists products_active_idx      on public.products(is_active);

-- ---------------------------------------------------------------------
-- 2. FUNCTION create_order
--    Contoh p_items: [{"product_id": "uuid...", "quantity": 2}, ...]
--    Total dihitung dari harga di database, bukan dari client.
--    Seluruh isi function berjalan dalam satu transaksi.
-- ---------------------------------------------------------------------

create or replace function public.create_order(
  p_customer_name  text,
  p_customer_phone text,
  p_items          jsonb,
  p_notes          text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_total    bigint := 0;
  r          record;
  v_product  public.products%rowtype;
begin
  if coalesce(trim(p_customer_name), '') = '' then
    raise exception 'Nama pelanggan wajib diisi';
  end if;
  if coalesce(trim(p_customer_phone), '') = '' then
    raise exception 'Nomor HP pelanggan wajib diisi';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Daftar item tidak boleh kosong';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where (e->>'product_id') is null
       or (e->>'quantity') is null
       or (e->>'quantity')::int <= 0
  ) then
    raise exception 'Setiap item wajib punya product_id dan quantity > 0';
  end if;

  for r in
    select (e->>'product_id')::uuid as product_id,
           sum((e->>'quantity')::int)::int as qty
    from jsonb_array_elements(p_items) e
    group by 1
  loop
    select * into v_product
    from public.products
    where id = r.product_id
    for update;

    if not found or not v_product.is_active then
      raise exception 'Produk % tidak ditemukan atau tidak aktif', r.product_id;
    end if;
    if v_product.stock < r.qty then
      raise exception 'Stok "%" tidak cukup (sisa %)', v_product.name, v_product.stock;
    end if;

    v_total := v_total + (v_product.price::bigint * r.qty);
  end loop;

  insert into public.orders (customer_name, customer_phone, notes, total)
  values (trim(p_customer_name), trim(p_customer_phone), nullif(trim(p_notes), ''), v_total)
  returning id into v_order_id;

  for r in
    select (e->>'product_id')::uuid as product_id,
           sum((e->>'quantity')::int)::int as qty
    from jsonb_array_elements(p_items) e
    group by 1
  loop
    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity, subtotal)
    select v_order_id, p.id, p.name, p.price, r.qty, p.price::bigint * r.qty
    from public.products p
    where p.id = r.product_id;

    update public.products
    set stock = stock - r.qty
    where id = r.product_id;
  end loop;

  return v_order_id;
end;
$$;

revoke all on function public.create_order(text, text, jsonb, text) from public;
grant execute on function public.create_order(text, text, jsonb, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------

alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Publik baca produk aktif" on public.products;
create policy "Publik baca produk aktif"
  on public.products for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Admin kelola produk" on public.products;
create policy "Admin kelola produk"
  on public.products for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin baca orders" on public.orders;
create policy "Admin baca orders"
  on public.orders for select
  to authenticated
  using (true);

drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders"
  on public.orders for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin baca order_items" on public.order_items;
create policy "Admin baca order_items"
  on public.order_items for select
  to authenticated
  using (true);

-- ---------------------------------------------------------------------
-- 4. REALTIME
-- ---------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'order_items'
  ) then
    alter publication supabase_realtime add table public.order_items;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 5. SEED 8 PRODUK CONTOH (hanya jika tabel masih kosong)
-- ---------------------------------------------------------------------

insert into public.products (name, description, price, image_url, stock, is_active)
select * from (values
  ('Kopi Susu Gula Aren', 'Espresso, susu segar, dan gula aren asli.',            18000, 'https://placehold.co/600x400?text=Kopi+Susu', 50, true),
  ('Americano',           'Espresso dengan air panas, rasa bold dan bersih.',     15000, 'https://placehold.co/600x400?text=Americano', 40, true),
  ('Matcha Latte',        'Matcha Jepang dengan susu segar.',                     22000, 'https://placehold.co/600x400?text=Matcha',    30, true),
  ('Coklat Dingin',       'Coklat premium dengan es dan susu.',                   20000, 'https://placehold.co/600x400?text=Coklat',    35, true),
  ('Teh Lemon',           'Teh melati segar dengan perasan lemon.',               12000, 'https://placehold.co/600x400?text=Teh+Lemon', 60, true),
  ('Roti Bakar Keju',     'Roti bakar dengan mentega dan keju parut.',            17000, 'https://placehold.co/600x400?text=Roti+Bakar',25, true),
  ('Kentang Goreng',      'Kentang goreng renyah dengan saus sambal & tomat.',    15000, 'https://placehold.co/600x400?text=Kentang',   40, true),
  ('Nasi Goreng Spesial', 'Nasi goreng dengan telur, ayam suwir, dan kerupuk.',   25000, 'https://placehold.co/600x400?text=Nasi+Goreng',20, true)
) as seed(name, description, price, image_url, stock, is_active)
where not exists (select 1 from public.products);
