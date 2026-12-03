-- Phoenix — Phase 14 (Google sign-in: one like per person)
-- Run in the Supabase SQL Editor. Safe to re-run.

-- How many likes ONE person (Google account) may give in total.
--   1  = one like in total (they pick a single favourite)   <- default
--   N  = up to N likes in total
--   0  = no overall cap (still only one like per video)
alter table site_settings
  add column if not exists after_movie_max_likes_per_person integer not null default 1;

-- Atomic "cast a like": checks the per-person limit and inserts in one
-- step, locked per voter, so two fast clicks can never slip past the limit.
create or replace function after_movie_cast_like(p_video uuid, p_voter text, p_ip text, p_max integer)
returns text
language plpgsql
as $$
declare
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtext(p_voter));

  if exists (select 1 from after_movie_likes where video_id = p_video and voter_id = p_voter) then
    return 'already';
  end if;

  if p_max > 0 then
    select count(*) into v_count from after_movie_likes where voter_id = p_voter;
    if v_count >= p_max then
      return 'limit';
    end if;
  end if;

  insert into after_movie_likes (video_id, voter_id, ip_hash) values (p_video, p_voter, p_ip);
  return 'ok';
end;
$$;

-- Only the server (service-role key) may call it.
revoke all on function after_movie_cast_like(uuid, text, text, integer) from public, anon, authenticated;

-- OPTIONAL: if you tested voting before this update, those test likes came
-- from anonymous cookies, not Google accounts. Remove them so the counts are clean:
-- delete from after_movie_likes where left(voter_id, 2) <> 'g_';
