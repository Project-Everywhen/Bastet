import {
    TMDB_ACCESS_TOKEN,
    TMDB_API_KEY,
    TMDB_LANGUAGE,
    WATCH_REGION,
    FEATURED_MOVIES,
    CONTINUE_WATCHING
} from "./config.js";
import {
    addToWatchlist,
    clearHistory,
    getHistory,
    getWatchlist,
    isInWatchlist,
    removeFromWatchlist,
    STORAGE_CHANGE_EVENT
} from "./storage.js";
import { getLanguage, t } from "./localization.js";

const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/";

// TMDB artwork size presets. Backdrops render wider than TMDB's
// largest fixed size (w1280) on most screens, so desktop uses the
// stored original; phones get a ~1080p-class file instead. Logos do
// the same at a smaller scale. Smaller artwork stays near 2-3x its
// display size.
const BACKDROP_SIZE = "original";
const MOBILE_BACKDROP_SIZE = "w1280";
const LOGO_SIZE = "original";
const MOBILE_LOGO_SIZE = "w500";
const CONTINUE_BANNER_SIZE = "w780";
const CARD_POSTER_SIZE = "w342";
const DISCOVER_POSTER_SIZE = "w500";

// Mirrors the stylesheet's mobile breakpoint. Sizes are read through
// backdropSize()/logoSize() at fetch time, so crossing the breakpoint
// swaps classes without a reload; the listener at the bottom of the
// file re-renders on-screen artwork to match.
const mobileMedia = window.matchMedia("(max-width: 640px)");

function backdropSize() {
    return mobileMedia.matches ? MOBILE_BACKDROP_SIZE : BACKDROP_SIZE;
}

function logoSize() {
    return mobileMedia.matches ? MOBILE_LOGO_SIZE : LOGO_SIZE;
}

let currentFeaturedIndex = 0;
let isFeaturedLoading = false;
let currentFeaturedRef = null;

// Send an authenticated request to TMDB using either a bearer token or API key.
async function tmdb(path, params = {}) {
    const url = new URL(`${API_BASE}${path}`);

    // Add only values that TMDB can use as query parameters.
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== "") {
            url.searchParams.append(key, value);
        }
    }

    const token = (TMDB_ACCESS_TOKEN || "").trim();
    const apiKey = (TMDB_API_KEY || "").trim();

    if (!token && !apiKey) {
        throw new Error("TMDB credentials are missing.");
    }

    const headers = { accept: "application/json" };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    } else {
        url.searchParams.set("api_key", apiKey);
    }

    const response = await fetch(url, { headers });

    if (!response.ok) {
        const details = await response.json().catch(() => null);

        console.error("TMDB request failed:", {
            url: url.pathname,
            status: response.status,
            details
        });

        throw new Error(
            details?.status_message ||
            `TMDB request failed: ${response.status}`
        );
    }

    return response.json();
}

// Session caches: details JSON stays in memory, while images are warmed
// into the browser HTTP cache (TMDB's CDN already serves long-lived cache
// headers, so warmed assets are instant on revisit and across reloads).
const featuredCache = new Map();
const preloadedImages = new Set();

function preloadImage(url) {
    if (!url || preloadedImages.has(url)) {
        return;
    }

    preloadedImages.add(url);

    const image = new Image();
    image.decoding = "async";
    image.src = url;
}

function featuredImageUrls(movie) {
    const urls = [];

    if (movie.backdrop_path) {
        urls.push(imageUrl(movie.backdrop_path, backdropSize()));
    }

    const logos = movie.images?.logos || [];
    const selectedLogo =
        logos.find(item => item.iso_639_1 === "en") ||
        logos.find(item => item.iso_639_1 === null) ||
        logos[0];

    if (selectedLogo?.file_path) {
        urls.push(imageUrl(selectedLogo.file_path, logoSize()));
    }

    return urls;
}

async function getFeaturedDetails(index) {
    if (featuredCache.has(index)) {
        return featuredCache.get(index);
    }

    const featuredConfig = FEATURED_MOVIES[index];
    const mediaType = featuredConfig.mediaType || "movie";

    const movie = await tmdb(`/${mediaType}/${featuredConfig.id}`, {
        language: TMDB_LANGUAGE,
        append_to_response: "images",
        include_image_language: "en,null"
    });

    featuredCache.set(index, movie);

    return movie;
}

// Warm only the next slide's details and artwork in the background
// so forward turns never wait on the network. The previous slide is
// already in the browser cache from when it was active, and any
// never-warmed slide fetches its original at render time (on swipe).
function warmFeaturedNeighbors(activeIndex) {
    const total = FEATURED_MOVIES.length;

    [activeIndex + 1].forEach(offset => {
        const index = (offset + total) % total;

        if (featuredCache.has(index)) {
            featuredImageUrls(featuredCache.get(index)).forEach(preloadImage);
            return;
        }

        getFeaturedDetails(index)
            .then(movie => {
                featuredImageUrls(movie).forEach(preloadImage);
            })
            .catch(() => {
                // Warming is best-effort; the carousel turn itself
                // surfaces any real error.
            });
    });
}

// Find the configured featured movie, then request its full details and images.
async function loadFeaturedMovie(index) {
    const featuredConfig = FEATURED_MOVIES[index];
    const movie = await getFeaturedDetails(index);

    currentFeaturedRef = {
        id: movie.id || featuredConfig.id,
        mediaType: featuredConfig.mediaType || "movie",
        title: movie.title || movie.name || "Untitled",
        posterPath: movie.poster_path,
        backdropPath: movie.backdrop_path,
        releaseDate: movie.release_date || movie.first_air_date || "",
        voteAverage: movie.vote_average,
        overview: movie.overview
    };

    syncWatchlistControls();
    renderFeaturedMovie(movie, featuredConfig);
    warmFeaturedNeighbors(index);
}

// Build a TMDB image URL from a path returned by the API.
function imageUrl(path, size) {
    return path
        ? `${IMAGE_BASE}${size}${path}`
        : "";
}

// Filled rating star with standard grade, weight and optical size.
function createStarIcon(extraClass = "") {
    const icon = document.createElement("span");
    icon.className = `material-symbols-rounded rating-star${extraClass ? ` ${extraClass}` : ""}`;
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "star";
    return icon;
}

function toStoredMedia(media) {
    return {
        id: media?.id,
        mediaType: media?.mediaType || media?.media_type || media?.type,
        title: media?.title || media?.name,
        posterPath: media?.posterPath || media?.poster_path,
        backdropPath: media?.backdropPath || media?.backdrop_path,
        releaseDate: media?.releaseDate || media?.release_date || media?.first_air_date,
        voteAverage: media?.voteAverage ?? media?.vote_average,
        overview: media?.overview
    };
}

function createWatchlistButton(media) {
    const storedMedia = toStoredMedia(media);

    if (!storedMedia.id || !["movie", "tv"].includes(storedMedia.mediaType)) {
        return null;
    }

    const button = document.createElement("button");
    const icon = document.createElement("span");

    button.type = "button";
    button.className = "media-save-button";
    button.dataset.watchlistKey = `${storedMedia.mediaType}:${storedMedia.id}`;
    button.dataset.title = storedMedia.title || "title";
    const saved = isInWatchlist(storedMedia);
    button.setAttribute("aria-pressed", String(saved));

    icon.className = "material-symbols-rounded";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "favorite";
    button.append(icon);
    updateWatchlistButton(button, saved, storedMedia.title);

    button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        const fromLibrary = Boolean(event.currentTarget.closest("#library-grid"));
        const wasSaved = isInWatchlist(storedMedia);
        const result = wasSaved
            ? removeFromWatchlist(storedMedia)
            : addToWatchlist(storedMedia);

        if (!result.ok) {
            announceLibraryStatus(t("This title could not be updated in your watchlist."));
            return;
        }

        announceLibraryStatus(result.persisted
            ? t(wasSaved
                ? "{title} removed from your watchlist."
                : "{title} added to your watchlist.", { title: storedMedia.title })
            : t("{title} is updated for this tab only; browser storage is unavailable.", {
                title: storedMedia.title
            }));
        syncWatchlistControls();

        if (wasSaved && fromLibrary) {
            const nextControl = document.querySelector(
                "#library-grid .media-save-button, [data-library-collection='watchlist']"
            );
            nextControl?.focus();
        }
    });

    return button;
}

function updateWatchlistButton(button, saved, title) {
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute(
        "aria-label",
        t(saved ? "Remove from watchlist: {title}" : "Add to watchlist: {title}", {
            title: title || t("title")
        })
    );
    button.title = t(saved ? "Remove from watchlist" : "Add to watchlist");
}

function syncWatchlistControls() {
    const savedKeys = new Set(
        getWatchlist().map(item => `${item.mediaType}:${item.id}`)
    );

    document.querySelectorAll(".media-save-button").forEach(button => {
        updateWatchlistButton(
            button,
            savedKeys.has(button.dataset.watchlistKey),
            button.dataset.title
        );
    });

    const heroButton = document.querySelector("#hero-watchlist-button");

    if (heroButton && currentFeaturedRef) {
        const saved = savedKeys.has(
            `${currentFeaturedRef.mediaType}:${currentFeaturedRef.id}`
        );
        const label = heroButton.querySelector(".hero-watchlist-label");

        heroButton.setAttribute("aria-pressed", String(saved));
        heroButton.setAttribute(
            "aria-label",
            t(saved ? "Remove {title} from watchlist" : "Add {title} to watchlist", {
                title: currentFeaturedRef.title
            })
        );

        if (label) {
            label.textContent = saved ? "In Watchlist" : "Watchlist";
        }
    }
}

let activeLibraryCollection = "watchlist";
let libraryStatusTimer = 0;
const TOAST_EVENT = "bastet:toast";

function finishLibraryStatusExit(event) {
    const status = event.currentTarget;

    if (event.target !== status || !status.classList.contains("is-exiting")) {
        return;
    }

    status.hidden = true;
    status.classList.remove("is-exiting");
}

function announceLibraryStatus(message) {
    const status = document.querySelector("#library-feedback");

    if (!status) {
        return;
    }

    window.clearTimeout(libraryStatusTimer);
    status.classList.remove("is-exiting");
    status.hidden = true;
    void status.offsetWidth;
    status.textContent = message;
    status.hidden = false;
    libraryStatusTimer = window.setTimeout(() => {
        status.classList.add("is-exiting");

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            status.hidden = true;
            status.classList.remove("is-exiting");
        }
    }, 4000);
}

function clearLibraryStatus() {
    window.clearTimeout(libraryStatusTimer);
    libraryStatusTimer = 0;

    const status = document.querySelector("#library-feedback");

    if (!status) {
        return;
    }

    status.hidden = true;
    status.classList.remove("is-exiting");
    status.textContent = "";
}

window.addEventListener(TOAST_EVENT, event => {
    if (event.detail?.clear === true) {
        clearLibraryStatus();
        return;
    }

    const message = event.detail?.message;

    if (typeof message !== "string" || !message.trim()) {
        console.error("Toast event must include a non-empty message.");
        return;
    }

    announceLibraryStatus(message);
});

function renderLibrary() {
    const grid = document.querySelector("#library-grid");

    if (!grid) {
        return;
    }

    const watchlist = getWatchlist();
    const history = getHistory();
    const records = activeLibraryCollection === "history" ? history : watchlist;
    syncLibraryCards(records, activeLibraryCollection);
    updateLibrarySummary(watchlist, history);
}

