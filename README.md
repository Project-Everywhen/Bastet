# Bastet — Phase 0.7

This version keeps the project in plain HTML, CSS and JavaScript modules. It loads featured movie/TV details, transparent title logos, backdrops, Continue Watching cards, and homepage shelves for trending, popular movies and series, top-rated movies, and new streaming releases from TMDB.

## Run it

1. Open this folder in VS Code.
2. Copy `config.example.js` to `config.js` if `config.js` does not already exist.
3. Open `config.js` and enter a TMDB API Read Access Token in `TMDB_ACCESS_TOKEN`. Alternatively, enter a TMDB v3 API key in `TMDB_API_KEY`.
4. Start VS Code Live Server and open the served `index.html`. Don't open the HTML using a `file://` URL because JavaScript modules need to be served over HTTP.
5. Refresh the page. The featured carousel should load the first movie's backdrop and use a transparent logo when TMDB has one. If there is no logo, the title is shown as styled text.

## Settings preferences

Settings are handled by `settings.js`, which `index.html` loads after `app.js`. Preference reads and writes are centralized in `storage.js` and use the shared `bastet.preferences.v1` storage contract. Preferences (theme color, custom accent, recent custom colors, playback switches, language/subtitles/caption style, privacy and account toggles) are local to the browser and are not synced to an account. **Show unreleased content** is enabled by default; when disabled, titles with known future theatrical/digital release dates or TV first-air dates are hidden across title lists and details. Titles without release-date metadata remain visible. The display language translates the application interface into English, Spanish, French, German, Hindi or Malayalam; media metadata continues to use the configured `TMDB_LANGUAGE`. Settings save automatically as controls change. The Custom tile opens a color dialog with a live preview, recent colors, hue/saturation/brightness sliders and a hex field. **Save theme** applies and saves the selected accent. Older stored `appearance` values are ignored. Preference changes made in another tab are applied locally through the shared storage change event.

The app stays on its dark palette. The selected theme only changes the accent used by primary actions, active navigation, progress fills, the logo mask and similar highlights. `settings.js` writes the choice to `data-theme` on `<html>` and CSS provides the matching accent tokens.

The Profile page is signed out by default. Its Sign in and Create account actions open the shared authentication dialog; the standalone dialog is also available at `authentication.html`. Both modes are UI prototypes only: no authentication service is connected, and entered credentials are neither sent nor saved.

The Library reads the watchlist and viewing history through `storage.js`. Titles can be added to or removed from the watchlist from the featured title or a title's details page. History can be displayed and cleared, but it is not populated until playback is integrated.

## Choosing the featured movies

Edit `FEATURED_MOVIES` in `config.js`. Each entry is a direct TMDB ID plus its media type. `query`/`year` are human-readable labels/fallbacks only — no search is performed. Set `RANDOMIZE_FEATURED_MOVIES` to `true` to shuffle the configured hero carousel order once on each page load; every configured banner still appears in that randomized sequence. The default `false` preserves the listed order. Existing local `config.js` files can omit this optional setting and keep their current order:

```js
export const RANDOMIZE_FEATURED_MOVIES = false;

export const FEATURED_MOVIES = [
  { id: 213375, mediaType: "tv", query: "VisionQuest", year: 2026 },
  { id: 1339713, mediaType: "movie", query: "Obsession", year: 2025 }
];
```

Featured artwork crossfades over 550ms while the old and new hero copy move subtly in opposite directions. Incoming artwork matches the current scroll-parallax scale and offset so it does not pop when the transition ends. The incoming title, metadata, description, and actions enter with a short stagger. The hero scrim stays anchored to the banner while its artwork shifts with page scroll, preserving the bottom fade. Pointer/touch drags move the copy and shift artwork only within its existing parallax overscan, preventing blank edges without zooming; carousel dots stay anchored. Reduced-motion preferences disable slide and snap animations.

The `CONTINUE_WATCHING` array is demo data. Its progress is not real playback progress yet; it will later come from Bastet's API/database.

