-- Phoenix — Phase 12 schema (Most Popular After Movie voting)
-- Run this in the Supabase SQL Editor. Safe to re-run (idempotent).

create table if not exists after_movie_videos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 2 and 200),
  caption text,
  drive_file_id text not null,
  candidate_name text,
  contestant_id uuid references contestants(id) on delete set null,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists after_movie_likes (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references after_movie_videos(id) on delete cascade,
  voter_id text not null,
  ip_hash text,
  created_at timestamptz not null default now(),
  unique (video_id, voter_id)
);

create index if not exists after_movie_likes_video_idx on after_movie_likes(video_id);
create index if not exists after_movie_likes_ip_idx on after_movie_likes(ip_hash, created_at);

-- RLS on with NO policies: the browser (anon key) can't read or write
-- these tables at all. Everything goes through server code using the
-- service-role key, so likes can't be forged from the browser console.
alter table after_movie_videos enable row level security;
alter table after_movie_likes enable row level security;

-- Videos with their live like count (used by admin + public pages).
create or replace view after_movie_with_counts as
  select v.*,
         (select count(*) from after_movie_likes l where l.video_id = v.id)::int as like_count
  from after_movie_videos v;

-- Views bypass RLS, so make sure the public API roles can't read it.
revoke all on after_movie_with_counts from anon, authenticated;
-- Phoenix — Phase 13 (On/Off switch for After Movie voting)
-- Run in the Supabase SQL Editor. Safe to re-run.
alter table site_settings add column if not exists after_movie_voting_open boolean not null default true;