function createLibraryCard(record, collection) {
    const card = createMediaCard({
        id: record.id,
        media_type: record.mediaType,
        title: record.title,
        poster_path: record.posterPath,
        backdrop_path: record.backdropPath,
        release_date: record.releaseDate,
        vote_average: record.voteAverage,
        overview: record.overview
    });

    card.dataset.libraryKey = `${record.mediaType}:${record.id}`;

    if (collection === "history" && record.viewedAt) {
        const details = card.querySelector(".media-card-details");
        const viewedDate = new Date(record.viewedAt);

        if (details && Number.isFinite(viewedDate.getTime())) {
            const date = document.createElement("small");
            date.className = "library-viewed-date";
            date.textContent = t("Viewed {date}", {
                date: viewedDate.toLocaleDateString(getLanguage())
            });
            details.append(date);
        }
    }

    fitCardTitle(card);
    return card;
}

function syncLibraryCards(records, collection) {
    const grid = document.querySelector("#library-grid");

    if (!grid) {
        return;
    }

    const recordsByKey = new Map(
        records.map(record => [`${record.mediaType}:${record.id}`, record])
    );
    const existingCards = new Map(
        [...grid.children]
            .filter(card => card.dataset.libraryKey)
            .map(card => [card.dataset.libraryKey, card])
    );

    existingCards.forEach((card, key) => {
        if (!recordsByKey.has(key)) {
            card.remove();
            existingCards.delete(key);
        }
    });

    records.forEach((record, index) => {
        const key = `${record.mediaType}:${record.id}`;
        let card = existingCards.get(key);

        if (!card) {
            card = createLibraryCard(record, collection);
            existingCards.set(key, card);
        }

        const cardAtIndex = grid.children[index] || null;

        if (cardAtIndex !== card) {
            grid.insertBefore(card, cardAtIndex);
        }
    });
}

function updateLibrarySummary(watchlist = getWatchlist(), history = getHistory()) {
    const watchlistCount = document.querySelector("#library-watchlist-count");
    const historyCount = document.querySelector("#library-history-count");
    const clearHistoryButton = document.querySelector("#library-clear-history");
    const activeCount = activeLibraryCollection === "history"
        ? history.length
        : watchlist.length;
    const grid = document.querySelector("#library-grid");

    if (watchlistCount) {
        watchlistCount.textContent = String(watchlist.length);
    }

    if (historyCount) {
        historyCount.textContent = String(history.length);
    }

    document.querySelectorAll("[data-library-collection]").forEach(button => {
        const selected = button.dataset.libraryCollection === activeLibraryCollection;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
    });

    if (clearHistoryButton) {
        clearHistoryButton.hidden =
            activeLibraryCollection !== "history" || history.length === 0;
        clearHistoryButton.disabled = history.length === 0;
    }

    if (grid) {
        grid.hidden = activeCount === 0;
    }

    document.querySelector("#library-empty-watchlist").hidden =
        activeLibraryCollection !== "watchlist" || watchlist.length > 0;
    document.querySelector("#library-empty-history").hidden =
        activeLibraryCollection !== "history" || history.length > 0;
}

function bindLibraryControls() {
    const libraryFeedback = document.querySelector("#library-feedback");
    libraryFeedback?.addEventListener("animationend", finishLibraryStatusExit);
    libraryFeedback?.addEventListener("animationcancel", finishLibraryStatusExit);

    document.querySelectorAll("[data-library-collection]").forEach(button => {
        button.addEventListener("click", () => {
            activeLibraryCollection = button.dataset.libraryCollection;
            renderLibrary();
        });
    });

    document.querySelector("#library-clear-history")?.addEventListener("click", () => {
        const result = clearHistory();

        if (!result.ok) {
            announceLibraryStatus(t("Viewing history could not be cleared."));
            return;
        }

        announceLibraryStatus(result.persisted
            ? t("Viewing history cleared.")
            : t("Viewing history cleared for this tab only; browser storage is unavailable."));
        document.querySelector("[data-library-collection='history']")?.focus();
    });

    document.querySelector("#hero-watchlist-button")?.addEventListener("click", () => {
        if (!currentFeaturedRef) {
            announceLibraryStatus(t("The featured title is still loading."));
            return;
        }

        const storedMedia = toStoredMedia(currentFeaturedRef);
        const wasSaved = isInWatchlist(storedMedia);
        const result = wasSaved
            ? removeFromWatchlist(storedMedia)
            : addToWatchlist(storedMedia);

        if (!result.ok) {
            announceLibraryStatus(t("This title could not be updated in your watchlist."));
            return;
        }

        announceLibraryStatus(result.persisted
            ? t(wasSaved
                ? "{title} removed from your watchlist."
                : "{title} added to your watchlist.", { title: currentFeaturedRef.title })
            : t("{title} is updated for this tab only; browser storage is unavailable.", {
                title: currentFeaturedRef.title
            }));
        syncWatchlistControls();
    });

    window.addEventListener(STORAGE_CHANGE_EVENT, event => {
        const collection = event.detail?.collection;

        if (!["watchlist", "history"].includes(collection)) {
            return;
        }

        if (collection === "watchlist") {
            syncWatchlistControls();
        }

        const watchlist = getWatchlist();
        const history = getHistory();
        updateLibrarySummary(watchlist, history);

        if (!document.querySelector("#library").hidden &&
            activeLibraryCollection === collection) {
            syncLibraryCards(collection === "history" ? history : watchlist, collection);
        }
    });

    renderLibrary();
    syncWatchlistControls();
}

function createMediaCard(media, options = {}) {
    const {
        progress,
        bannerPath,
        upcoming = false,
        episode = null,
        airLabel = ""
    } = options;
    const isContinue = Number.isFinite(progress);
    const isUpcoming = Boolean(upcoming);

    const title = media.title || media.name || "Untitled";
    const releaseDate = media.release_date || media.first_air_date || media.releaseDate || "";

    const card = document.createElement("article");
    card.className = `media-card ${
        isContinue || isUpcoming ? "media-card--continue" : "media-card--poster"
    }${isUpcoming ? " media-card--upcoming" : ""}`;

    const artwork = document.createElement("div");
    artwork.className = "media-art";

    const posterPath = isContinue || isUpcoming
        ? bannerPath || media.backdrop_path || media.backdropPath || media.poster_path || media.posterPath
        : media.poster_path || media.posterPath || media.backdrop_path || media.backdropPath;

    if (posterPath) {
        const image = document.createElement("img");

        image.className = "media-image";
        image.src = imageUrl(
            posterPath,
            isContinue || isUpcoming ? CONTINUE_BANNER_SIZE : CARD_POSTER_SIZE
        );
        image.alt = t(isContinue || isUpcoming ? "{title} backdrop" : "{title} poster", {
            title
        });
        image.loading = "lazy";
        image.decoding = "async";

        artwork.append(image);
    } else {
        artwork.textContent = t("Artwork unavailable");
    }

    const year = releaseDate.slice(0, 4) || "—";

    if (isUpcoming) {
        // Upcoming episode: same overlay copy as a Continue Watching
        // card, plus an air-date badge instead of playback progress.
        const overlay = document.createElement("div");
        overlay.className = "media-overlay";

        if (
            Number.isFinite(episode?.season_number) &&
            Number.isFinite(episode?.episode_number)
        ) {
            const episodeTag = document.createElement("p");
            episodeTag.className = "media-overlay-episode";
            episodeTag.textContent =
                `S${episode.season_number} E${episode.episode_number}`;
            overlay.append(episodeTag);
        }

        const heading = document.createElement("h3");
        heading.className = "media-overlay-title";

        const label = document.createElement("span");
        label.textContent = title;
        heading.append(label);

        overlay.append(heading);

        if (episode?.name) {
            const subtitle = document.createElement("p");
            subtitle.className = "media-overlay-sub";
            subtitle.textContent = episode.name;
            overlay.append(subtitle);
        }

        artwork.append(overlay);

        if (airLabel) {
            const badge = document.createElement("div");
            badge.className = "media-time-left";
            badge.textContent = airLabel;
            artwork.append(badge);
        }

        card.append(artwork);

        return card;
    }

    if (isContinue) {
        // Text stack lives on the artwork, above the progress bar. The
        // overlay goes in first so its dark gradient never dims the
        // white progress fill painted after it.
        const overlay = document.createElement("div");
        overlay.className = "media-overlay";

        // TV shows expose the latest episode; movies show just the
        // title, so no extra lines are added for them.
        const episode = currentEpisodeOf(media);

        if (
            Number.isFinite(episode?.season_number) &&
            Number.isFinite(episode?.episode_number)
        ) {
            const episodeTag = document.createElement("p");
            episodeTag.className = "media-overlay-episode";
            episodeTag.textContent =
                `S${episode.season_number} E${episode.episode_number}`;
            overlay.append(episodeTag);
        }

        const heading = document.createElement("h3");
        heading.className = "media-overlay-title";

        const label = document.createElement("span");
        label.textContent = title;
        heading.append(label);

        overlay.append(heading);

        const subtitleText = episode?.name;

        if (subtitleText) {
            const subtitle = document.createElement("p");
            subtitle.className = "media-overlay-sub";
            subtitle.textContent = subtitleText;
            overlay.append(subtitle);
        }

        artwork.append(overlay);

        // Movies expose `runtime`; TV exposes the runtime of the
        // episode being continued, falling back to the average
        // episode length.
        const runtimeMinutes = Number.isFinite(media.runtime)
            ? media.runtime
            : episode?.runtime || media.episode_run_time?.[0];
        const timeLeft = formatTimeLeft(runtimeMinutes, progress);

        if (timeLeft) {
            const badge = document.createElement("div");
            badge.className = "media-time-left";
            badge.textContent = timeLeft;
            artwork.append(badge);
        }

        const track = document.createElement("div");
        track.className = "media-progress";

        const fill = document.createElement("div");
        fill.className = "media-progress-fill";

        // Start empty; loadContinueWatching draws it to the stored
        // target once the card is in the document (M3 fill motion).
        fill.dataset.targetWidth = `${Math.min(100, Math.max(0, progress))}%`;
        fill.style.width = "0%";

        track.append(fill);
        artwork.append(track);

        card.append(artwork);

        return card;
    }

    const details = document.createElement("div");
    details.className = "media-card-details";

    const heading = document.createElement("h3");
    const label = document.createElement("span");
    label.textContent = title;
    heading.append(label);

    const metadata = document.createElement("p");
    metadata.append(
        `${year} · `,
        createStarIcon(),
        ` ${Number(media.vote_average ?? media.voteAverage ?? 0).toFixed(1)}`
    );

    details.append(heading, metadata);
    const watchlistButton = createWatchlistButton(media);

    if (watchlistButton) {
        artwork.append(watchlistButton);
    }

    card.append(artwork, details);

    return card;
}

// Condense an overflowing card title with a horizontal squeeze so it
// fits on its single line at full font size. Squeezes down to 72%;
// anything still too long falls back to ellipsis.
// Must run after the card is in the DOM so measurements are valid.
function fitCardTitle(card) {
    const heading = card.querySelector(
        ".media-card-details h3, .media-overlay-title"
    );
    const label = heading?.querySelector("span");

    if (!heading || !label) {
        return;
    }

    // Reset before measuring so a re-run (e.g. after fonts load)
    // measures the natural width, not the squeezed one.
    label.style.transform = "";

    const naturalWidth = label.offsetWidth;
    const availableWidth = heading.clientWidth;

    if (naturalWidth > availableWidth + 1) {
        const scale = Math.max(0.72, availableWidth / naturalWidth);

        if (scale < 1) {
            label.style.transform = `scaleX(${scale})`;
        }
    }
}

