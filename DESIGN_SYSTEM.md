You are developing a feature for Bastet, a premium cinematic OTT movie discovery application.

STRICT DESIGN REQUIREMENTS:

1. VISUAL IDENTITY
Bastet uses a dark, cinematic, minimalist and premium visual language. Movie artwork is the primary visual focus. Interface elements must be restrained, clean and functional. Do not introduce unnecessary banners, oversized introductory sections, decorative clutter or excessive text.

2. COLORS
Use the established CSS variables from styles.css. Background: #080909. Raised surface: #141518. Control surface: #202023. Control hover: #343438. Placeholder: #191919. Primary text: #F5F3EF. Display text: #FFF8E9. Accent: #FFFFFF. Accent ink: #111111.
Use the existing semantic color and translucent surface variables. Do not invent a new palette or hardcode arbitrary colors. Discover's existing lilac/coral variable names resolve to the existing theme colors.

3. TYPOGRAPHY
Use Google Sans Flex for the interface, cards, forms, navigation, labels, descriptions and standard headings. The existing editorial display title uses Bodoni 72, Didot, Times New Roman, serif. Do not introduce other font families.

4. ICONOGRAPHY
Use Google Material Symbols Rounded. Use semantically appropriate named icons, consistent sizing and outlined/filled states as appropriate. NEVER use emojis, random Unicode symbols or mixed icon packs as interface icons.

5. SURFACES AND SHAPES
Use existing dark raised surfaces, subtle translucent white borders and selective acrylic blur. Use the existing shape conventions: pill buttons, circular icon buttons, compact rounded controls and restrained panel radii. Do not turn every element into a floating glass card.

6. LAYOUT
Prioritize actual content. Use clear hierarchy, consistent alignment and adequate spacing. Preserve the established navigation patterns and cinematic media presentation. Avoid unnecessary whitespace and oversized decorative headers. Use 2:3 movie posters and 16:9 landscape media where appropriate. Never stretch artwork.

7. MOTION
Follow the existing Material 3 motion tokens in styles.css. Use restrained transitions, standard easing for state changes, decelerate for entry and accelerate for exit. Respect prefers-reduced-motion. Avoid excessive bouncing, spinning or distracting animations.

8. RESPONSIVENESS
The implementation must work on desktop, tablet and mobile. Use responsive CSS Grid/Flexbox, appropriate existing breakpoints, touch-friendly controls and mobile safe-area handling. No horizontal overflow or clipped content.

9. ACCESSIBILITY
Use semantic HTML, keyboard-accessible controls, visible focus states, descriptive labels and appropriate loading, empty and error states. All visible interactive elements must actually work. Never simulate a successful operation that has not occurred.

10. CODE QUALITY
Reuse existing CSS variables, components, TMDB utilities and shared storage interfaces wherever possible. Keep styles scoped to the feature's root class. Avoid modifying global selectors, app.js, index.html or shared CSS without authorization. Do not introduce frameworks, dependencies or architectural changes without approval.

11. EXISTING APPLICATION
Treat the current Bastet main branch as the source of truth. Do not redesign or replace existing pages. Match the established visual language and existing implementation conventions.

Before coding, inspect the relevant existing files. Explain your proposed implementation briefly, identify the files you need to modify, and then implement only the assigned feature.

Final requirement: The result must look like it belongs to Bastet, not like an independently generated website.