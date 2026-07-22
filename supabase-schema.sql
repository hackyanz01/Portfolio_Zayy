create table if not exists public.chat_messages (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  user_id text not null,
  role text not null,
  content text not null
);

alter table public.chat_messages enable row level security;

drop policy if exists "Allow insert for all users" on public.chat_messages;
drop policy if exists "Allow select for all users" on public.chat_messages;

create policy "Allow insert for all users"
  on public.chat_messages
  for insert
  to public
  with check (true);

create policy "Allow select for all users"
  on public.chat_messages
  for select
  to public
  using (true);
