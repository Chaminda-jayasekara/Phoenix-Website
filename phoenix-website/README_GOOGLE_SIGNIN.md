# After Movie — Google sign-in (one like per person)

## 1. Google Cloud (one-time)
1. console.cloud.google.com → create/select a project.
2. APIs & Services → OAuth consent screen → External → fill app name + support email → **Publish app**
   (if it stays in "Testing", only listed test users can sign in!).
3. Credentials → Create credentials → OAuth client ID → Web application.
4. Authorized JavaScript origins: your live site (https://your-domain), and http://localhost:3000 for testing.
   (No redirect URIs needed.)
5. Copy the Client ID.

## 2. Environment variables (Vercel + .env.local)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=...apps.googleusercontent.com
VOTE_SESSION_SECRET=any-long-random-string   (optional; falls back to ADMIN_PASSWORD)
Redeploy after adding them.

## 3. Database
Run supabase/schema_phase14.sql in the Supabase SQL Editor.
If you tested voting before, also run the commented DELETE at the bottom to remove old anonymous test likes.

## 4. Copy files
Copy this package over phoenix-website/ (same paths). It REPLACES:
- lib/afterMovie.js
- app/api/after-movie/[slug]/like/route.js
- app/after-movie/page.js, app/after-movie/[slug]/page.js
- components/after-movie/LikeButton.jsx
- components/admin/AfterMovieVotingToggle.jsx
- app/admin/afterMovieActions.js
- app/admin/(dashboard)/after-movie/page.js
- .env.local.example
New: lib/googleAuth.js, lib/voterSession.js, components/after-movie/VoterAuthProvider.jsx,
app/api/after-movie/auth/google/route.js, app/api/after-movie/auth/signout/route.js, supabase/schema_phase14.sql
No new npm packages.

## 5. Choose the rule
Admin → After Movie → "Like limit": 1 like per person in total (default), 2/3/5, or 1 per video.
