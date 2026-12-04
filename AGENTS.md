# Bastet — Agent Instructions

This file defines the mandatory working rules for AI coding agents and human contributors working in this repository.

## 1. Read before making changes

Before planning or editing code, read these files in order:

1. `README.md` — current project setup, architecture, configuration and workflow.
2. `DESIGN_SYSTEM.md` — Bastet's visual identity, component conventions and UI/UX requirements.
3. `styles.css` — global theme tokens, typography, navigation, layout, media cards and motion tokens.
4. `discover.css` and `settings.css` — existing feature-level styling patterns when relevant to the task.
5. The HTML and JavaScript files directly related to the assigned feature.

`DESIGN_SYSTEM.md` is the visual source of truth. Do not invent a new design language for an individual feature.

If `DESIGN_SYSTEM.md` is missing, do not silently invent its contents or claim to have read it. Use the existing CSS and markup listed above as the temporary source of truth, preserve their conventions, and mention in your final report that `DESIGN_SYSTEM.md` is missing.

## 2. Project identity and architecture

Bastet is one coherent cinematic OTT discovery application. New work must integrate with the existing product rather than becoming a visually or technically independent website.

- Preserve the existing vanilla HTML, CSS and JavaScript ES-module architecture unless the task explicitly authorizes an architectural migration.
- Do not migrate the project to React, introduce a framework, add a build system, or replace the current application structure without explicit approval.
- Reuse existing navigation, page structure, movie-card patterns, TMDB utilities, configuration and shared interfaces where applicable.
- Do not duplicate functionality that already exists. Inspect the relevant implementation first.
- Keep changes focused on the assigned feature. Do not refactor unrelated files as part of a feature task.

## 3. Mandatory design-system rules

Follow `DESIGN_SYSTEM.md` and the existing repository implementation.

### Visual identity

- Keep the experience dark, cinematic, minimal and content-focused.
- Movie and TV artwork is the primary visual focus; interface decoration must not compete with it.
- Avoid oversized introductory banners, unnecessary hero sections, excessive text, visual clutter and large empty areas that push the actual content down the page.
- Preserve Bastet's established hierarchy, spacing, alignment and navigation patterns.

### Colors

- Reuse the CSS custom properties defined in `styles.css`.
- The established base includes `--bg`, `--surface-raised`, `--surface-control`, `--surface-control-hover`, `--surface-placeholder`, `--accent`, `--accent-ink`, and the existing text, border, scrim, tint and semantic-state variables.
- Do not introduce a new palette or hardcode arbitrary colors when an existing theme token applies.
- Do not change global theme tokens to make one feature work. Request approval for a genuine design-system change.
- Do not interpret Discover's variable names such as `--discover-lilac` or `--discover-coral` as permission to introduce a colorful palette; inspect their existing definitions.

### Typography

- Use the existing Google Sans Flex font stack for application UI, cards, forms, labels, navigation and ordinary headings.
- Preserve the existing editorial serif display treatment only where appropriate to the cinematic hero/title treatment.
- Do not add font families or load additional fonts without approval.
- Maintain a clear, restrained type scale and avoid arbitrary font-weight changes.

### Icons

- Use Google Material Symbols Rounded, following the existing icon font and conventions.
- Choose an icon whose meaning matches the action; maintain consistent size, alignment and filled/outlined states.
- Do not use emoji, random Unicode characters, text symbols or an additional icon library as interface icons.
- Do not draw a custom icon when an appropriate Material Symbol already exists.

### Surfaces and shapes

- Reuse the established dark raised/control surfaces, subtle translucent borders and restrained acrylic effects.
- Use rounded pills for pill actions, circular controls for icon buttons, and the existing component-specific corner radii for cards and panels.
- Use blur and glass/acrylic effects selectively. Not every card, panel or button should look like a floating glass surface.
- Avoid arbitrary gradients, heavy shadows and excessive borders.

### Media and cards

- Preserve artwork proportions. Never stretch posters, backdrops or logos.
- Use `object-fit: cover` for poster/backdrop imagery where appropriate and `contain` for logos.
- Follow the existing poster ratio (2:3) and landscape media ratio (16:9) where applicable.
- Keep movie cards consistent across Home, Search, Discover, Library, Details and recommendation surfaces.
- Prioritize artwork, title and only the most useful supporting metadata. Do not overcrowd cards.
- Provide graceful missing-image and loading fallbacks.

### Motion

- Reuse the Material 3-inspired motion tokens in `styles.css`.
- Use restrained transitions: standard easing for in-place state changes, deceleration for entering content and acceleration for exiting content.
- Motion must communicate state or hierarchy, not serve as decoration.
- Avoid gratuitous bouncing, spinning, excessive scaling or distracting animation.
- Respect `prefers-reduced-motion` for animations, transitions and smooth scrolling.

### Responsive behaviour

