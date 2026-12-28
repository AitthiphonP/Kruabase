insert into public.menu_items (name, category, price, stock_qty, is_available)
values
  ('กะเพราหมูสับไข่ดาว', 'main', 65, 30, true),
  ('ข้าวผัดกุ้ง', 'main', 75, 20, true),
  ('ชาไทยเย็น', 'drink', 45, 50, true),
  ('อเมริกาโน่เย็น', 'drink', 55, 40, true)
on conflict do nothing;