-- Phoenix — Phase 13 (On/Off switch for After Movie voting)
-- Run in the Supabase SQL Editor. Safe to re-run.
alter table site_settings add column if not exists after_movie_voting_open boolean not null default true;