- Every feature must work on desktop, tablet and mobile.
- Follow the existing breakpoints and responsive patterns in the CSS rather than inventing unrelated breakpoint systems.
- Use CSS Grid/Flexbox and fluid sizing; avoid rigid widths that cause overflow.
- Maintain readable text and touch-friendly controls.
- Respect mobile safe areas and the existing floating bottom navigation behaviour.
- Do not hide essential functionality on mobile merely to simplify the layout.
- Check for horizontal overflow, clipped controls, overlapping navigation and unusable filters at narrow widths.

## 4. Development rules

### Before implementation

1. Inspect the current files and understand the existing feature flow.
2. Identify the smallest set of files required for the task.
3. State the intended changes and any shared-file impact before making broad changes.
4. Check whether an existing utility, component, CSS token or storage/API interface can be reused.
5. Follow the contributor's assigned file ownership and task boundaries.

### HTML

- Use semantic HTML5 elements and meaningful, consistent class names.
- Use descriptive labels and accessible names for controls.
- Do not add unnecessary wrapper elements or duplicate page scaffolding.
- Preserve existing IDs and selectors used by the application unless there is a deliberate, coordinated migration.
- Ensure links point to real destinations and buttons have the correct button type.

### CSS

- Use existing global variables and component patterns.
- Scope feature styles under a unique root class or feature namespace.
- Avoid broad selectors such as `button`, `h1`, `section`, `input` or `*` inside feature stylesheets unless deliberately scoped and necessary.
- Do not redefine the global font, theme, navigation or shared component styles inside a feature stylesheet.
- Avoid `!important`; use it only to resolve a demonstrated specificity conflict and explain why it is needed.
- Avoid duplicate rules, conflicting media queries and unexplained magic numbers.
- Keep responsive rules near the feature styles they modify.

### JavaScript

- Keep feature logic modular and separate from unrelated application logic.
- Use the existing ES-module conventions and reuse shared utilities.
- Use `const` by default and `let` only when reassignment is needed.
- Use `async`/`await` for asynchronous work and handle errors explicitly.
- Avoid unnecessary global variables, duplicated event listeners and repeated API requests.
- Validate external/API data before rendering it.
- Use safe DOM APIs and `textContent` for untrusted text; do not inject untrusted API/user content through `innerHTML`.
- Handle loading, empty, success and error states honestly.
- Every visible interactive control must perform its stated action. Do not leave dead buttons, placeholder links or fake success messages.
- Do not store passwords, access tokens or other secrets in browser storage.

### TMDB and configuration

- Reuse the existing TMDB request utilities and configuration where applicable.
- Do not create a second API client or duplicate configuration without a clear reason.
- Do not commit `config.js`, real TMDB tokens, API keys or other credentials.
- Treat browser-exposed TMDB credentials as local-prototype-only. Do not make claims that they are secure for public deployment.
- Preserve the repository's existing `.gitignore` rules and README setup instructions.

### Shared storage and interfaces

- Reuse the shared storage/API interfaces defined by the project owner.
- Do not invent a second storage-key naming scheme or incompatible movie object shape.
- Identify a movie by both its TMDB ID and media type (`movie` or `tv`) where identity matters.
- Keep persistence operations centralized; do not scatter duplicated `localStorage` parsing/writing across components.
- Do not change a shared contract without coordinating with the other feature owners.

## 5. File ownership and integration boundaries

- Modify only the files required by the assigned task.
- Treat core files such as `index.html`, `app.js`, `styles.css` and shared configuration/utilities as protected integration surfaces.
- Do not edit protected/shared files merely for convenience. If a feature genuinely requires a shared-file change, explain the exact change and coordinate approval first.
- Keep standalone features isolated in their own HTML/CSS/JS files where the assigned architecture calls for it.
- Do not overwrite another contributor's work or change files outside your assignment.
- Do not introduce dependencies, frameworks, global CSS resets or build tools without explicit approval.
- Do not merge, copy or replace a feature solely because it looks complete. It must pass visual, functional and code review.

## 6. Quality and acceptance checks

Before reporting a task as complete:

- Confirm every requested interaction works.
- Test valid, invalid, empty and error cases where relevant.
- Check loading, empty and failure states.
- Verify that existing routes/navigation still work.
- Check desktop and mobile layouts, including narrow screens.
- Check the browser console and network requests for errors.
- Confirm no unrelated files were changed and no credentials were added.
- Run applicable syntax checks, including `node --check` for changed JavaScript files where possible.
- Test through a local HTTP server (such as VS Code Live Server); do not use `file://` for ES modules.

Do not claim that an item is tested unless it was actually tested. Clearly list anything not verified.

## 7. Required completion report

At the end of each task, provide a concise report containing:

1. **Implemented:** the features and behaviours completed.
2. **Files changed:** the exact paths created or modified.
3. **Verification:** commands and manual tests actually performed, with results.
4. **Limitations:** incomplete behaviour, mock data, missing backend integration or untested cases.
5. **Integration notes:** any required changes to shared files, contracts or other contributors' modules.

Do not silently expand the assigned scope. If an instruction conflicts with this file, the task-specific direction from the project owner takes precedence only for that task; preserve all unrelated project rules.
