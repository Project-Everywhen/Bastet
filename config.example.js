// Copy this file to config.js and fill in your own TMDB credentials.
// Do NOT commit config.js with real credentials.
export const TMDB_ACCESS_TOKEN = "";
export const TMDB_API_KEY = "";

export const TMDB_LANGUAGE = "en-US";

// ISO 3166-1 region for streaming availability (New on Streaming shelf).
export const WATCH_REGION = "IN";

// Shuffle the configured hero carousel order once per page load.
export const RANDOMIZE_FEATURED_MOVIES = false;

export const FEATURED_MOVIES = [
    { id: 213375, mediaType: "tv", query: "VisionQuest", year: 2026 },
    { id: 1339713, mediaType: "movie", query: "Obsession", year: 2025 },
    { id: 969681, mediaType: "movie", query: "Spider-Man: Brand New Day", year: 2026 },
    { id: 157336, mediaType: "movie", query: "Interstellar", year: 2014 },
    { id: 27205, mediaType: "movie", query: "Inception", year: 2010 },
    { id: 950387, mediaType: "movie", query: "A Minecraft Movie", year: 2025 },
    { id: 1061474, mediaType: "movie", query: "Superman", year: 2025 },
    { id: 438631, mediaType: "movie", query: "Dune", year: 2021 },
    { id: 693134, mediaType: "movie", query: "Dune 2", year: 2024 }
];

export const CONTINUE_WATCHING = [
    { id: 213375, mediaType: "tv", upcoming: true },
    { id: 157336, mediaType: "movie", progress: 64 },
    { id: 27205, mediaType: "movie", progress: 37 },
    { id: 155, mediaType: "movie", progress: 81 }
];