// Condense an overflowing pill label with the same horizontal squeeze,
// so every highlight box stays a uniform width. Skips hidden labels
// (desktop rail, compact pill) which report no width.
function fitNavLabels() {
    document.querySelectorAll(".nav-label").forEach(label => {
        label.style.transform = "";

        if (label.clientWidth === 0 || label.clientHeight === 0) {
            return;
        }

        if (label.scrollWidth > label.clientWidth + 1) {
            const scale = Math.max(
                0.8,
                label.clientWidth / label.scrollWidth
            );

            if (scale < 1) {
                label.style.transform = `scaleX(${scale})`;
            }
        }
    });
}

// Format a runtime in minutes as "2h 5m" or "45m".
function formatRuntime(minutes) {
    if (!Number.isFinite(minutes) || minutes <= 0) {
        return "";
    }

    const total = Math.round(minutes);
    const hours = Math.floor(total / 60);
    const mins = total % 60;

    if (hours <= 0) {
        return `${mins}m`;
    }

    return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

// Remaining watch time for a partially watched title (progress is a
// percentage: 0-100) as "12m left" or "1h 12m left".
function formatTimeLeft(runtimeMinutes, progressPercent) {
    if (
        !Number.isFinite(runtimeMinutes) ||
        runtimeMinutes <= 0 ||
        !Number.isFinite(progressPercent)
    ) {
        return "";
    }

    const watched = Math.min(100, Math.max(0, progressPercent));
    const remaining = Math.round(runtimeMinutes * (1 - watched / 100));
    const formatted = formatRuntime(remaining);

    return formatted ? `${formatted} left` : "";
}

// Air-date countdown for upcoming episode cards: "Airs today",
// "Airs tomorrow", or "Airs in N Days".
function formatAirLabel(airDate) {
    if (!airDate) {
        return "";
    }

    const [year, month, day] = airDate.split("-").map(Number);

    if (!year || !month || !day) {
        return "";
    }

    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const airUtc = Date.UTC(year, month - 1, day);
    const days = Math.round((airUtc - todayUtc) / 86400000);

    if (days <= 0) {
        return "Airs today";
    }

    if (days === 1) {
        return "Airs tomorrow";
    }

    return `Airs in ${days} Days`;
}

// ── Episode banners ──────────────────────────────────────────────
// The episode a TV title is currently on: the latest aired episode,
// or the next one when nothing has aired yet. Shared by Continue
// Watching cards and (future) detail pages.
function currentEpisodeOf(media) {
    return media?.last_episode_to_air || media?.next_episode_to_air || null;
}

// Fetch the 16:9 banner (`still_path`) for a single episode. TV
// detail responses usually embed the still already; pass it as
// `knownStill` to skip the extra request. Returns "" when TMDB has
// no artwork for the episode.
async function fetchEpisodeBanner(
    tvId,
    seasonNumber,
    episodeNumber,
    knownStill = ""
) {
    if (knownStill) {
        return knownStill;
    }

    if (
        !Number.isFinite(tvId) ||
        !Number.isFinite(seasonNumber) ||
        !Number.isFinite(episodeNumber)
    ) {
        return "";
    }

    try {
        const episode = await tmdb(
            `/tv/${tvId}/season/${seasonNumber}/episode/${episodeNumber}`,
            { language: TMDB_LANGUAGE }
        );

        return episode.still_path || "";
    } catch (error) {
        console.warn(
            `Could not fetch banner for TV ${tvId} ` +
                `S${seasonNumber}E${episodeNumber}:`,
            error
        );

        return "";
    }
}

// Banner path for a TV title's current episode, falling back to the
// show backdrop so a card always has artwork.
async function resolveEpisodeBanner(media) {
    const episode = currentEpisodeOf(media);

    if (!episode) {
        return "";
    }

    const still = await fetchEpisodeBanner(
        media.id,
        episode.season_number,
        episode.episode_number,
        episode.still_path
    );

    return still || media.backdrop_path || "";
}

// Populate the hero section with the movie's title, artwork, and metadata.
function renderFeaturedMovie(movie, featuredConfig) {
    const hero = document.querySelector("#featured-hero");
    const title = document.querySelector("#featured-title");
    const logo = document.querySelector("#featured-logo");

    // Show the text title first in case no usable logo is available.
    const displayTitle =
        movie.title ||
        movie.name ||
        featuredConfig?.title ||
        featuredConfig?.query ||
        t("Untitled");
    title.textContent = displayTitle;
    title.hidden = false;

    // Clear any previous logo so a missing logo never shows stale artwork.
    logo.hidden = true;
    logo.removeAttribute("src");
    logo.alt = "";
    logo.onerror = null;

    const backdrop = movie.backdrop_path
        ? `url("${imageUrl(movie.backdrop_path, backdropSize())}")`
        : "none";
    hero.style.setProperty("--hero-backdrop", backdrop);

    // Prefer an English logo, then a language-neutral logo, then any logo.
    const logos = movie.images?.logos || [];

    const selectedLogo =
        logos.find(item => item.iso_639_1 === "en") ||
        logos.find(item => item.iso_639_1 === null) ||
        logos[0];

    if (selectedLogo?.file_path) {
        logo.src = imageUrl(selectedLogo.file_path, logoSize());
        logo.alt = t("{title} logo", { title: displayTitle });
        logo.hidden = false;
        title.hidden = true;

        logo.onerror = () => {
            logo.hidden = true;
            title.hidden = false;
        };
    }

    // Movies show release year; TV shows show a release period range.
    const mediaType = featuredConfig?.mediaType || "movie";
    const yearElement = document.querySelector("#featured-year");

    if (mediaType === "tv") {
        const startYear = (movie.first_air_date || "").slice(0, 4);
        const isOngoing = movie.in_production ||
            movie.status === "Returning Series";
        const endYear = (movie.last_air_date || "").slice(0, 4);

        if (startYear) {
            yearElement.textContent = isOngoing
                ? `${startYear}–${t("Present")}`
                : endYear && endYear !== startYear
                    ? `${startYear}–${endYear}`
                    : startYear;
        } else {
            yearElement.textContent = "—";
        }
    } else {
        yearElement.textContent =
            (movie.release_date || "").slice(0, 4) || "—";
    }

    document.querySelector("#featured-rating").textContent =
        Number(movie.vote_average || 0).toFixed(1);

    const genresElement = document.querySelector("#featured-genres");
    const genreNames = (movie.genres || []).slice(0, 2).map(g => g.name);

    genresElement.textContent = "";

    const displayGenres = genreNames.length > 0
        ? genreNames
        : [t(mediaType === "tv" ? "TV Show" : "Movie")];

    displayGenres.forEach(name => {
        const tag = document.createElement("span");
        tag.className = "genre-tag";
        tag.textContent = name;
        genresElement.append(tag);
    });

    // Movies expose `runtime`; TV exposes `episode_run_time[]`.
    const runtimeMinutes = Number.isFinite(movie.runtime)
        ? movie.runtime
        : movie.episode_run_time?.[0];
    const runtimeText = formatRuntime(runtimeMinutes);
    const runtimeElement = document.querySelector("#featured-runtime");
    const runtimeSeparator = document.querySelector("#featured-runtime-separator");

    if (runtimeElement) {
        runtimeElement.textContent = runtimeText || "";
        runtimeElement.hidden = !runtimeText;
    }
    if (runtimeSeparator) {
        runtimeSeparator.hidden = !runtimeText;
    }

    document.querySelector("#featured-synopsis").textContent =
        movie.overview || t("No synopsis is available.");
}

function updateCarouselDots(activeIndex) {
    const dotsContainer = document.querySelector("#hero-dots");

    if (!dotsContainer) {
        return;
    }

    const dots = dotsContainer.querySelectorAll(".hero-dot");

    // Dots are built once so the width transition can animate.
    // Rebuild only if the dot count drifted from the config.
    if (dots.length !== FEATURED_MOVIES.length) {
        createCarouselDots(activeIndex);
        return;
    }

    dots.forEach((dot, index) => {
        if (index === activeIndex) {
            dot.setAttribute("aria-current", "true");
        } else {
            dot.removeAttribute("aria-current");
        }
    });

    scrollActiveDotIntoView(dotsContainer, activeIndex);
}

// Center the active dot within the scrollable dots strip.
// Uses manual scroll math (instead of scrollIntoView) so the page
// itself never scrolls as a side effect.
function scrollActiveDotIntoView(dotsContainer, activeIndex, behavior) {
    const dots = dotsContainer.querySelectorAll(".hero-dot");
    const dot = dots[activeIndex];

    if (!dot) {
        return;
    }

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;
    const scrollBehavior = behavior || (reduceMotion ? "auto" : "smooth");

    const containerRect = dotsContainer.getBoundingClientRect();
    const dotRect = dot.getBoundingClientRect();
    const targetLeft =
        dotsContainer.scrollLeft +
        (dotRect.left - containerRect.left) -
        dotsContainer.clientWidth / 2 +
        dotRect.width / 2;

    dotsContainer.scrollTo({ left: targetLeft, top: 0, behavior: scrollBehavior });
}

function createCarouselDots(activeIndex = currentFeaturedIndex) {
    const dotsContainer = document.querySelector("#hero-dots");

    if (!dotsContainer) {
        return;
    }

    dotsContainer.replaceChildren();

    if (FEATURED_MOVIES.length === 0) {
        return;
    }

    const fragment = document.createDocumentFragment();

    FEATURED_MOVIES.forEach((featuredMovie, index) => {
        const title = featuredMovie.title ||
            featuredMovie.name ||
            featuredMovie.query ||
            t("featured item {number}", { number: index + 1 });

        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "hero-dot";
        dot.setAttribute("aria-label", t("Show {title}", { title }));

        if (index === activeIndex) {
            dot.setAttribute("aria-current", "true");
        }

        dot.addEventListener("click", () => {
            showFeaturedMovie(index);
        });

        fragment.append(dot);
    });

    dotsContainer.append(fragment);

    // Snap the initial active dot into view without animating.
    scrollActiveDotIntoView(dotsContainer, activeIndex, "auto");
}

function waitForHeroTransition(heroElement, pseudoElement) {
    return new Promise(resolve => {
        let timeoutId;

        const finish = () => {
            clearTimeout(timeoutId);
            heroElement.removeEventListener("transitionend", handleTransitionEnd);
            resolve();
        };

        const handleTransitionEnd = event => {
            if (
                event.target === heroElement &&
                event.pseudoElement === pseudoElement &&
                event.propertyName === "transform"
            ) {
                finish();
            }
        };

        heroElement.addEventListener("transitionend", handleTransitionEnd);
        timeoutId = setTimeout(finish, 700);
    });
}

function waitForHeroAnimation(element, animationName) {
    return new Promise(resolve => {
        let timeoutId;

        const finish = () => {
            clearTimeout(timeoutId);
            element.removeEventListener("animationend", handleAnimationEnd);
            resolve();
        };

        const handleAnimationEnd = event => {
            if (event.target === element && event.animationName === animationName) {
                finish();
            }
        };

        element.addEventListener("animationend", handleAnimationEnd);
        timeoutId = setTimeout(finish, 900);
    });
}

function createOutgoingHeroCopy(heroElement) {
    const currentCopy = heroElement.querySelector(".hero-copy");
    const copyRect = currentCopy.getBoundingClientRect();
    const heroRect = heroElement.getBoundingClientRect();
    const outgoingCopy = currentCopy.cloneNode(true);

    outgoingCopy.classList.add("hero-copy--outgoing");
    outgoingCopy.setAttribute("aria-hidden", "true");
    outgoingCopy.setAttribute("inert", "");
    outgoingCopy.querySelectorAll("[id]").forEach(element => {
        element.removeAttribute("id");
    });
    outgoingCopy.querySelectorAll("button").forEach(button => {
        button.disabled = true;
    });

    outgoingCopy.style.position = "absolute";
    outgoingCopy.style.left = `${copyRect.left - heroRect.left}px`;
    outgoingCopy.style.top = `${copyRect.top - heroRect.top}px`;
    outgoingCopy.style.width = `${copyRect.width}px`;
    outgoingCopy.style.margin = "0";
    outgoingCopy.style.translate = "0 0";
    outgoingCopy.style.pointerEvents = "none";
    outgoingCopy.style.willChange = "translate, opacity";
    outgoingCopy.style.setProperty(
        "--hero-drag-opacity",
        getComputedStyle(currentCopy).opacity
    );

    heroElement.append(outgoingCopy);
    return outgoingCopy;
}

async function showFeaturedMovie(index) {
    if (isFeaturedLoading || FEATURED_MOVIES.length === 0) {
        return false;
    }

    const nextIndex =
        (index + FEATURED_MOVIES.length) % FEATURED_MOVIES.length;
    if (nextIndex === currentFeaturedIndex) {
        return true;
    }

    const heroElement = document.querySelector("#featured-hero");
    const heroCopy = heroElement.querySelector(".hero-copy");
    const direction = Math.sign(index - currentFeaturedIndex) || 1;
    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const previousButton = document.querySelector("#hero-prev");
    const nextButton = document.querySelector("#hero-next");
    const dotsContainer = document.querySelector("#hero-dots");
    const status = document.querySelector("#app-status");

    isFeaturedLoading = true;

    if (previousButton) {
        previousButton.disabled = true;
    }

    if (nextButton) {
        nextButton.disabled = true;
    }

    dotsContainer?.querySelectorAll("button").forEach(dot => {
        dot.disabled = true;
    });

    if (status) {
        status.hidden = true;
    }

    let outgoingCopy = null;

    try {
        const movie = await getFeaturedDetails(nextIndex);

        if (!reduceMotion) {
            const nextBackdrop = movie.backdrop_path
                ? `url("${imageUrl(movie.backdrop_path, backdropSize())}")`
                : "none";
            const outgoingBackdrop =
                heroElement.style.getPropertyValue("--hero-backdrop") || "none";
            const dragOffset = Number.parseFloat(
                heroElement.style.getPropertyValue("--hero-drag-offset")
            ) || 0;
            const backgroundDragOffset = Number.parseFloat(
                heroElement.style.getPropertyValue(
                    "--hero-background-drag-offset"
                )
            ) || 0;
            const slideOffset = direction > 0 ? "24px" : "-24px";
            const slideOutOffset = direction > 0
                ? `${Math.min(-12, backgroundDragOffset - 12)}px`
                : `${Math.max(12, backgroundDragOffset + 12)}px`;
            const copyInOffset = direction > 0 ? "24px" : "-24px";
            const copyOutOffset = direction > 0
                ? `${Math.min(-14, dragOffset - 14)}px`
                : `${Math.max(14, dragOffset + 14)}px`;

            heroElement.style.setProperty(
                "--hero-backdrop-outgoing",
                outgoingBackdrop
            );
            heroElement.style.setProperty("--hero-backdrop-next", nextBackdrop);
            heroElement.style.setProperty("--hero-slide-offset", slideOffset);
            heroElement.style.setProperty("--hero-slide-out-offset", slideOutOffset);
            heroElement.style.setProperty("--hero-copy-in-offset", copyInOffset);
            heroElement.style.setProperty("--hero-copy-out-offset", copyOutOffset);
            outgoingCopy = createOutgoingHeroCopy(heroElement);
            heroElement.classList.add("is-content-staged");
        }

        await loadFeaturedMovie(nextIndex);

        currentFeaturedIndex = nextIndex;
        updateCarouselDots(currentFeaturedIndex);

        if (!reduceMotion) {
            await new Promise(resolve => requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                    resetHeroDragVisual();
                    heroElement.classList.add(
                        "is-transitioning-out",
                        "is-background-transitioning-in",
                        "is-content-transitioning-in"
                    );
                    heroElement.classList.remove("is-content-staged");
                    resolve();
                })
            ));
            const outgoingCopyAnimation = outgoingCopy
                ? waitForHeroAnimation(outgoingCopy, "hero-copy-exit")
                : Promise.resolve();
            await Promise.all([
                waitForHeroTransition(heroElement, "::before"),
                waitForHeroTransition(heroElement, "::after"),
                outgoingCopyAnimation,
                waitForHeroAnimation(
                    heroCopy.querySelector(".hero-actions"),
                    "hero-element-enter"
                )
            ]);
        }

        return true;
    } catch (error) {
        console.error(error);

        if (status) {
            status.textContent = error.message;
            status.hidden = false;
        }

        return false;
    } finally {
        resetHeroDragVisual();
        heroElement.classList.remove(
            "is-transitioning-out",
            "is-background-transitioning-in",
            "is-content-transitioning-in",
            "is-content-staged"
        );
        outgoingCopy?.remove();
        [
            "--hero-backdrop-outgoing",
            "--hero-backdrop-next",
            "--hero-slide-offset",
            "--hero-slide-out-offset",
            "--hero-copy-in-offset",
            "--hero-copy-out-offset"
        ].forEach(property => heroElement.style.removeProperty(property));

        isFeaturedLoading = false;

        if (previousButton) {
            previousButton.disabled = false;
        }

        if (nextButton) {
            nextButton.disabled = false;
        }

        dotsContainer?.querySelectorAll("button").forEach(dot => {
            dot.disabled = false;
        });
    }
}

