create extension if not exists "pgcrypto";

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'main',
  price numeric(10,2) not null check (price >= 0),
  stock_qty numeric(10,2) not null default 0 check (stock_qty >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  bill_no text not null unique,
  table_no text not null default 'TAKEAWAY',
  status text not null default 'OPEN' check (status in ('OPEN', 'PAID', 'CANCELLED')),
  subtotal numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  payment_method text check (payment_method in ('CASH', 'TRANSFER', 'CARD')),
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_id uuid not null references public.menu_items(id),
  qty integer not null check (qty > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  line_total numeric(10,2) not null check (line_total >= 0)
);

-- ฟังก์ชันปิดบิลและตัดสต็อกเมนูแบบอะตอมมิก (ลดโอกาสสต็อกเพี้ยน)
create or replace function public.checkout_order(
  p_order_id uuid,
  p_payment_method text default 'CASH'
) returns void
language plpgsql
as $$
declare
  item record;
begin
  for item in
    select menu_id, qty from public.order_items where order_id = p_order_id
  loop
    update public.menu_items
    set stock_qty = greatest(0, stock_qty - item.qty)
    where id = item.menu_id;
  end loop;

  update public.orders
  set status = 'PAID',
      payment_method = p_payment_method,
      paid_at = now()
  where id = p_order_id;
end;
$$;