# Phoenix — After Movie Voting (complete package)

Includes: voting pages, like API, admin section, home-page Quick Link banner, and the ON/OFF switch.

## Install
1. Supabase → SQL Editor → run `supabase/schema_after_movie_ALL.sql`
   (it is phase 12 + phase 13 combined; run it once).
2. Copy everything in this package into your `phoenix-website/` folder, keeping the same paths.
   Files that REPLACE existing ones:
   - app/page.js
   - components/SiteHeader.jsx
   - components/admin/AdminSidebar.jsx
   All other files are new.
3. Google Drive: set every video to "Anyone with the link" → Viewer.
4. Admin → After Movie: Import from registrations (category slug), add captions, tick Published,
   then switch Voting ON.
5. Share each candidate's link from the "Copy link" button: /after-movie/<slug>

## Optional environment variables
VOTE_HASH_SALT, VOTE_MAX_PER_IP_10MIN (default 40), VOTE_MAX_VOTERS_PER_IP_PER_VIDEO (default 15)