document.querySelector("#hero-prev").addEventListener("click", () => {
    showFeaturedMovie(currentFeaturedIndex - 1);
});

document.querySelector("#hero-next").addEventListener("click", () => {
    showFeaturedMovie(currentFeaturedIndex + 1);
});

document.querySelector("#hero-more-info").addEventListener("click", () => {
    if (!currentFeaturedRef) {
        return;
    }

    window.open(
        `https://www.themoviedb.org/${currentFeaturedRef.mediaType}/${currentFeaturedRef.id}`,
        "_blank",
        "noopener"
    );
});

const hero = document.querySelector("#featured-hero");
let heroAutoplayTimer;

function startHeroAutoplay() {
    clearInterval(heroAutoplayTimer);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    heroAutoplayTimer = setInterval(() => {
        if (
            document.hidden ||
            hero.matches(":hover") ||
            hero.contains(document.activeElement) ||
            isFeaturedLoading
        ) {
            return;
        }

        showFeaturedMovie(currentFeaturedIndex + 1);
    }, 8000);
}

function stopHeroAutoplay() {
    clearInterval(heroAutoplayTimer);
}

hero.addEventListener("mouseenter", stopHeroAutoplay);
hero.addEventListener("mouseleave", startHeroAutoplay);

hero.addEventListener("focusin", stopHeroAutoplay);

hero.addEventListener("focusout", event => {
    if (!hero.contains(event.relatedTarget)) {
        startHeroAutoplay();
    }
});

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        stopHeroAutoplay();
    } else {
        startHeroAutoplay();
    }
});

// Swipe the hero banner with touch or mouse drag, with live drag-follow
// feedback. Starts on buttons, links, inputs, and the dot controls are
// ignored so CTAs and carousel controls keep working.
const heroCopy = document.querySelector(".hero-copy");

let heroSwipeX = null;
let heroSwipeY = null;
let heroSwipeStart = 0;
let heroSwiping = false;
let heroSnapTimer = 0;

const HERO_SWIPE_COMMIT = 60;
const HERO_SWIPE_FLICK = 0.45; // px per ms
const HERO_SWIPE_RESISTANCE = 0.35;

function resetHeroDragVisual() {
    hero.style.removeProperty("--hero-drag-offset");
    hero.style.removeProperty("--hero-drag-opacity");
    hero.style.removeProperty("--hero-background-drag-offset");
    heroCopy.style.willChange = "";
}

function paintHeroDrag(dx) {
    const translatedX = (dx * HERO_SWIPE_RESISTANCE).toFixed(1);
    const fadeOpacity = `${Math.max(0.45, 1 - Math.abs(dx) / 700)}`;
    const scrollScale = Number.parseFloat(
        getComputedStyle(hero).getPropertyValue("--hero-scroll-scale")
    ) || 1;
    const maxBackgroundOffset = Math.max(
        0,
        hero.clientWidth * (scrollScale - 1) / 2
    );
    const backgroundOffset = Math.min(
        maxBackgroundOffset,
        Math.max(-maxBackgroundOffset, dx * 0.12)
    );

    hero.style.setProperty("--hero-drag-offset", `${translatedX}px`);
    hero.style.setProperty("--hero-drag-opacity", fadeOpacity);
    hero.style.setProperty(
        "--hero-background-drag-offset",
        `${backgroundOffset.toFixed(1)}px`
    );
    heroCopy.style.willChange = "translate, opacity";
}

hero.addEventListener("pointerdown", event => {
    if (isFeaturedLoading) {
        return;
    }

    if (event.pointerType === "mouse" && event.button !== 0) {
        return;
    }

    if (event.target.closest("button, a, input, .hero-carousel")) {
        return;
    }

    clearTimeout(heroSnapTimer);
    hero.classList.remove("is-drag-snapping");
    resetHeroDragVisual();

    // Capture the pointer so move/up/cancel keep reaching the hero
    // even when the cursor leaves it or the screen.
    try {
        hero.setPointerCapture(event.pointerId);
    } catch {
        // Already released; the stale-gesture guards below cover it.
    }

    heroSwipeX = event.clientX;
    heroSwipeY = event.clientY;
    heroSwipeStart = performance.now();
    heroSwiping = false;
});

hero.addEventListener("pointermove", event => {
    if (heroSwipeX === null) {
        return;
    }

    // Mouse already released outside the hero: stale gesture, drop it.
    if (event.pointerType === "mouse" && event.buttons === 0) {
        heroSwipeX = null;
        heroSwipeY = null;
        return;
    }

    const dx = event.clientX - heroSwipeX;
    const dy = event.clientY - heroSwipeY;

    if (!heroSwiping) {
        // Vertical intent: hand the gesture back to page scroll.
        if (Math.abs(dy) > 14 && Math.abs(dy) >= Math.abs(dx)) {
            heroSwipeX = null;
            heroSwipeY = null;
            return;
        }

        if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
            heroSwiping = true;
        } else {
            return;
        }
    }

    paintHeroDrag(dx);
});

function endHeroSwipe(event) {
    if (heroSwipeX === null) {
        return;
    }

    const dx = event.clientX - heroSwipeX;
    const elapsed = Math.max(1, performance.now() - heroSwipeStart);
    const velocity = dx / elapsed;

    heroSwipeX = null;
    heroSwipeY = null;
    heroSwiping = false;
    clearTimeout(heroSnapTimer);

    try {
        if (hero.hasPointerCapture(event.pointerId)) {
            hero.releasePointerCapture(event.pointerId);
        }
    } catch {
        // Pointer was already released; nothing to clean up.
    }

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;
    const flick = Math.abs(velocity) >= HERO_SWIPE_FLICK && Math.abs(dx) >= 24;
    const commit = Math.abs(dx) >= HERO_SWIPE_COMMIT || flick;

    if (commit && !isFeaturedLoading) {
        const direction = dx < 0 ? 1 : -1;

        showFeaturedMovie(currentFeaturedIndex + direction)
            .finally(resetHeroDragVisual);
    } else if (heroCopy && !reduceMotion) {
        hero.classList.add("is-drag-snapping");
        resetHeroDragVisual();

        heroSnapTimer = setTimeout(() => {
            if (heroCopy && !heroSwiping) {
                hero.classList.remove("is-drag-snapping");
                resetHeroDragVisual();
            }
        }, 320);
    } else {
        resetHeroDragVisual();
    }
}

