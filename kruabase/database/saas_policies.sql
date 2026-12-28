alter table public.stores enable row level security;
alter table public.store_members enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;

create policy "members_read_own_stores" on public.stores
  for select to authenticated
  using (
    exists (
      select 1 from public.store_members m
      where m.store_id = stores.id and m.user_id = auth.uid()
    )
  );

create policy "members_read_membership" on public.store_members
  for select to authenticated
  using (user_id = auth.uid());

-- ร้านที่หมดอายุ/ถูกระงับ จะอ่าน-เขียนเมนูและบิลผ่าน RLS ไม่ได้
create policy "active_store_menu_access" on public.menu_items
  for all to authenticated
  using (
    public.is_store_active(store_id)
    and exists (
      select 1 from public.store_members m
      where m.store_id = menu_items.store_id and m.user_id = auth.uid()
    )
  )
  with check (
    public.is_store_active(store_id)
    and exists (
      select 1 from public.store_members m
      where m.store_id = menu_items.store_id and m.user_id = auth.uid()
    )
  );