Movie and TV poster cards open `movie.html` with the selected TMDB ID and media type. On desktop devices with a fine hover pointer, hovering over a poster card for three seconds opens a quick preview centered in front of that card, with its artwork, a compact TMDB title logo when available, metadata, synopsis, details link and watchlist action. The preview shows no title text when a logo is unavailable and is disabled on mobile and touch-first devices. The details page requests the title, title images/logos, credits, videos, recommendations, and release ratings together through the shared TMDB client. A matching title logo is shown in the hero when TMDB provides one; it is omitted when unavailable or if it fails to load. If a YouTube trailer is available, it attempts muted inline playback after you remain on the details page for three seconds, returning to the static backdrop if playback cannot start or ends. On mobile, the playing trailer is cropped into a full-bleed area that fades out above the Play action, while the title logo and metadata remain in front. While it plays, the hero title details soften and its scrim lightens so the trailer remains prominent. A speaker control appears at the hero's upper right while the trailer plays, allowing its audio to be muted or unmuted. Reduced-motion preferences and browser autoplay restrictions are respected. YouTube may still display provider branding or title overlays that its embed API does not allow the site to remove. Watchlist actions use the same `storage.js` contract as the rest of the app. Full-title playback is not available in this prototype, so the Play control is intentionally disabled; trailers can also be previewed from the page.

On the details page, one shared fixed backdrop layer sits behind the hero and detail sections, with a desktop directional fade for copy contrast and a mobile bottom fade. Its scrim smoothly increases backdrop blur as the page scrolls while foreground content remains sharp.

Cast and director links open `person.html` with TMDB biography, profile, and combined film/TV credits. The person page shows popular and recent credits as poster carousels linking back to the corresponding movie or TV details.

Production company logos on a title page open `production.html` with the company profile and its popular, top-rated, and recent movies. The catalogue count and movie rows use the shared TMDB client.

## How the image loading works

- `/{mediaType}/{id}?append_to_response=images&include_image_language=en,null` (i.e. `/movie/{id}` or `/tv/{id}`) returns title metadata together with its image arrays.
- The details-page hero uses `backdrop_path` for the background and the best English/neutral `images.logos` result for the transparent title art. If a logo is absent or fails to load, it is omitted.
- The homepage uses a full-screen native-drawn arc indicator until its initial sections, hero logo/backdrop, and interface fonts have loaded or failed. Poster images below the fold remain lazy-loaded. Search/Browse and standalone detail pages use the same content-area indicator while keeping navigation visible.
- `https://image.tmdb.org/t/p/w1280{backdrop_path}` and `.../w500{logo_path}` turn TMDB image paths into usable URLs.
- `/trending/all/week` provides combined movie + TV posters in the Trending Now shelf (filtered to entries with `media_type` of `movie`/`tv` and a `poster_path`).
- `/movie/popular`, `/tv/popular`, and `/movie/top_rated` power the Popular Movies, Popular Series, and Top Rated Movies shelves. All three use the shared TMDB language, poster cards, and unreleased-content preference.
- `/discover/movie?sort_by=primary_release_date.desc&watch_region={WATCH_REGION}&with_watch_monetization_types=flatrate` powers the New on Streaming shelf — the API behind the website's `discover_preset=new-on-streaming` view, limited to already-released titles. Change `WATCH_REGION` in `config.js` to retarget it.
- `/discover/movie` powers Browse Movies with server-side genre (`with_genres`), original-language (`with_original_language`), release-date bounds (`primary_release_date.gte` / `.lte`), minimum rating (`vote_average.gte` and `vote_count.gte`), sort (`sort_by`) and page parameters. Genre choices come from `/genre/movie/list`; language names come from `/configuration/languages`.
- `/search/multi` powers debounced movie and TV title search on `#search`; people results are excluded. Search filters and sorting are applied to the returned page because TMDB does not support all of them on this endpoint. The genre filter uses movie genre IDs and only filters movie results. Search and browse state is kept in URL parameters (`q`, `genre`, `language`, `year`, `rating`, `sort`, `page`).

## Theming