hero.addEventListener("pointerup", endHeroSwipe);
hero.addEventListener("pointercancel", endHeroSwipe);

document.querySelectorAll(".shelf-arrow").forEach(button => {
    button.addEventListener("click", () => {
        const row = document.getElementById(button.dataset.target);
        const direction = Number(button.dataset.direction);

        if (!row || !Number.isFinite(direction) || direction === 0) {
            return;
        }

        row.scrollBy({
            left: direction * row.clientWidth * 0.8,
            behavior: "smooth"
        });
    });
});

async function loadContinueWatching() {
    const container = document.querySelector("#continue-track");

    if (!container) {
        return;
    }

    container.replaceChildren();

    try {
        const results = await Promise.all(
            CONTINUE_WATCHING.map(async entry => {
                try {
                    const type = entry.mediaType === "tv" ? "tv" : "movie";

                    const media = await tmdb(`/${type}/${entry.id}`, {
                        language: TMDB_LANGUAGE
                    });

                    const withType = { ...media, media_type: type };

                    if (entry.upcoming) {
                        // Scheduled next episode drives the card:
                        // S/E, episode name, still, and the air badge.
                        const episode = withType.next_episode_to_air;

                        if (!episode?.air_date) {
                            return null;
                        }

                        const still = await fetchEpisodeBanner(
                            withType.id,
                            episode.season_number,
                            episode.episode_number,
                            episode.still_path
                        );

                        return {
                            media: withType,
                            upcoming: true,
                            episode,
                            airLabel: formatAirLabel(episode.air_date),
                            bannerPath: still || withType.backdrop_path || ""
                        };
                    }

                    // TV cards prefer the current episode's own banner.
                    const bannerPath = type === "tv"
                        ? await resolveEpisodeBanner(withType)
                        : "";

                    return {
                        media: withType,
                        progress: entry.progress,
                        bannerPath
                    };
                } catch (error) {
                    console.warn(
                        `Could not load Continue Watching item ${entry.id}:`,
                        error
                    );

                    return null;
                }
            })
        );

        const validItems = results.filter(Boolean);

        if (validItems.length === 0) {
            container.textContent = t("No Continue Watching titles available.");
            return;
        }

        validItems.forEach(({ media, progress, bannerPath, upcoming, episode, airLabel }, index) => {
            const card = createMediaCard(media, {
                progress,
                bannerPath,
                upcoming,
                episode,
                airLabel
            });

            card.style.animationDelay = `${index * 35}ms`;
            container.append(card);
            fitCardTitle(card);

            const fill = card.querySelector(".media-progress-fill");

            if (fill?.dataset.targetWidth) {
                // Two frames: paint the 0% state, then draw to target
                // so the width transition always runs.
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        fill.style.width = fill.dataset.targetWidth;
                    });
                });
            }
        });
    } catch (error) {
        console.error("Could not load Continue Watching titles:", error);
        container.textContent = t("Unable to load Continue Watching titles.");
    }
}

async function loadTrending() {
    const container = document.querySelector("#trending-track");

    if (!container) {
        return;
    }

    container.replaceChildren();

    try {
        const data = await tmdb("/trending/all/week", {
            language: TMDB_LANGUAGE
        });

        const trendingItems = (data.results || [])
            .filter(media =>
                ["movie", "tv"].includes(media.media_type) &&
                media.poster_path
            )
            .slice(0, 14);

        if (trendingItems.length === 0) {
            container.textContent = t("No trending titles available.");
            return;
        }

        trendingItems.forEach((media, index) => {
            const card = createMediaCard(media);

            card.style.animationDelay = `${index * 35}ms`;
            container.append(card);
            fitCardTitle(card);
        });
    } catch (error) {
        console.error("Could not load trending titles:", error);
        container.textContent = t("Unable to load trending titles.");
    }
}

// Mirrors the TMDB website's "new on streaming" discover preset:
// latest releases available on streaming in the configured region.
async function loadNewOnStreaming() {
    const container = document.querySelector("#new-track");

    if (!container) {
        return;
    }

    container.replaceChildren();

    try {
        const today = new Date().toISOString().slice(0, 10);

        const data = await tmdb("/discover/movie", {
            language: TMDB_LANGUAGE,
            sort_by: "primary_release_date.desc",
            include_adult: "false",
            include_video: "false",
            page: 1,
            "primary_release_date.lte": today,
            watch_region: WATCH_REGION,
            with_watch_monetization_types: "flatrate"
        });

        const newItems = (data.results || [])
            .filter(media => media.poster_path)
            .map(media => ({ ...media, media_type: "movie" }))
            .slice(0, 14);

        if (newItems.length === 0) {
            container.textContent = t("No new streaming titles available.");
            return;
        }

        newItems.forEach((media, index) => {
            const card = createMediaCard(media);

            card.style.animationDelay = `${index * 35}ms`;
            container.append(card);
            fitCardTitle(card);
        });
    } catch (error) {
        console.error("Could not load new streaming titles:", error);
        container.textContent = t("Unable to load new streaming titles.");
    }
}

function enableMouseDragScroll(row) {
    const track = row.querySelector(".media-track");

    if (!track) {
        console.warn("Missing .media-track inside", row);
        return;
    }

    let pointerId = null;
    let startX = 0;
    let latestX = 0;
    let startScrollLeft = 0;
    let maxScroll = 0;
    let dragging = false;
    let frameId = 0;
    let momentumFrame = 0;
    let suppressClickUntil = 0;
    let lastSamples = [];
    let lastFrameTime = 0;
    let velocity = 0;

    const MAX_RUBBER_BAND = 28;
    const RUBBER_RESISTANCE = 0.18;
    const FRICTION = 0.92;
    const EDGE_FRICTION = 0.72;
    const MIN_VELOCITY = 0.035; // px/ms
    const MAX_VELOCITY = 2.2;   // px/ms

    function setRubberBand(value) {
        track.style.transform = value
            ? `translate3d(${value}px, 0, 0)`
            : "";
    }

    function measureScrollRange() {
        maxScroll = Math.max(0, row.scrollWidth - row.clientWidth);
    }

    function samplePointer(x, time) {
        lastSamples.push({ x, time });
        // Use recent samples only, so release velocity reflects the final flick.
        lastSamples = lastSamples.filter(sample => time - sample.time <= 100);
        if (lastSamples.length > 6) lastSamples.shift();
    }

    function estimateVelocity() {
        if (lastSamples.length < 2) return 0;

        const first = lastSamples[0];
        const last = lastSamples[lastSamples.length - 1];
        const elapsed = last.time - first.time;
        if (elapsed <= 0) return 0;

        // Scroll direction is opposite to the pointer's horizontal direction.
        const estimate = -(last.x - first.x) / elapsed;
        return Math.max(-MAX_VELOCITY, Math.min(MAX_VELOCITY, estimate));
    }

    function updateDragPosition() {
        frameId = 0;
        if (!dragging) return;

        const desiredScroll = startScrollLeft - (latestX - startX);

        if (desiredScroll < 0) {
            row.scrollLeft = 0;
            setRubberBand(Math.min(MAX_RUBBER_BAND, -desiredScroll * RUBBER_RESISTANCE));
        } else if (desiredScroll > maxScroll) {
            row.scrollLeft = maxScroll;
            setRubberBand(-Math.min(MAX_RUBBER_BAND, (desiredScroll - maxScroll) * RUBBER_RESISTANCE));
        } else {
            row.scrollLeft = desiredScroll;
            setRubberBand(0);
        }
    }

    function stopMomentum() {
        if (momentumFrame) cancelAnimationFrame(momentumFrame);
        momentumFrame = 0;
        lastFrameTime = 0;
        velocity = 0;
    }

    function animateMomentum(now) {
        momentumFrame = 0;

        if (!lastFrameTime) lastFrameTime = now;
        const deltaTime = Math.min(32, now - lastFrameTime);
        lastFrameTime = now;

        const max = Math.max(0, row.scrollWidth - row.clientWidth);
        const next = row.scrollLeft + velocity * deltaTime;

        if (next <= 0 || next >= max) {
            row.scrollLeft = Math.max(0, Math.min(max, next));
            velocity *= Math.pow(EDGE_FRICTION, deltaTime / 16.667);
        } else {
            row.scrollLeft = next;
            velocity *= Math.pow(FRICTION, deltaTime / 16.667);
        }

        if (Math.abs(velocity) >= MIN_VELOCITY) {
            momentumFrame = requestAnimationFrame(animateMomentum);
        } else {
            stopMomentum();
        }
    }

    row.addEventListener("pointerdown", event => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;

        if (event.target.closest("button, a, input, select, textarea, [role='button']")) {
            return;
        }

        stopMomentum();
        measureScrollRange();

        pointerId = event.pointerId;
        startX = latestX = event.clientX;
        startScrollLeft = row.scrollLeft;
        lastSamples = [];
        samplePointer(startX, performance.now());
        dragging = false;

        row.classList.remove("is-springing");
        setRubberBand(0);
    });

    row.addEventListener("pointermove", event => {
        if (event.pointerId !== pointerId) return;

        latestX = event.clientX;
        samplePointer(latestX, performance.now());

        if (!dragging && Math.abs(latestX - startX) < 4) return;

        if (!dragging) {
            dragging = true;
            row.classList.add("is-dragging");
            row.setPointerCapture(event.pointerId);
        }

        event.preventDefault();

        // At most one scroll update per rendered frame.
        if (!frameId) frameId = requestAnimationFrame(updateDragPosition);
    });

    function finishDrag(event) {
        if (event.pointerId !== pointerId) return;

        const wasDragging = dragging;
        const releaseVelocity = wasDragging
            ? (() => {
                latestX = event.clientX;
                samplePointer(latestX, performance.now());

                if (frameId) cancelAnimationFrame(frameId);
                frameId = 0;

                // Apply the final scroll position before clearing the flag,
                // since updateDragPosition() early-returns when not dragging.
                const desiredScroll = startScrollLeft - (latestX - startX);

                if (desiredScroll < 0) {
                    row.scrollLeft = 0;
                } else if (desiredScroll > maxScroll) {
                    row.scrollLeft = maxScroll;
                } else {
                    row.scrollLeft = desiredScroll;
                }

                return estimateVelocity();
            })()
            : 0;

        pointerId = null;
        dragging = false;
        row.classList.remove("is-dragging");

        if (wasDragging) {
            suppressClickUntil = performance.now() + 250;

            // Animate the visual edge offset back to zero.
            row.classList.add("is-springing");
            setRubberBand(0);
        }

        try {
            if (row.hasPointerCapture(event.pointerId)) {
                row.releasePointerCapture(event.pointerId);
            }
        } catch {
            // Pointer was already released; nothing to clean up.
        }

        if (wasDragging && Math.abs(releaseVelocity) >= MIN_VELOCITY) {
            velocity = releaseVelocity;
            lastFrameTime = 0;
            momentumFrame = requestAnimationFrame(animateMomentum);
        }
    }

    row.addEventListener("pointerup", finishDrag);
    row.addEventListener("pointercancel", finishDrag);

    row.addEventListener("click", event => {
        if (performance.now() < suppressClickUntil) {
            event.preventDefault();
            event.stopPropagation();
            suppressClickUntil = 0;
        }
    }, true);

    row.addEventListener("dragstart", event => event.preventDefault());

    track.addEventListener("transitionend", event => {
        if (event.propertyName === "transform" && !dragging) {
            row.classList.remove("is-springing");
        }
    });
}
// Highlight the nav destination matching the URL hash with a filled
// icon. Defaults to home when the URL lists no known destination.
function syncNavSelection() {
    const links = document.querySelectorAll(
        ".nav-icons a[href^='#'], .nav-icons-bottom a[href^='#']"
    );
    const hash = window.location.hash || "#home";
    let matched = false;

    links.forEach(link => {
        if (link.getAttribute("href") === hash) {
            link.setAttribute("aria-current", "page");
            matched = true;
        } else {
            link.removeAttribute("aria-current");
        }
    });

    if (!matched) {
        document
            .querySelector(".nav-icons a[href='#home']")
            ?.setAttribute("aria-current", "page");
    }
}

