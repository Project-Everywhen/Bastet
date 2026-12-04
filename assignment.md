BASTET / PROJECT EVERYWHEN - FRONTEND MILESTONE
Owner: Arjun | Feature developer: Movie Details and Authentication
Due: Wednesday, 2 December 2026

OBJECTIVE
Build the Movie Details experience using real TMDB metadata, and finish the
existing login/register frontend so both features fit naturally into Bastet.

TASKS
- Create a Movie Details page that can load a title from its TMDB ID and media
  type (for example, movie.html?id=27205&type=movie).
- Display backdrop/poster, title, synopsis, genres, release year, runtime and
  TMDB rating.
- Show cast and director information, plus a trailer link when one is available.
- Add a working Watchlist action by coordinating with Nevin and using the shared
  storage interface. Do not invent a separate storage format.
- Finish the existing login/register flow: validate fields, confirm navigation,
  and remove or properly handle the dead Forgot Password destination.
- Test missing artwork, missing metadata, loading and API-error states.

DELIVERABLES
- movie.html
- movie-details.css
- movie-details.js
- login.html / signup.html / validation.js (finalized existing files)

Keep the movie-details module isolated. For the existing auth pages, identify
any required shared-file edits before changing them.

COMPLETION CRITERIA
- A title opens from its ID and media type and renders real TMDB data.
- The page remains usable when some optional TMDB fields are absent.
- The Watchlist action updates the shared Bastet watchlist.
- Login/register validation and navigation work; no dead links remain.
- Typography, icons, spacing and visual treatment follow the existing Bastet design.

SCOPE AND BOUNDARIES
- Do not redesign Home, Discover, Search or the global navigation.
- Do not make broad edits to app.js, index.html or global CSS without
  coordinating first.
- Reuse the existing TMDB configuration and agreed fonts/icon pack. Do not add
  a new framework or dependency.
- Frontend authentication is a prototype only. Do not store raw passwords or
  present it as secure backend authentication.

CHECKPOINT
Share an early working Details page with one real movie loaded before polishing
the remaining layout. This catches API and integration issues early.

HANDOFF
Submit the complete source files, any setup notes, and a short list of steps
used to test the feature. Keep secrets/API tokens out of submitted files.
Coordinate shared-file changes before making them.