All colors live as CSS custom properties in `:root` (`styles.css`), grouped as:

- `--accent`, `--accent-ink`, `--accent-hover` — brand accent (default monochrome white): primary button, active hero dot, active navigation and progress fill.
- `--bg` + `--bg-rgb`, `--ink-rgb`, `--frost-rgb`, `--shadow-rgb` — base channels; every translucent tint, scrim, and frost derives from these via `rgba(var(--…-rgb), …)`.
- `--surface-*` — solid surfaces (raised, controls, placeholder).
- `--text-*` — text ramp from primary to separator.
- `--line-frost`, `--control-frost`, `--track-frost`, `--dot-idle`, `--tint-*`, `--scrim-*`, `--shadow-*` — translucent layers.

Theme presets live in `html[data-theme="crimson"]`, `ocean`, `violet`, `emerald`, `amber` and `rose` blocks and override only the three accent tokens, so no per-component edits are needed. The Custom theme reads `--custom-accent`, `--custom-accent-ink` and `--custom-accent-hover`; `settings.js` derives readable ink and a hover shade from the chosen color and sets those variables on `<html>`. Very dark custom colors are lifted toward white until the accent remains visible on the dark canvas. The navigation logo uses `bastet-logo.svg` as a CSS mask colored by `--accent`; the browser-tab favicon remains the authored SVG color. The `theme-color` meta tag in `index.html` cannot read page variables (keep it in sync with `--bg` manually).

## Important credential note

A token used by browser JavaScript is visible to anyone who can inspect the page or its network requests. This is acceptable for a local learning prototype, but **do not deploy this version publicly with the token in the browser**. In the Rust phase, move TMDB requests to the backend and keep the credential in a server-side environment variable; have the browser call your own `/api/...` endpoints instead.

`config.js` is listed in `.gitignore`; `config.example.js` contains only blank placeholders and can be committed. If your existing project uses Git, make sure the real token is never committed.

## How to open a pull request

1. Sync your local `main`: `git checkout main; git pull origin main`.
2. Create a feature branch: `git checkout -b feat/short-description` (this repo uses `feat/...`, `chore/...` prefixes).
3. Make your changes, keeping commits small and focused with clear messages (e.g. `Fix hero carousel dot behavior`).
4. Verify before pushing:
   - `node --check app.js` passes (and `config.js` / `config.example.js` if touched).
   - Test via Live Server over HTTP, not `file://`.
   - `git status --short` shows only intended files — never `config.js`.
5. Push and open the PR: `git push -u origin feat/short-description`, then open a PR on GitHub against `main`.
6. In the PR description, state what changed, how you tested it, and any follow-ups. Keep the PR small enough to review in one sitting.
7. After review approval, merge (or let the maintainer merge) and delete the feature branch.

## Do's and Don'ts

Do:

- Copy `config.example.js` to `config.js` for local credentials; keep real tokens only in the ignored local file.
- Run the app through Live Server (or any static HTTP server) since ES modules don't work over `file://`.
- Match the existing plain HTML/CSS/JS style — no build step, no new dependencies without discussion.
- Test the hero carousel (all dots, prev/next, autoplay), both shelves, and the `prefers-reduced-motion` path after UI changes.
- Update this README when you change endpoints, config shape, or setup steps.

Don't:

- Never commit `config.js` or any real TMDB token/key. If a secret is pushed, rotate it on TMDB immediately — removing the commit alone doesn't purge history.
- Don't add backend keys or deploy the browser-held token publicly; TMDB calls move server-side in the Rust phase.
- Don't open HTML directly via `file://` and report module/import errors — that's expected, serve over HTTP instead.
- Don't push directly to `main`; always go through a feature branch + PR.
- Don't bundle unrelated changes into one PR; split them so each can be reviewed and reverted independently.

## TMDB attribution

This product uses the TMDB API but is not endorsed or certified by TMDB. See TMDB's [API FAQ](https://developer.themoviedb.org/docs/faq) and [image basics](https://developer.themoviedb.org/docs/image-basics).