window.addEventListener("hashchange", syncNavSelection);
syncNavSelection();

createCarouselDots();
showFeaturedMovie(0).then(loaded => {
    if (loaded) {
        startHeroAutoplay();
    }
});

document.querySelectorAll(".media-row").forEach(enableMouseDragScroll);

loadContinueWatching().catch(error => {
    console.error("Could not load Continue Watching titles:", error);
});
loadTrending().catch(error => {
    console.error("Could not load trending titles:", error);
});
loadNewOnStreaming().catch(error => {
    console.error("Could not load new streaming titles:", error);
});

// Re-fit titles once webfonts arrive, since the squeeze is measured
// against rendered text metrics.
if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
        document.querySelectorAll(".media-card").forEach(fitCardTitle);
        fitNavLabels();
    });
}

fitNavLabels();

// M3 fade-through bookkeeping for page-view switches.
const VIEW_FADE_OUT_MS = 100;
let viewSwitchTimer = 0;

function navigateToCurrentView() {
    const requestedRoute = window.location.hash.slice(1) || "home";

    const views = document.querySelectorAll(".page-view");

    const matchingView = [...views].find(
        view => view.id === requestedRoute
    );

    const activeRoute = matchingView ? requestedRoute : "home";

    const currentView =
        [...views].find(view => !view.hidden && !view.classList.contains("view-leaving")) ||
        [...views].find(view => !view.hidden);
    const activeView = [...views].find(view => view.id === activeRoute);
    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    window.clearTimeout(viewSwitchTimer);

    if (currentView && activeView && currentView !== activeView && !reduceMotion) {
        // M3 fade-through: the outgoing page leaves first, the
        // incoming page follows after it. Views left over from an
        // interrupted switch are settled immediately.
        views.forEach(view => {
            if (view !== currentView && view !== activeView) {
                view.hidden = true;
                view.classList.remove("view-leaving", "view-entering");
            }
        });

        currentView.classList.remove("view-entering");
        currentView.classList.add("view-leaving");

        activeView.hidden = false;
        activeView.classList.remove("view-leaving");
        activeView.classList.add("view-entering");

        viewSwitchTimer = window.setTimeout(() => {
            currentView.hidden = true;
            currentView.classList.remove("view-leaving");
        }, VIEW_FADE_OUT_MS);
    } else {
        // Display the selected page and hide the rest.
        views.forEach(view => {
            view.hidden = view.id !== activeRoute;
            view.classList.remove("view-leaving", "view-entering");
        });
    }

    updateHeroScrollEffect();

    // Fresh menu, full pill.
    document.querySelector(".sidebar")?.classList.remove("is-compact");
    lastScrollY = window.scrollY;
    navTravel = 0;
    navLastDir = 0;

    if (activeRoute === "search") {
        document.querySelector("#search-input")?.focus({ preventScroll: true });

        // Discover catalog lives inside the search view now; boot it
        // lazily on first visit. Init itself runs only once.
        queueMicrotask(() => initDiscoverView());
    }

    if (activeRoute === "library") {
        queueMicrotask(renderLibrary);
    }

    // Update the active navigation link for accessibility.
    const navigationLinks = document.querySelectorAll(
        ".nav-icons a[href^='#'], .nav-icons-bottom a[href^='#']"
    );

    navigationLinks.forEach(link => {
        if (link.getAttribute("href") === `#${activeRoute}`) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    // Correct invalid routes instead of leaving a dead fragment.
    if (!matchingView && requestedRoute !== "home") {
        window.location.hash = "home";
    }
}

// Dynamic pill: minimize the mobile nav after sustained scrolling down,
// restore it on sustained scroll up. Thresholds accumulate travel in one
// direction (resetting on reversal) so scroll jitter never restarts the
// 220ms transitions mid-flight. CSS scopes the effect to the ≤768px bar.
let lastScrollY = window.scrollY;
let navCompactRaf = 0;
let navTravel = 0;
let navLastDir = 0;
const featuredHero = document.querySelector("#featured-hero");
const heroMotionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

function updateHeroScrollEffect(scrollY = window.scrollY) {
    if (!featuredHero) {
        return;
    }

    const homeView = featuredHero.closest(".page-view");
    const effectDistance = Math.max(featuredHero.offsetHeight * 0.75, 1);
    const progress = !homeView?.hidden && !heroMotionPreference.matches
        ? Math.min(Math.max(scrollY / effectDistance, 0), 1)
        : 0;

    featuredHero.style.setProperty(
        "--hero-scroll-scale",
        (1 + progress * 0.12).toFixed(3)
    );
    featuredHero.style.setProperty(
        "--hero-scroll-offset",
        `${(progress * 6).toFixed(2)}%`
    );
}

heroMotionPreference.addEventListener("change", () => updateHeroScrollEffect());

function updateNavCompact() {
    navCompactRaf = 0;
    updateHeroScrollEffect();

    const sidebar = document.querySelector(".sidebar");

    if (!sidebar) {
        return;
    }

    const y = window.scrollY;
    const delta = y - lastScrollY;
    lastScrollY = y;

    if (Math.abs(delta) < 1) {
        return;
    }

    const dir = delta > 0 ? 1 : -1;
    navTravel = dir === navLastDir ? navTravel + Math.abs(delta) : Math.abs(delta);
    navLastDir = dir;

    const compact = sidebar.classList.contains("is-compact");

    if (!compact && dir > 0 && y > 24 && navTravel >= 24) {
        sidebar.classList.add("is-compact");
        navTravel = 0;
    } else if (compact && ((dir < 0 && navTravel >= 8) || y <= 24)) {
        sidebar.classList.remove("is-compact");
        navTravel = 0;
    }
}

window.addEventListener("scroll", () => {
    if (!navCompactRaf) {
        navCompactRaf = requestAnimationFrame(updateNavCompact);
    }
}, { passive: true });

window.addEventListener("resize", () => updateHeroScrollEffect(), { passive: true });

window.addEventListener("hashchange", navigateToCurrentView);

bindLibraryControls();
navigateToCurrentView();

const searchInput = document.querySelector("#search-input");
const searchStatus = document.querySelector("#search-status");
const searchClear = document.querySelector("#search-clear");

// Discover catalog (lives inside the search view): live TMDB catalog with
// mood, genre, and language filters plus a weekly spotlight. Boots lazily on first
// visit so home loads cost nothing extra.
const discoverRoot = document.querySelector("#discover-browse");
const discoverGrid = document.querySelector("#catalog-grid");

let discoverBooted = false;
let discoverGenreNames = null;
let discoverGenreNamesPromise = null;
let movieBrowseGenreNames = new Map();

function discoverGenreName(id) {
    return discoverGenreNames?.get(Number(id)) || "";
}

async function loadDiscoverGenreNames() {
    if (discoverGenreNamesPromise) {
        return discoverGenreNamesPromise;
    }

    discoverGenreNames = new Map();
    discoverGenreNamesPromise = (async () => {
        try {
            const movies = await tmdb("/genre/movie/list", { language: TMDB_LANGUAGE });

            movieBrowseGenreNames = new Map(
                (movies.genres || [])
                    .filter(genre => Number.isInteger(Number(genre.id)) && genre.name)
                    .map(genre => [Number(genre.id), String(genre.name)])
            );
            for (const genre of movies.genres || []) {
                if (!discoverGenreNames.has(genre.id)) {
                    discoverGenreNames.set(genre.id, genre.name);
                }
            }
        } catch (error) {
            console.error("Could not load TMDB genre names:", error);
        }

        return discoverGenreNames;
    })();

    return discoverGenreNamesPromise;
}

function createDiscoverCard(media) {
    const typeLabel = "Movie";
    const title = media.title || "Untitled";
    const releaseDate = media.release_date || "";
    const year = releaseDate.slice(0, 4) || "—";
    const rawRating = Number(media.vote_average);
    const rating = Number.isFinite(rawRating) && rawRating > 0
        ? rawRating.toFixed(1)
        : "Unrated";
    const genreName = discoverGenreName(media.genre_ids?.[0]) || typeLabel;

    const card = document.createElement("article");
    card.className = "movie-card";
    card.dataset.title = title;

    const posterWrap = document.createElement("div");
    posterWrap.className = "poster-wrap";

    if (media.poster_path) {
        const image = document.createElement("img");
        image.src = imageUrl(media.poster_path, DISCOVER_POSTER_SIZE);
        image.alt = t("{title} poster", { title });
        image.loading = "lazy";
        image.decoding = "async";
        posterWrap.append(image);
    }

    const info = document.createElement("div");
    info.className = "movie-info";

    const titleRow = document.createElement("div");
    titleRow.className = "movie-title-row";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const ratingBadge = document.createElement("span");
    ratingBadge.className = "rating";
    if (rating === "Unrated") {
        ratingBadge.textContent = rating;
        ratingBadge.setAttribute("aria-label", "Not rated");
    } else {
        ratingBadge.append(createStarIcon(), ` ${rating}`);
    }

    const metadata = document.createElement("p");
    metadata.textContent = `${year} • ${t(typeLabel)} `;

    const genreLabel = document.createElement("span");
    genreLabel.className = "genre-label";
    genreLabel.textContent = genreName;
    metadata.append(genreLabel);

    titleRow.append(heading, ratingBadge);
    info.append(titleRow, metadata);
    card.append(posterWrap, info);

    return card;
}

// Remembered so a viewport-class change can swap the spotlight
// artwork without another TMDB request.
let spotlightBackdropPath = "";
let spotlightLogoPath = "";

function updateSpotlightArtwork() {
    const image = discoverRoot?.querySelector("#spotlight-image");
    const logo = discoverRoot?.querySelector("#spotlight-logo");

    if (image && spotlightBackdropPath) {
        image.src = imageUrl(spotlightBackdropPath, backdropSize());
    }

    if (logo && spotlightLogoPath) {
        logo.src = imageUrl(spotlightLogoPath, logoSize());
    }
}

async function loadDiscoverSpotlight() {
    const image = discoverRoot.querySelector("#spotlight-image");
    const meta = discoverRoot.querySelector("#spotlight-meta");
    const logo = discoverRoot.querySelector("#spotlight-logo");
    const title = discoverRoot.querySelector("#spotlight-title");
    const description = discoverRoot.querySelector("#spotlight-description");
    const rating = discoverRoot.querySelector("#spotlight-rating");

    if (!image || !meta || !title || !description || !rating) {
        return;
    }

    try {
        const data = await tmdb("/trending/all/week", { language: TMDB_LANGUAGE });
        const pick = (data.results || []).find(media =>
            ["movie", "tv"].includes(media.media_type) && media.backdrop_path
        );

        if (!pick) {
            title.textContent = t("Spotlight unavailable");
            description.textContent = t("TMDB returned no spotlight pick this week.");
            return;
        }

        await loadDiscoverGenreNames();

        const pickTitle = pick.title || pick.name || t("Untitled");
        const year = (pick.release_date || pick.first_air_date || "").slice(0, 4) || "—";
        const kind = pick.media_type === "tv" ? "TV" : "MOVIE";
        const mood = (discoverGenreName(pick.genre_ids?.[0]) || kind).toUpperCase();

        spotlightBackdropPath = pick.backdrop_path;
        image.src = imageUrl(spotlightBackdropPath, backdropSize());
        image.alt = "";
        meta.textContent = t("FEATURED PICK • {year} • {mood}", { year, mood });

        // Text title first so there is always a fallback, then swap in
        // the TMDB-served logo when one is available.
        title.textContent = pickTitle;
        title.hidden = false;

        if (logo) {
            logo.hidden = true;
            logo.removeAttribute("src");
            logo.alt = "";
            logo.onerror = null;
        }

        const mediaType = pick.media_type === "tv" ? "tv" : "movie";

        tmdb(`/${mediaType}/${pick.id}`, {
            language: TMDB_LANGUAGE,
            append_to_response: "images",
            include_image_language: "en,null"
        }).then(details => {
            const logos = details?.images?.logos || [];
            const selectedLogo =
                logos.find(item => item.iso_639_1 === "en") ||
                logos.find(item => item.iso_639_1 === null) ||
                logos[0];

            if (selectedLogo?.file_path && logo) {
                spotlightLogoPath = selectedLogo.file_path;
                logo.src = imageUrl(spotlightLogoPath, logoSize());
                logo.alt = t("{title} logo", { title: pickTitle });
                logo.hidden = false;
                title.hidden = true;

                logo.onerror = () => {
                    logo.hidden = true;
                    title.hidden = false;
                };
            }
        }).catch(() => {
            // Logo is progressive enhancement; the text title stays.
        });

        const overview = (pick.overview || "").trim();
        description.textContent = overview.length > 160
            ? `${overview.slice(0, 160).trimEnd()}…`
            : overview || t("No synopsis available yet.");

        const score = Number(pick.vote_average || 0).toFixed(1);
        rating.textContent = "";
        rating.append(createStarIcon(), " ", Object.assign(document.createElement("b"), { textContent: score }), " / 10");
    } catch (error) {
        console.error("Could not load the discover spotlight:", error);
        title.textContent = t("Spotlight unavailable");
        description.textContent = t("Unable to reach TMDB right now.");
    }
}

function initDiscoverView() {
    if (discoverBooted || !discoverRoot || !discoverGrid) {
        return;
    }

    discoverBooted = true;
    initFilteredDiscoverView();
}

const DEFAULT_MOVIE_BROWSE_STATE = Object.freeze({
    query: "",
    genre: "",
    language: "",
    year: "",
    rating: 0,
    sort: "popularity.desc",
    page: 1
});
const MOVIE_BROWSE_SORTS = new Set([
    "popularity.desc",
    "popularity.asc",
    "vote_average.desc",
    "vote_average.asc",
    "primary_release_date.desc",
    "primary_release_date.asc",
    "title.asc",
    "title.desc"
]);
const movieBrowseCache = new Map();
let movieBrowseState = readMovieBrowseState();
let movieBrowseRequestId = 0;
let movieLanguageNames = new Map();
let movieLanguageRequest = null;
let movieBrowseDebounce = 0;
let filteredBrowseBooted = false;

function readMovieBrowseState() {
    const params = new URLSearchParams(window.location.search);
    const currentYear = new Date().getFullYear();
    const year = Number(params.get("year"));
    const rating = Number(params.get("rating"));
    const page = Number(params.get("page"));
    const sort = params.get("sort") || DEFAULT_MOVIE_BROWSE_STATE.sort;
    const genre = params.get("genre") || "";
    const language = params.get("language") || "";

    return {
        query: (params.get("q") || "").trim().slice(0, 200),
        genre: /^\d+$/.test(genre) ? genre : "",
        language: /^[a-z]{2}$/.test(language) ? language : "",
        year: Number.isInteger(year) && year >= 1900 && year <= currentYear
            ? String(year)
            : "",
        rating: Number.isFinite(rating) && rating >= 0 && rating <= 10
            ? Math.round(rating * 2) / 2
            : 0,
        sort: MOVIE_BROWSE_SORTS.has(sort) ? sort : DEFAULT_MOVIE_BROWSE_STATE.sort,
        page: Number.isInteger(page) && page >= 1 ? Math.min(page, 500) : 1
    };
}

function writeMovieBrowseUrl(replace = false) {
    const url = new URL(window.location.href);
    const values = {
        q: movieBrowseState.query,
        genre: movieBrowseState.genre,
        language: movieBrowseState.language,
        year: movieBrowseState.year,
        rating: movieBrowseState.rating ? String(movieBrowseState.rating) : "",
        sort: movieBrowseState.sort === DEFAULT_MOVIE_BROWSE_STATE.sort
            ? ""
            : movieBrowseState.sort,
        page: movieBrowseState.page > 1 ? String(movieBrowseState.page) : ""
    };

    for (const [key, value] of Object.entries(values)) {
        if (value) {
            url.searchParams.set(key, value);
        } else {
            url.searchParams.delete(key);
        }
    }

    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    if (nextUrl === `${window.location.pathname}${window.location.search}${window.location.hash}`) {
        return;
    }

    window.history[replace ? "replaceState" : "pushState"](
        window.history.state,
        "",
        nextUrl
    );
}

function addBrowseOption(select, value, label) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.append(option);
}

async function loadMovieLanguageOptions() {
    const select = discoverRoot.querySelector("#filter-language");

    if (!movieLanguageRequest) {
        movieLanguageRequest = tmdb("/configuration/languages")
            .then(languages => {
                const entries = Array.isArray(languages) ? languages : [];
                movieLanguageNames = new Map(
                    entries
                        .filter(item => /^[a-z]{2}$/.test(item.iso_639_1 || ""))
                        .map(item => [
                            item.iso_639_1,
                            String(item.english_name || item.name || item.iso_639_1)
                        ])
                        .sort((left, right) => left[1].localeCompare(right[1]))
                );
                select.replaceChildren();
                addBrowseOption(select, "", "All languages");
                for (const [code, name] of movieLanguageNames) {
                    addBrowseOption(select, code, name);
                }

                if (
                    movieBrowseState.language &&
                    !movieLanguageNames.has(movieBrowseState.language)
                ) {
                    movieBrowseState = { ...movieBrowseState, language: "", page: 1 };
                    writeMovieBrowseUrl(true);
                }
            })
            .catch(error => {
                console.error("Could not load TMDB language metadata:", error);
                select.disabled = true;
                select.replaceChildren();
                addBrowseOption(select, "", "Languages unavailable");
            });
    }

    return movieLanguageRequest;
}

function loadMovieGenreOptions() {
    const select = discoverRoot.querySelector("#filter-genre");

    return loadDiscoverGenreNames().then(() => {
        select.replaceChildren();
        addBrowseOption(select, "", "All genres");

        if (movieBrowseGenreNames.size === 0) {
            select.disabled = true;
            select.replaceChildren();
            addBrowseOption(select, "", "Genres unavailable");
            return;
        }

        for (const [id, name] of movieBrowseGenreNames) {
            addBrowseOption(select, String(id), name);
        }

        if (
            movieBrowseState.genre &&
            !movieBrowseGenreNames.has(Number(movieBrowseState.genre))
        ) {
            movieBrowseState = { ...movieBrowseState, genre: "", page: 1 };
            writeMovieBrowseUrl(true);
        }
    });
}

function syncMovieBrowseControls() {
    const input = document.querySelector("#search-input");
    const clearButton = document.querySelector("#search-clear");
    const filterRating = discoverRoot.querySelector("#filter-rating");
    const searching = Boolean(movieBrowseState.query);

    input.value = movieBrowseState.query;
    clearButton.hidden = !movieBrowseState.query;
    discoverRoot.querySelector("#filter-genre").value = movieBrowseState.genre;
    discoverRoot.querySelector("#filter-language").value = movieBrowseState.language;
    discoverRoot.querySelector("#filter-year").value = movieBrowseState.year;
    filterRating.value = String(movieBrowseState.rating);
    discoverRoot.querySelector("#sort-order").value = movieBrowseState.sort;
    discoverRoot.querySelector("#rating-value").textContent = movieBrowseState.rating
        ? `${movieBrowseState.rating.toFixed(1)}+`
        : "Any";
    discoverRoot.classList.toggle("is-searching", searching);
    discoverRoot.querySelector("#catalog-heading").textContent = searching
        ? "Search results"
        : "Browse movies";
    discoverRoot.querySelector("#search-filter-note").hidden = !searching;
    searchStatus.hidden = !searching;
    if (!searching) {
        searchStatus.textContent = "";
    }

    renderMovieBrowseChips();
}

function renderMovieBrowseChips() {
    const container = discoverRoot.querySelector("#active-filters");
    const badge = discoverRoot.querySelector("#active-filter-count");
    const clearAll = discoverRoot.querySelector("#clear-all-filters");
    const filters = [];

    if (movieBrowseState.genre) {
        filters.push({
            key: "genre",
            label: `Genre: ${discoverGenreName(movieBrowseState.genre) || "Selected"}`
        });
    }
    if (movieBrowseState.language) {
        filters.push({
            key: "language",
            label: `Language: ${movieLanguageNames.get(movieBrowseState.language) || movieBrowseState.language}`
        });
    }
    if (movieBrowseState.year) {
        filters.push({ key: "year", label: `Year: ${movieBrowseState.year}` });
    }
    if (movieBrowseState.rating) {
        filters.push({
            key: "rating",
            label: `Rating: ${movieBrowseState.rating.toFixed(1)}+`
        });
    }

    container.replaceChildren();
    for (const filter of filters) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "active-filter";
        chip.dataset.clearFilter = filter.key;
        chip.setAttribute("aria-label", `Remove ${filter.label} filter`);
        chip.append(filter.label);

        const icon = document.createElement("span");
        icon.className = "material-symbols-rounded";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = "close";
        chip.append(icon);
        container.append(chip);
    }

    badge.textContent = String(filters.length);
    badge.hidden = filters.length === 0;
    clearAll.disabled =
        filters.length === 0 &&
        !movieBrowseState.query &&
        movieBrowseState.sort === DEFAULT_MOVIE_BROWSE_STATE.sort;
}

