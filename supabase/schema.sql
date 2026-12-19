-- Jalankan di Supabase > SQL Editor
create table if not exists public.liked_tracks (
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null,
  title text not null,
  artist text not null,
  artwork text,
  duration integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, track_id)
);

alter table public.liked_tracks enable row level security;

create policy "read own likes" on public.liked_tracks
  for select using (auth.uid() = user_id);
create policy "insert own likes" on public.liked_tracks
  for insert with check (auth.uid() = user_id);
create policy "delete own likes" on public.liked_tracks
  for delete using (auth.uid() = user_id);
