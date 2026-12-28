-- Kuppayam database: tables, security rules and demo data.
-- Paste all of this into Supabase → SQL Editor → Run. Safe to run again.

-- 1. Tables ---------------------------------------------------------------

-- One row per sales staff member, linked to their sign-in account.
create table if not exists staff (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  district text,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists shops (
  id text primary key,                 -- short code, eg. 'FH'
  name text not null,
  owner text,
  mobile text,
  whatsapp text,
  shop_type text,
  district text,
  place text not null,                 -- town
  address text,
  pin text,
  via text,                            -- how goods go: Bus parcel, Courier, Lorry…
  parcel_office text,
  gstin text,
  last_order text,
  since text,
  credit_limit integer not null default 30000,
  pays text,                           -- UPI / Bank
  pay_within text,
  usual text,                          -- what they usually buy
  idle_days integer,
  due jsonb,                           -- { amt, text, tone, used }
  note text,
  is_new boolean not null default false,
  staff_id uuid references staff on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists designs (
  id text primary key,
  name text not null,
  img text,                            -- photo file name or URL
  price integer not null,              -- price per piece
  mrp integer,
  sizes text[] not null default '{}',
  stock_note text,
  low boolean not null default false,
  code text unique,                    -- eg. 'KP-D012'
  type text,
  cloth text,
  sold integer not null default 0,     -- pcs sold this month
  per_week integer not null default 0,
  tag text,
  making jsonb,                        -- { pcs, stage, ready }
  created_at timestamptz not null default now()
);

create table if not exists stock (
  design_id text references designs on delete cascade,
  size text,
  qty integer not null default 0,
  primary key (design_id, size)
);

create table if not exists orders (
  id text primary key,                 -- eg. 'KP-1047'
  shop_id text not null references shops on delete restrict,
  design_id text references designs on delete set null,
  item text,
  pcs integer not null,
  amount integer not null,
  via text,
  placed text,
  stage integer not null default 0,    -- 0 received … 5 delivered
  times text[] not null default '{}',
  next text[] not null default '{}',
  prog text,
  pay text,
  pay_tone text,
  due integer,
  from_link boolean not null default false,
  staff_id uuid references staff on delete set null,
  created_at timestamptz not null default now()
);

-- Sizes in one order (for orders with more than one size or design).
create table if not exists order_items (
  id bigint generated always as identity primary key,
  order_id text not null references orders on delete cascade,
  design_id text references designs on delete set null,
  size text,
  pcs integer not null,
  price integer not null
);

create table if not exists payments (
  id bigint generated always as identity primary key,
  shop_id text not null references shops on delete cascade,
  order_id text references orders on delete set null,
  amount integer not null,
  method text,                         -- UPI / Bank / Cash
  note text,
  paid_at timestamptz not null default now(),
  staff_id uuid references staff on delete set null
);

create table if not exists message_templates (
  id bigint generated always as identity primary key,
  title text not null,
  body text not null,
  staff_id uuid references staff on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists ai_ideas (
  id bigint generated always as identity primary key,
  prompt text not null,
  title text,
  details jsonb,
  staff_id uuid references staff on delete cascade,
  created_at timestamptz not null default now()
);

-- 2. Security (RLS) ------------------------------------------------------
-- Nobody can read or change anything without signing in.
-- Signed-in staff share shops, designs, stock, orders and payments.
-- Each person sees and edits only their own staff row, templates and AI ideas.

alter table staff enable row level security;
alter table shops enable row level security;
alter table designs enable row level security;
alter table stock enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;
alter table message_templates enable row level security;
alter table ai_ideas enable row level security;

do $$
declare t text;
begin
  foreach t in array array['shops','designs','stock','orders','order_items','payments'] loop
    execute format('drop policy if exists "staff can use %1$s" on %1$I', t);
    execute format('create policy "staff can use %1$s" on %1$I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

drop policy if exists "staff can see team" on staff;
create policy "staff can see team" on staff for select to authenticated using (true);
drop policy if exists "staff add own row" on staff;
create policy "staff add own row" on staff for insert to authenticated with check (id = auth.uid());
drop policy if exists "staff edit own row" on staff;
create policy "staff edit own row" on staff for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "own templates" on message_templates;
create policy "own templates" on message_templates for all to authenticated
  using (staff_id = auth.uid()) with check (staff_id = auth.uid());
drop policy if exists "own ai ideas" on ai_ideas;
create policy "own ai ideas" on ai_ideas for all to authenticated
  using (staff_id = auth.uid()) with check (staff_id = auth.uid());

-- 3. Demo data (same as the app shows today) -----------------------------

insert into shops (id, name, owner, mobile, district, place, via, last_order, since, credit_limit, pays, usual, idle_days, due) values
  ('RG', 'Royal Gents', null, null, null, 'Mukkam', 'Bus parcel', '15 Dec', '2023', 50000, 'UPI', 'formal shirts', null, '{"amt":27300,"text":"4 days overdue","tone":"r","used":"₹27.3k of ₹50k"}'::jsonb),
  ('FH', 'Fashion Hub', null, null, null, 'Kozhikode', 'Courier', '15 Dec', '2024', 40000, 'UPI', 'polo tees', null, '{"amt":18400,"text":"due today","tone":"a","used":"₹18.4k of ₹40k"}'::jsonb),
  ('TM', 'Trend Mens', null, null, null, 'Vadakara', 'Lorry', 'today', '2024', 40000, 'UPI', 'kasavu tees', null, null),
  ('SP', 'Style Point', null, null, null, 'Feroke', 'Courier', '15 Dec', '2025', 30000, 'UPI', 'printed tees', null, '{"amt":18400,"text":"due Fri, 18 Dec","tone":"n","used":"₹18.4k of ₹30k"}'::jsonb),
  ('GP', 'Gents Point', null, null, null, 'Koyilandy', 'Bus parcel', '8 Nov', '2024', 30000, 'Bank', 'polo tees', 38, null),
  ('FC', 'Fit Club', null, null, null, 'Ramanattukara', 'Courier', '1 Nov', '2025', 30000, 'UPI', 'crew tees', 45, null),
  ('SZ', 'Style Zone', null, null, null, 'Balussery', 'Bus parcel', '25 Oct', '2024', 30000, 'UPI', 'formal shirts', 52, null)
on conflict (id) do nothing;

insert into designs (id, name, img, price, sizes, stock_note, low, code, type, cloth, sold, per_week, tag, making) values
  ('navy', 'Navy polo', 'navy', 320, array['S','M','L','XL','XXL']::text[], 'Stock ok · XL 24 left', true, 'KP-D012', 'Polo tees', 'Cotton pique', 320, 140, 'Best seller', '{"pcs":100,"stage":0,"ready":"19 Dec"}'::jsonb),
  ('kasavu', 'Kasavu border tee', 'white', 260, array['S','M','L','XL']::text[], 'Stock ok', false, 'KP-D007', 'Kasavu tees', 'Cotton slub', 280, 120, 'Kerala special', null),
  ('olive', 'Olive crew tee', 'olive', 240, array['S','M','L','XL']::text[], 'Stock ok · L 18 left', true, 'KP-D009', 'Crew tees', 'Cotton jersey', 190, 80, null, '{"pcs":80,"stage":1,"ready":"18 Dec"}'::jsonb),
  ('printed', 'Printed tee', 'printed', 230, array['S','M','L','XL']::text[], 'Stock ok', false, 'KP-D021', 'Printed tees', 'Cotton jersey', 150, 60, 'New', null),
  ('formal', 'Formal shirt · Sky', 'formal', 280, array['M','L','XL']::text[], 'Stock ok', false, 'KP-D015', 'Formal shirts', 'Cotton poplin', 120, 50, null, null),
  ('denim', 'Denim shirt', 'denim', 480, array['M','L','XL','XXL']::text[], 'Made to order · 5 days', true, 'KP-D023', 'Denim shirts', 'Light denim', 80, 30, 'New', null)
on conflict (id) do nothing;

insert into stock (design_id, size, qty) values
  ('navy', 'S', 40),
  ('navy', 'M', 62),
  ('navy', 'L', 50),
  ('navy', 'XL', 24),
  ('navy', 'XXL', 30),
  ('kasavu', 'S', 55),
  ('kasavu', 'M', 80),
  ('kasavu', 'L', 70),
  ('kasavu', 'XL', 45),
  ('olive', 'S', 35),
  ('olive', 'M', 42),
  ('olive', 'L', 18),
  ('olive', 'XL', 30),
  ('printed', 'S', 48),
  ('printed', 'M', 60),
  ('printed', 'L', 52),
  ('printed', 'XL', 40),
  ('formal', 'M', 30),
  ('formal', 'L', 36),
  ('formal', 'XL', 32),
  ('denim', 'M', 34),
  ('denim', 'L', 40),
  ('denim', 'XL', 36),
  ('denim', 'XXL', 30)
on conflict (design_id, size) do nothing;

insert into orders (id, shop_id, design_id, item, pcs, amount, via, placed, stage, times, next, prog, pay, pay_tone, due, from_link) values
  ('KP-1047', 'TM', 'kasavu', 'Kasavu tees', 100, 26000, 'Lorry', 'Today · Shop link', 0, array['16 Dec, 9:20 AM']::text[], array['','From stock','From stock','Ready by 6:00 PM','Lorry · today 7:00 PM','Expected tomorrow']::text[], 'New · from stock, ready 6 PM', 'UPI link sent · not paid yet', null, null, true),
  ('KP-1045', 'FH', 'navy', 'Polo tees', 120, 38400, 'DTDC courier', 'Yesterday, 4:15 PM', 4, array['15 Dec, 4:15 PM','From stock','From stock','15 Dec, 6:00 PM','16 Dec, 9:00 AM · DTDC · tracking 74120391']::text[], array['','','','','','Expected 17 Dec']::text[], 'On the way · DTDC', 'Credit · due 29 Dec', null, null, false),
  ('KP-1044', 'RG', 'formal', 'Formal shirts', 60, 16800, 'Bus parcel', 'Yesterday, 11:02 AM', 3, array['15 Dec, 11:02 AM','15 Dec, 3:30 PM','16 Dec, 10:00 AM']::text[], array['','','','Now · ready by 4:00 PM','Bus parcel · today 4:30 PM','Expected tomorrow']::text[], 'Packing · ready 4 PM', 'Paid · UPI · 15 Dec', null, null, false),
  ('KP-1042', 'TM', 'navy', 'Navy polo', 100, 32000, 'Lorry', 'Sat, 12 Dec', 3, array['12 Dec, 5:40 PM','14 Dec, 11:00 AM','15 Dec, 4:00 PM']::text[], array['','','','Now · ready tomorrow','Lorry · 17 Dec','Expected 18 Dec']::text[], 'Packing · ready tomorrow', 'Credit · 14 days after delivery', null, null, false),
  ('KP-1041', 'SP', 'olive', 'Olive crew tees', 60, 14400, 'DTDC courier', 'Fri, 11 Dec', 4, array['11 Dec, 12:30 PM','12 Dec, 10:00 AM','14 Dec, 3:00 PM','15 Dec, 5:00 PM','16 Dec, 10:30 AM · DTDC · tracking 74120402']::text[], array['','','','','','Expected tomorrow']::text[], 'Sent today · DTDC', 'Paid · UPI · 11 Dec', null, null, false),
  ('KP-1046', 'SP', 'printed', 'Printed tees', 80, 18400, 'Bus parcel', 'Yesterday · Shop link', 5, array['15 Dec, 10:10 AM','From stock','From stock','15 Dec, 1:00 PM','15 Dec, 4:30 PM · Bus parcel','16 Dec, 9:40 AM · received by shop']::text[], array[]::text[], 'Delivered today · Due Fri', '₹18,400 due Fri, 18 Dec', null, 18400, true),
  ('KP-1043', 'FH', 'denim', 'Denim shirts', 80, 38400, 'DTDC courier', 'Thu, 26 Nov', 5, array['26 Nov, 10:20 AM','27 Nov','28 Nov','29 Nov, 5:00 PM','30 Nov · DTDC · tracking 74120338','2 Dec, 12:40 PM · received by shop']::text[], array[]::text[], 'Delivered 2 Dec · ₹18,400 due', '₹20,000 paid · ₹18,400 due today', 'r', 18400, false),
  ('KP-1040', 'RG', 'formal', 'Formal shirts', 120, 33600, 'Bus parcel', 'Tue, 24 Nov', 5, array['24 Nov, 2:15 PM','25 Nov','26 Nov','27 Nov, 4:00 PM','27 Nov, 4:30 PM · Bus parcel','28 Nov, 11:00 AM · received by shop']::text[], array[]::text[], 'Delivered 28 Nov · Overdue', '₹6,300 paid · ₹27,300 overdue', 'r', 27300, false),
  ('KP-1036', 'TM', 'printed', 'Printed tees', 80, 18400, 'Lorry', 'Wed, 18 Nov', 5, array['18 Nov, 9:45 AM','From stock','From stock','19 Nov, 11:00 AM','19 Nov, 6:00 PM · Lorry','20 Nov, 10:30 AM · received by shop']::text[], array[]::text[], 'Delivered 20 Nov · Paid', 'Paid · UPI · 24 Nov', 'g', null, false),
  ('KP-1031', 'FH', 'navy', 'Polo tees', 100, 32000, 'DTDC courier', 'Sun, 8 Nov', 5, array['8 Nov, 6:10 PM','9 Nov','10 Nov','10 Nov, 5:00 PM','10 Nov · DTDC · tracking 74118870','11 Nov, 1:20 PM · received by shop']::text[], array[]::text[], 'Delivered 11 Nov · Paid', 'Paid · UPI · 20 Nov', 'g', null, false)
on conflict (id) do nothing;

select 'Kuppayam database ready' as done;