function updateMoviePagination(totalPages) {
    discoverRoot.querySelector("#page-status").textContent =
        `Page ${movieBrowseState.page} of ${totalPages}`;
    discoverRoot.querySelector("#previous-page").disabled = movieBrowseState.page <= 1;
    discoverRoot.querySelector("#next-page").disabled = movieBrowseState.page >= totalPages;
}

function filterAndSortSearchPage(results) {
    const matching = results.filter(media => {
        if (
            movieBrowseState.genre &&
            !(media.genre_ids || []).includes(Number(movieBrowseState.genre))
        ) {
            return false;
        }
        if (
            movieBrowseState.language &&
            media.original_language !== movieBrowseState.language
        ) {
            return false;
        }
        if (
            movieBrowseState.year &&
            !(media.release_date || "").startsWith(`${movieBrowseState.year}-`)
        ) {
            return false;
        }

        const rating = Number(media.vote_average);
        return !movieBrowseState.rating ||
            (Number.isFinite(rating) && rating > 0 && rating >= movieBrowseState.rating);
    });
    const [field, direction] = movieBrowseState.sort.split(".");
    const multiplier = direction === "asc" ? 1 : -1;

    return matching.sort((left, right) => {
        let leftValue;
        let rightValue;

        if (field === "title") {
            return (left.title || "").localeCompare(right.title || "") * multiplier;
        }
        if (field === "primary_release_date") {
            leftValue = left.release_date || "";
            rightValue = right.release_date || "";
        } else {
            leftValue = Number(left[field]) || 0;
            rightValue = Number(right[field]) || 0;
        }

        if (!leftValue && rightValue) {
            return 1;
        }
        if (leftValue && !rightValue) {
            return -1;
        }
        return (leftValue > rightValue ? 1 : leftValue < rightValue ? -1 : 0) * multiplier;
    });
}

