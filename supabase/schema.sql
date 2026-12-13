-- Swipe to Read: run this in the Supabase SQL editor, then turn on
-- Authentication > Providers > Anonymous sign-ins.
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default 'Reader',
  role text not null default 'reader' check (role in ('reader','guide')),
  week text,
  points int not null default 0
);
create table if not exists saves (
  user_id uuid references auth.users on delete cascade,
  book_id int not null,
  created_at timestamptz default now(),
  primary key (user_id, book_id)
);
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  book_id int not null,
  user_id uuid references auth.users on delete cascade,
  name text not null,
  role text not null default 'reader',
  kind text not null check (kind in ('learned','opinion','question','answer')),
  body text not null check (char_length(body) <= 500),
  pinned boolean not null default false,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table saves enable row level security;
alter table posts enable row level security;

create policy "read profiles" on profiles for select using (true);
create policy "own profile" on profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "read saves" on saves for select using (true);
create policy "own saves" on saves for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "read posts" on posts for select using (true);
create policy "write own posts" on posts for insert with check (auth.uid() = user_id);
-- only guides can pin
create policy "guides pin" on posts for update using (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'guide')
);
