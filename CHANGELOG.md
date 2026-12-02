# Changelog

Notable project changes are recorded here, newest first.

## Unreleased

### Added

- Added a Library view backed by the shared watchlist and viewing-history storage.
- Added watchlist controls to the featured title and poster cards, with collection counts, empty states, history clearing, and cross-tab refresh.
- Centralized Settings preference persistence through the shared storage module.

### Changed

- Settings confirmations and Profile placeholder messages now use the shared Library toast.
- Added a centered, scroll-linked zoom and subtle parallax to the hero backdrop, with reduced-motion support.
- Watchlist updates now reconcile Library cards in place, preventing unrelated cards from replaying their entrance animation.
- Favorite icons are outlined for unsaved titles and filled when titles are in the watchlist.
- Active navigation, saved hero, and selected Discover filter icons use chromatic theme accents; white and gray accents retain muted gray icons.
- Centered watchlist heart icons and collection-count digits in their circular controls.
- Library notifications use the shared feedback entrance and slide down while fading out; reduced-motion preferences disable both animations.

### Fixed

- Settings now returns to defaults when preferences are cleared in another tab.