function getCachedMovieBrowseResults(endpoint, params) {
    const query = new URLSearchParams(
        Object.entries(params).map(([key, value]) => [key, String(value)])
    ).toString();
    const key = `${endpoint}?${query}`;

    if (movieBrowseCache.has(key)) {
        return movieBrowseCache.get(key);
    }

    const request = tmdb(endpoint, params).then(data => {
        movieBrowseCache.set(key, Promise.resolve(data));
        while (movieBrowseCache.size > 40) {
            movieBrowseCache.delete(movieBrowseCache.keys().next().value);
        }
        return data;
    }).catch(error => {
        movieBrowseCache.delete(key);
        throw error;
    });

    movieBrowseCache.set(key, request);
    return request;
}

async function loadMovieBrowseResults() {
    const grid = discoverRoot.querySelector("#catalog-grid");
    const count = discoverRoot.querySelector("#result-count");
    const empty = discoverRoot.querySelector("#empty-state");
    const errorMessage = discoverRoot.querySelector("#results-error");
    const requestId = ++movieBrowseRequestId;

    grid.replaceChildren();
    grid.setAttribute("aria-busy", "true");
    empty.hidden = true;
    errorMessage.hidden = true;
    count.textContent = "Loading movies…";
    if (movieBrowseState.query) {
        searchStatus.hidden = false;
        searchStatus.textContent = `Searching for “${movieBrowseState.query}”…`;
    }

    try {
        await Promise.all([loadMovieGenreOptions(), loadMovieLanguageOptions()]);
        if (requestId !== movieBrowseRequestId) {
            return;
        }
        syncMovieBrowseControls();

        const params = {
            language: TMDB_LANGUAGE,
            page: movieBrowseState.page,
            include_adult: "false"
        };
        let endpoint;

        if (movieBrowseState.query) {
            endpoint = "/search/movie";
            params.query = movieBrowseState.query;
            if (movieBrowseState.year) {
                params.primary_release_year = movieBrowseState.year;
            }
        } else {
            endpoint = "/discover/movie";
            params.sort_by = movieBrowseState.sort;
            if (movieBrowseState.genre) {
                params.with_genres = movieBrowseState.genre;
            }
            if (movieBrowseState.language) {
                params.with_original_language = movieBrowseState.language;
            }
            if (movieBrowseState.year) {
                params["primary_release_date.gte"] = `${movieBrowseState.year}-01-01`;
                params["primary_release_date.lte"] = `${movieBrowseState.year}-12-31`;
            }
            if (movieBrowseState.rating > 0) {
                params["vote_average.gte"] = movieBrowseState.rating;
                params["vote_count.gte"] = 1;
            }
        }

        const data = await getCachedMovieBrowseResults(endpoint, params);
        if (requestId !== movieBrowseRequestId) {
            return;
        }

        const totalPages = Math.max(
            1,
            Math.min(500, Math.floor(Number(data.total_pages) || 1))
        );
        if (movieBrowseState.page > totalPages) {
            movieBrowseState = { ...movieBrowseState, page: totalPages };
            writeMovieBrowseUrl(true);
            syncMovieBrowseControls();
            await loadMovieBrowseResults();
            return;
        }

        const pageResults = Array.isArray(data.results) ? data.results : [];
        const results = movieBrowseState.query
            ? filterAndSortSearchPage(pageResults)
            : pageResults;

        results.forEach((media, index) => {
            const card = createDiscoverCard(media);
            card.style.animationDelay = `${index * 35}ms`;
            grid.append(card);
        });

        grid.setAttribute("aria-busy", "false");
        count.textContent = movieBrowseState.query
            ? `${results.length} matches on this page`
            : `${results.length} ${results.length === 1 ? "movie" : "movies"}`;
        updateMoviePagination(totalPages);
        empty.hidden = results.length !== 0;
        discoverRoot.querySelector("#empty-state-title").textContent =
            movieBrowseState.query ? "No matching movies on this page" : "No movies found";
        discoverRoot.querySelector("#empty-state-message").textContent =
            movieBrowseState.query
                ? "Try another title or adjust the filters. Search filters apply to each page of title matches."
                : "Try changing your filters to find movies.";

        if (movieBrowseState.query) {
            searchStatus.textContent =
                `Showing ${results.length} matching ${results.length === 1 ? "movie" : "movies"} on page ${movieBrowseState.page} of ${totalPages}.`;
            discoverRoot.querySelector("#search-filter-note").hidden = false;
        } else {
            discoverRoot.querySelector("#search-filter-note").hidden = true;
        }
    } catch (error) {
        if (requestId !== movieBrowseRequestId) {
            return;
        }

        console.error("Could not load movie results:", error);
        grid.setAttribute("aria-busy", "false");
        count.textContent = "Unable to load movies.";
        errorMessage.textContent =
            "Movie results could not be loaded. Check your connection and try again.";
        errorMessage.hidden = false;
        empty.hidden = true;
        discoverRoot.querySelector("#page-status").textContent = "Pages unavailable";
        discoverRoot.querySelector("#previous-page").disabled = true;
        discoverRoot.querySelector("#next-page").disabled = true;
        if (movieBrowseState.query) {
            searchStatus.textContent = "Unable to search right now. Try again.";
        }
    }
}

function updateMovieBrowseState(changes, replace = false) {
    clearTimeout(movieBrowseDebounce);
    movieBrowseState = { ...movieBrowseState, ...changes };
    writeMovieBrowseUrl(replace);
    syncMovieBrowseControls();
    loadMovieBrowseResults();
}

function restoreMovieBrowseFromUrl() {
    clearTimeout(movieBrowseDebounce);
    const nextState = readMovieBrowseState();
    if (JSON.stringify(nextState) === JSON.stringify(movieBrowseState)) {
        return;
    }
    movieBrowseState = nextState;
    syncMovieBrowseControls();
    loadMovieBrowseResults();
}

function initFilteredDiscoverView() {
    if (filteredBrowseBooted) {
        return;
    }
    filteredBrowseBooted = true;

    const genre = discoverRoot.querySelector("#filter-genre");
    const language = discoverRoot.querySelector("#filter-language");
    const year = discoverRoot.querySelector("#filter-year");
    const rating = discoverRoot.querySelector("#filter-rating");
    const sort = discoverRoot.querySelector("#sort-order");
    const search = document.querySelector("#search-input");
    const searchClearButton = document.querySelector("#search-clear");
    const currentYear = new Date().getFullYear();

    for (let releaseYear = currentYear; releaseYear >= 1900; releaseYear -= 1) {
        addBrowseOption(year, String(releaseYear), String(releaseYear));
    }
    syncMovieBrowseControls();

    const filterChanged = key => event => {
        updateMovieBrowseState({ [key]: event.currentTarget.value, page: 1 });
    };
    genre.addEventListener("change", filterChanged("genre"));
    language.addEventListener("change", filterChanged("language"));
    year.addEventListener("change", filterChanged("year"));
    sort.addEventListener("change", filterChanged("sort"));
    rating.addEventListener("input", () => {
        discoverRoot.querySelector("#rating-value").textContent =
            Number(rating.value) > 0 ? `${Number(rating.value).toFixed(1)}+` : "Any";
    });
    rating.addEventListener("change", () => {
        updateMovieBrowseState({ rating: Number(rating.value), page: 1 });
    });

    const filterToggle = discoverRoot.querySelector("#filters-toggle");
    const filterPanel = discoverRoot.querySelector("#filter-panel");
    const filterToggleBreakpoint = window.matchMedia("(max-width: 900px)");
    const syncFilterPanel = () => {
        const requiresToggle = filterToggleBreakpoint.matches;
        filterToggle.hidden = !requiresToggle;
        filterToggle.setAttribute("aria-expanded", String(!requiresToggle));
        filterPanel.classList.toggle("is-open", !requiresToggle);
    };
    syncFilterPanel();
    filterToggleBreakpoint.addEventListener("change", syncFilterPanel);
    filterToggle.addEventListener("click", () => {
        const open = filterToggle.getAttribute("aria-expanded") !== "true";
        filterToggle.setAttribute("aria-expanded", String(open));
        filterPanel.classList.toggle("is-open", open);
    });
    discoverRoot.querySelector("#active-filters").addEventListener("click", event => {
        const chip = event.target.closest("[data-clear-filter]");
        if (chip) {
            const key = chip.dataset.clearFilter;
            updateMovieBrowseState({ [key]: key === "rating" ? 0 : "", page: 1 });
        }
    });

    const clearAll = () => updateMovieBrowseState({ ...DEFAULT_MOVIE_BROWSE_STATE });
    discoverRoot.querySelector("#clear-all-filters").addEventListener("click", clearAll);
    discoverRoot.querySelector("#reset-filters").addEventListener("click", clearAll);
    discoverRoot.querySelector("#previous-page").addEventListener("click", () => {
        if (movieBrowseState.page > 1) {
            updateMovieBrowseState({ page: movieBrowseState.page - 1 });
        }
    });
    discoverRoot.querySelector("#next-page").addEventListener("click", () => {
        updateMovieBrowseState({ page: movieBrowseState.page + 1 });
    });

    search.addEventListener("input", () => {
        clearTimeout(movieBrowseDebounce);
        searchClearButton.hidden = !search.value;
        movieBrowseRequestId += 1;
        movieBrowseDebounce = window.setTimeout(() => {
            const query = search.value.trim().slice(0, 200);
            if (query !== movieBrowseState.query) {
                updateMovieBrowseState({ query, page: 1 });
            }
        }, 350);
    });
    search.addEventListener("keydown", event => {
        if (event.key === "Escape" && search.value) {
            event.preventDefault();
            search.value = "";
            updateMovieBrowseState({ query: "", page: 1 });
        } else if (event.key === "Enter") {
            clearTimeout(movieBrowseDebounce);
            const query = search.value.trim().slice(0, 200);
            if (query !== movieBrowseState.query) {
                updateMovieBrowseState({ query, page: 1 });
            }
        }
    });
    searchClearButton.addEventListener("click", () => {
        search.value = "";
        updateMovieBrowseState({ query: "", page: 1 });
        search.focus();
    });
    discoverRoot.querySelector("#spotlight-browse").addEventListener("click", () => {
        updateMovieBrowseState({ query: "", genre: "878", page: 1 });
    });

    window.addEventListener("popstate", restoreMovieBrowseFromUrl);
    loadDiscoverSpotlight();
    loadMovieBrowseResults();
}

// Keep artwork in step with the viewport class: crossing the mobile
// breakpoint in either direction re-renders the active hero and swaps
// the spotlight artwork so both re-fetch at the right size. Other
// artwork picks up its size lazily on the next render.
mobileMedia.addEventListener("change", () => {
    const movie = featuredCache.get(currentFeaturedIndex);

    if (movie) {
        renderFeaturedMovie(movie, FEATURED_MOVIES[currentFeaturedIndex]);
    }

    updateSpotlightArtwork();
});
