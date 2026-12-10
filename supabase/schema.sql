create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price bigint not null check (price >= 0),
  image_url text not null,
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  notes text not null default '',
  total bigint not null check (total >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  product_name text not null,
  unit_price bigint not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  subtotal bigint not null check (subtotal >= 0)
);

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
on public.products for select
to anon, authenticated
using (is_active);

drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders"
on public.orders for select
to authenticated
using (auth.uid() is not null);

drop policy if exists "Admins can read order items" on public.order_items;
create policy "Admins can read order items"
on public.order_items for select
to authenticated
using (auth.uid() is not null);

create or replace function public.create_order(
  p_customer_name text,
  p_customer_phone text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_total bigint := 0;
  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;
  v_product record;
  v_items jsonb := '[]'::jsonb;
begin
  if char_length(trim(p_customer_name)) < 3
    or char_length(trim(p_customer_name)) > 100
    or trim(p_customer_phone) !~ '^(\+62|62|0)8[1-9][0-9]{6,10}$'
    or char_length(coalesce(p_notes, '')) > 500 then
    raise exception 'Invalid customer data';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'EMPTY_CART';
  end if;

  if jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;

  if jsonb_array_length(p_items) > 50 then
    raise exception 'Too many items';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    begin
      v_product_id := (v_item ->> 'product_id')::uuid;
      v_quantity := (v_item ->> 'quantity')::integer;
    exception when others then
      raise exception 'Invalid item';
    end;

    if v_quantity is null or v_quantity <= 0 or v_quantity > 99 then
      raise exception 'Invalid quantity';
    end if;

    select id, name, price, stock
    into v_product
    from public.products
    where id = v_product_id and is_active
    for update;

    if not found then
      raise exception 'OUT_OF_STOCK:Produk tidak tersedia.';
    end if;

    if v_product.stock < v_quantity then
      raise exception 'OUT_OF_STOCK:Stok % tidak mencukupi. Tersedia %.', v_product.name, v_product.stock;
    end if;

    update public.products
    set stock = stock - v_quantity
    where id = v_product_id;

    v_total := v_total + v_product.price * v_quantity;
    v_items := v_items || jsonb_build_object(
      'product_id', v_product.id,
      'product_name', v_product.name,
      'unit_price', v_product.price,
      'quantity', v_quantity,
      'subtotal', v_product.price * v_quantity
    );
  end loop;

  insert into public.orders (
    customer_name,
    customer_phone,
    notes,
    total
  )
  values (
    trim(p_customer_name),
    trim(p_customer_phone),
    coalesce(trim(p_notes), ''),
    v_total
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id,
    product_id,
    product_name,
    unit_price,
    quantity,
    subtotal
  )
  select
    v_order_id,
    (item ->> 'product_id')::uuid,
    item ->> 'product_name',
    (item ->> 'unit_price')::bigint,
    (item ->> 'quantity')::integer,
    (item ->> 'subtotal')::bigint
  from jsonb_array_elements(v_items) as item;

  return jsonb_build_object(
    'order_id', v_order_id,
    'customer_name', trim(p_customer_name),
    'customer_phone', trim(p_customer_phone),
    'notes', coalesce(trim(p_notes), ''),
    'total', v_total,
    'items', v_items
  );
end;
$$;

revoke all on function public.create_order(text, text, text, jsonb) from public;
grant execute on function public.create_order(text, text, text, jsonb) to anon, authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'order_items'
  ) then
    alter publication supabase_realtime add table public.order_items;
  end if;
end;
$$;

insert into public.products (name, description, price, image_url, stock)
values
  ('Kopi Arabika', 'Kopi bubuk arabika dengan rasa cokelat dan karamel.', 85000, 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80', 18),
  ('Teh Hijau', 'Teh hijau pilihan dengan aroma lembut dan segar.', 52000, 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=900&q=80', 24),
  ('Keripik Singkong', 'Camilan renyah dengan bumbu pedas manis.', 28000, 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=900&q=80', 32),
  ('Granola Almond', 'Sarapan sehat dengan oat, madu, dan almond.', 68000, 'https://images.unsplash.com/photo-1517093157656-b9eccef91cb1?auto=format&fit=crop&w=900&q=80', 15),
  ('Madu Murni', 'Madu murni dari lebah lokal tanpa campuran.', 95000, 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=80', 12),
  ('Kacang Mete', 'Kacang mete panggang gurih dan renyah.', 76000, 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=900&q=80', 20),
  ('Sambal Bawang', 'Sambal bawang pedas dengan rasa autentik.', 35000, 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80', 0),
  ('Brownies Cokelat', 'Brownies lembut dengan cokelat premium.', 58000, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80', 10)
on conflict (name) do update set
  description = excluded.description,
  price = excluded.price,
  image_url = excluded.image_url,
  stock = excluded.stock,
  is_active = true;
