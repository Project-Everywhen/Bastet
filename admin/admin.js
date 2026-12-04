// Bastet Admin — self-contained catalogue management prototype.
// Demo authentication and sample data only. No backend, no real
// credentials, and no claims of security. The catalogue persists in
// localStorage; the signed-in flag lives in sessionStorage.

const DEMO_EMAIL = "admin@bastet.demo";
const DEMO_PASSWORD = "bastet2026";
const SESSION_KEY = "bastet-admin-session";
const STORAGE_KEY = "bastet-admin-catalogue-v1";
const FEATURED_KEY = "bastet-admin-featured-v1";
const AUDIT_KEY = "bastet-admin-audit-v1";
const SYNC_FEATURED_KEY = "bastet-featured-v1";
const TMDB_TOKEN_KEY = "bastet-admin-tmdb-token";
const DEFAULT_FEATURED_IDS = ["sample-07", "sample-01", "sample-04"];
const MAX_IMAGE_BYTES = 300 * 1024;
const TMDB_API_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/";

const MIN_YEAR = 1888;
const CURRENT_YEAR = new Date().getFullYear();
const MAX_YEAR = CURRENT_YEAR + 5;

const GENRES = [
    "Action",
    "Adventure",
    "Animation",
    "Comedy",
    "Crime",
    "Documentary",
    "Drama",
    "Fantasy",
    "Horror",
    "Mystery",
    "Romance",
    "Sci-Fi",
    "Thriller",
    "Western"
];

const STATUS_LABELS = {
    published: "Published",
    review: "In review",
    draft: "Draft"
};

const MEDIA_LABELS = {
    movie: "Movie",
    tv: "TV show"
};

const FLAG_LABELS = {
    inappropriate: "Inappropriate",
    duplicate: "Duplicate",
    spam: "Spam",
    copyright: "Copyright"
};

const AUDIT_ACTION_LABELS = {
    approve: "Approved",
    reject: "Rejected",
    flag: "Flagged",
    status: "Status changed",
    import: "Imported"
};

const CERTIFICATIONS = [
    "",
    "G",
    "PG",
    "PG-13",
    "R",
    "NC-17",
    "U",
    "12",
    "15",
    "18",
    "TV-G",
    "TV-PG",
    "TV-14",
    "TV-MA"
];

// Clearly fictional sample titles. These are demo records, not TMDB
// entries; a real integration would key on TMDB ID + media type.
const SEED_TITLES = [
    {
        id: "sample-01",
        title: "The Quiet Orbit",
        year: 2025,
        genre: "Sci-Fi",
        mediaType: "movie",
        status: "published",
        rating: 8.2,
        synopsis: "A salvage pilot follows a silent signal into the outer dark.",
        addedAt: "2026-10-28T09:15:00.000Z",
        updatedAt: "2026-11-18T14:20:00.000Z"
    },
    {
        id: "sample-02",
        title: "Neon Harbor",
        year: 2024,
        genre: "Crime",
        mediaType: "tv",
        status: "published",
        rating: 7.9,
        synopsis: "A night-shift detective works the waterfront's strangest cases.",
        addedAt: "2026-09-14T11:05:00.000Z",
        updatedAt: "2026-11-10T08:40:00.000Z"
    },
    {
        id: "sample-03",
        title: "Paper Moons",
        year: 2023,
        genre: "Drama",
        mediaType: "movie",
        status: "published",
        rating: 7.4,
        synopsis: "Two estranged siblings rebuild a family theatre one last time.",
        addedAt: "2026-08-02T16:30:00.000Z",
        updatedAt: "2026-10-21T12:10:00.000Z"
    },
    {
        id: "sample-04",
        title: "Signal Fires",
        year: 2026,
        genre: "Thriller",
        mediaType: "tv",
        status: "review",
        rating: 8.5,
        synopsis: "A coastal town receives messages from a ship that never sailed.",
        addedAt: "2026-11-20T10:00:00.000Z",
        updatedAt: "2026-11-27T17:45:00.000Z"
    },
    {
        id: "sample-05",
        title: "Glasshouse Summer",
        year: 2022,
        genre: "Romance",
        mediaType: "movie",
        status: "draft",
        rating: null,
        synopsis: "A botanist and a touring musician share one impossible season.",
        addedAt: "2026-07-19T13:25:00.000Z",
        updatedAt: "2026-09-03T09:05:00.000Z"
    },
    {
        id: "sample-06",
        title: "North of Nowhere",
        year: 2025,
        genre: "Adventure",
        mediaType: "movie",
        status: "published",
        rating: 7.1,
        synopsis: "Three friends chase a rumoured road beyond the last map.",
        addedAt: "2026-06-11T08:50:00.000Z",
        updatedAt: "2026-10-02T15:35:00.000Z"
    },
    {
        id: "sample-07",
        title: "Little Comets",
        year: 2024,
        genre: "Animation",
        mediaType: "tv",
        status: "published",
        rating: 8.8,
        synopsis: "A classroom of tiny astronauts explores the neighbourhood sky.",
        addedAt: "2026-05-26T10:15:00.000Z",
        updatedAt: "2026-11-01T11:00:00.000Z"
    },
    {
        id: "sample-08",
        title: "The Last Broadcast",
        year: 2021,
        genre: "Mystery",
        mediaType: "tv",
        status: "draft",
        rating: 6.9,
        synopsis: "A radio host investigates the final transmission of a ghost station.",
        addedAt: "2026-04-08T18:40:00.000Z",
        updatedAt: "2026-08-17T07:30:00.000Z"
    },
    {
        id: "sample-09",
        title: "Salt & Static",
        year: 2026,
        genre: "Drama",
        mediaType: "movie",
        status: "review",
        rating: null,
        synopsis: "A sound engineer returns home to record the sea before it changes.",
        addedAt: "2026-11-23T09:10:00.000Z",
        updatedAt: "2026-11-29T16:25:00.000Z"
    },
    {
        id: "sample-10",
        title: "Midnight Cartography",
        year: 2020,
        genre: "Documentary",
        mediaType: "movie",
        status: "published",
        rating: 7.6,
        synopsis: "Mapmakers trace the invisible borders of a sleeping city.",
        addedAt: "2026-03-15T12:00:00.000Z",
        updatedAt: "2026-09-22T10:45:00.000Z"
    }
];

// Mock engagement for the sample titles. These numbers are fabricated for
// the prototype and are clearly labelled as demo data in the interface.
const SEED_ENGAGEMENT = {
    "sample-01": { views: 3680, ratingCount: 164, lastViewedAt: "2026-11-30T20:15:00.000Z" },
    "sample-02": { views: 2910, ratingCount: 143, lastViewedAt: "2026-11-30T18:40:00.000Z" },
    "sample-03": { views: 1240, ratingCount: 51, lastViewedAt: "2026-11-29T21:10:00.000Z" },
    "sample-04": { views: 980, ratingCount: 12, lastViewedAt: "2026-11-30T22:05:00.000Z" },
    "sample-05": { views: 0, ratingCount: 0, lastViewedAt: null },
    "sample-06": { views: 1560, ratingCount: 74, lastViewedAt: "2026-11-27T17:30:00.000Z" },
    "sample-07": { views: 4820, ratingCount: 212, lastViewedAt: "2026-11-30T23:00:00.000Z" },
    "sample-08": { views: 640, ratingCount: 22, lastViewedAt: "2026-11-22T20:10:00.000Z" },
    "sample-09": { views: 430, ratingCount: 3, lastViewedAt: "2026-11-29T15:10:00.000Z" },
    "sample-10": { views: 1870, ratingCount: 89, lastViewedAt: "2026-11-26T19:45:00.000Z" }
};

const SEED_MODERATION = {
    "sample-04": { flags: ["copyright"], at: "2026-11-28T10:30:00.000Z" },
    "sample-08": { flags: ["duplicate"], at: "2026-11-25T09:15:00.000Z" }
};

const dom = {
    loginView: document.getElementById("login-view"),
    dashboardView: document.getElementById("dashboard-view"),
    loginForm: document.getElementById("login-form"),
    loginEmail: document.getElementById("login-email"),
    loginPassword: document.getElementById("login-password"),
    loginError: document.getElementById("login-error"),
    loginSubmit: document.getElementById("login-submit"),
    fillDemo: document.getElementById("fill-demo"),
    logoutButton: document.getElementById("logout-button"),
    dashboardTitle: document.getElementById("dashboard-title"),
    addMovieButton: document.getElementById("add-movie-button"),
    resetDemoButton: document.getElementById("reset-demo-button"),
    statTotal: document.getElementById("stat-total"),
    statMovies: document.getElementById("stat-movies"),
    statTv: document.getElementById("stat-tv"),
    statPublished: document.getElementById("stat-published"),
    genreChart: document.getElementById("genre-chart"),
    genreNote: document.getElementById("genre-note"),
    statusDonut: document.getElementById("status-donut"),
    statusDonutTotal: document.getElementById("status-donut-total"),
    statusLegend: document.getElementById("status-legend"),
    averageRatingChip: document.getElementById("average-rating-chip"),
    averageRating: document.getElementById("average-rating"),
    catalogueSearch: document.getElementById("catalogue-search"),
    clearSearch: document.getElementById("clear-search"),
    statusFilter: document.getElementById("status-filter"),
    tableSummary: document.getElementById("table-summary"),
    tableWrap: document.getElementById("table-wrap"),
    tableBody: document.getElementById("catalogue-body"),
    tableEmpty: document.getElementById("table-empty"),
    emptyIcon: document.getElementById("empty-icon"),
    emptyTitle: document.getElementById("empty-title"),
    emptyCopy: document.getElementById("empty-copy"),
    emptyAction: document.getElementById("empty-action"),
    emptyActionIcon: document.getElementById("empty-action-icon"),
    emptyActionLabel: document.getElementById("empty-action-label"),
    tableFootCount: document.getElementById("table-foot-count"),
    tableFootNote: document.getElementById("table-foot-note"),
    movieDialog: document.getElementById("movie-dialog"),
    movieForm: document.getElementById("movie-form"),
    movieDialogEyebrow: document.getElementById("movie-dialog-eyebrow"),
    movieDialogTitle: document.getElementById("movie-dialog-title"),
    movieDialogSub: document.getElementById("movie-dialog-sub"),
    movieDialogClose: document.getElementById("movie-dialog-close"),
    movieTitle: document.getElementById("movie-title"),
    movieYear: document.getElementById("movie-year"),
    movieType: document.getElementById("movie-type"),
    movieGenre: document.getElementById("movie-genre"),
    movieStatus: document.getElementById("movie-status"),
    movieRating: document.getElementById("movie-rating"),
    movieCertification: document.getElementById("movie-certification"),
    movieReleaseDate: document.getElementById("movie-release-date"),
    movieReleaseLabelText: document.getElementById("movie-release-label-text"),
    movieRuntime: document.getElementById("movie-runtime"),
    movieRuntimeLabelText: document.getElementById("movie-runtime-label-text"),
    movieSeasons: document.getElementById("movie-seasons"),
    movieEpisodes: document.getElementById("movie-episodes"),
    movieSynopsis: document.getElementById("movie-synopsis"),
    movieTmdbId: document.getElementById("movie-tmdb-id"),
    movieTmdbFetch: document.getElementById("movie-tmdb-fetch"),
    movieTmdbSearch: document.getElementById("movie-tmdb-search"),
    movieCast: document.getElementById("movie-cast"),
    movieDirector: document.getElementById("movie-director"),
    movieDirectorLabelText: document.getElementById("movie-director-label-text"),
    movieImdb: document.getElementById("movie-imdb"),
    movieTvdb: document.getElementById("movie-tvdb"),
    moviePosterPath: document.getElementById("movie-poster-path"),
    movieBackdropPath: document.getElementById("movie-backdrop-path"),
    movieLogoPath: document.getElementById("movie-logo-path"),
    posterPreview: document.getElementById("poster-preview"),
    backdropPreview: document.getElementById("backdrop-preview"),
    logoPreview: document.getElementById("logo-preview"),
    synopsisCount: document.getElementById("synopsis-count"),
    movieFormError: document.getElementById("movie-form-error"),
    movieCancel: document.getElementById("movie-cancel"),
    movieSaveIcon: document.getElementById("movie-save-icon"),
    movieSaveLabel: document.getElementById("movie-save-label"),
    confirmDialog: document.getElementById("confirm-dialog"),
    confirmTitle: document.getElementById("confirm-title"),
    confirmCopy: document.getElementById("confirm-copy"),
    confirmCancel: document.getElementById("confirm-cancel"),
    confirmAction: document.getElementById("confirm-action"),
    confirmActionIcon: document.getElementById("confirm-action-icon"),
    confirmActionLabel: document.getElementById("confirm-action-label"),
    sectionTabs: [...document.querySelectorAll(".admin-section-tab")],
    tabPanels: [...document.querySelectorAll(".admin-tab-panel")],
    featuredTabCount: document.getElementById("featured-tab-count"),
    moderationTabCount: document.getElementById("moderation-tab-count"),
    engagementViews: document.getElementById("engagement-views"),
    engagementRatings: document.getElementById("engagement-ratings"),
    engagementViewed: document.getElementById("engagement-viewed"),
    engagementConversion: document.getElementById("engagement-conversion"),
    mostViewedList: document.getElementById("most-viewed-list"),
    highestRatedList: document.getElementById("highest-rated-list"),
    engagementSparkline: document.getElementById("engagement-sparkline"),
    trendChip: document.getElementById("trend-chip"),
    featuredSelect: document.getElementById("featured-select"),
    featuredAdd: document.getElementById("featured-add"),
    featuredList: document.getElementById("featured-list"),
    featuredEmpty: document.getElementById("featured-empty"),
    featuredCountChip: document.getElementById("featured-count-chip"),
    featuredNote: document.getElementById("featured-note"),
    featuredExport: document.getElementById("featured-export"),
    featuredSync: document.getElementById("featured-sync"),
    moderationSelectAll: document.getElementById("moderation-select-all"),
    moderationApprove: document.getElementById("moderation-approve"),
    moderationReject: document.getElementById("moderation-reject"),
    moderationFlagType: document.getElementById("moderation-flag-type"),
    moderationFlag: document.getElementById("moderation-flag"),
    moderationList: document.getElementById("moderation-list"),
    moderationEmpty: document.getElementById("moderation-empty"),
    moderationCountChip: document.getElementById("moderation-count-chip"),
    auditList: document.getElementById("audit-list"),
    auditEmpty: document.getElementById("audit-empty"),
    auditClear: document.getElementById("audit-clear"),
    exportCatalogue: document.getElementById("export-catalogue"),
    exportFeatured: document.getElementById("export-featured"),
    copyFeaturedSnippet: document.getElementById("copy-featured-snippet"),
    exportNote: document.getElementById("export-note"),
    importFile: document.getElementById("import-file"),
    importStart: document.getElementById("import-start"),
    importStatus: document.getElementById("import-status"),
    tmdbToken: document.getElementById("tmdb-token"),
    tmdbTokenSave: document.getElementById("tmdb-token-save"),
    tmdbTokenClear: document.getElementById("tmdb-token-clear"),
    tmdbStatusChip: document.getElementById("tmdb-status-chip"),
    tmdbStatus: document.getElementById("tmdb-status"),
    syncFeatured: document.getElementById("sync-featured"),
    tmdbDialog: document.getElementById("tmdb-dialog"),
    tmdbDialogClose: document.getElementById("tmdb-dialog-close"),
    tmdbForm: document.getElementById("tmdb-search-form"),
    tmdbQuery: document.getElementById("tmdb-query"),
    tmdbType: document.getElementById("tmdb-type"),
    tmdbSubmit: document.getElementById("tmdb-search-submit"),
    tmdbSearchStatus: document.getElementById("tmdb-search-status"),
    tmdbResults: document.getElementById("tmdb-results"),
    tmdbEmpty: document.getElementById("tmdb-empty"),
    toast: document.getElementById("admin-toast"),
    toastIcon: document.getElementById("admin-toast-icon"),
    toastMessage: document.getElementById("admin-toast-message")
};

let catalogue = [];
let featured = [];
let auditLog = [];
let selectedModeration = new Set();
let editingId = null;
let pendingConfirm = null;
let pendingImport = null;
let toastTimer = 0;
let startupNotice = "";
let activePanel = "overview";
let tmdbConfigPromise = null;
let tmdbRequestController = null;

function makeId() {
    if (window.crypto?.randomUUID) {
        return window.crypto.randomUUID();
    }

    return `title-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeText(value) {
    return String(value ?? "").trim().toLowerCase();
}

function plural(count, singular, pluralWord) {
    return count === 1 ? singular : pluralWord;
}

function formatCompactNumber(value) {
    return new Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: 1
    }).format(Number(value) || 0);
}

function formatDateTime(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown time";
    }

    return new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(date);
}

function formatShortDate(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return new Intl.DateTimeFormat("en", {
        day: "numeric",
        month: "short"
    }).format(date);
}

function countValue(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
}

function positiveInteger(value, max) {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 && number <= max ? number : null;
}

function textValue(value, maxLength) {
    return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isValidImageReference(value) {
    const text = String(value ?? "").trim();

    if (!text) {
        return false;
    }

    if (/^\/[A-Za-z0-9._-]+$/.test(text)) {
        return true;
    }

    // Local file previews are a prototype-only convenience. They are
    // size-capped so a single upload cannot exhaust localStorage.
    if (/^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(text)) {
        return text.length <= 420000;
    }

    try {
        const url = new URL(text);
        return url.protocol === "https:" && Boolean(url.hostname);
    } catch {
        return false;
    }
}

function imageReference(value) {
    const text = String(value ?? "").trim();
    return isValidImageReference(text) ? text : "";
}

function isoDateOnly(value) {
    const text = String(value ?? "").trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
        return "";
    }

    const date = new Date(`${text}T00:00:00.000Z`);
    return Number.isNaN(date.getTime()) ? "" : text;
}

function isoTimestamp(value) {
    if (value === null || value === undefined || value === "") {
        return null;
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function stringList(value, maxItems, maxLength) {
    const source = Array.isArray(value)
        ? value
        : typeof value === "string"
            ? value.split(",")
            : [];

    return [...new Set(
        source
            .map(item => textValue(item, maxLength))
            .filter(Boolean)
    )].slice(0, maxItems);
}

function flagList(value) {
    if (!Array.isArray(value)) {
        return [];
    }

    return [...new Set(value.filter(flag => Object.hasOwn(FLAG_LABELS, flag)))];
}

function externalIds(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return { imdb: "", tvdb: "" };
    }

    return {
        imdb: textValue(value.imdb, 24),
        tvdb: textValue(value.tvdb, 24)
    };
}

function moderationHistory(value) {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .map(entry => {
            if (!entry || typeof entry !== "object") {
                return null;
            }

            const at = isoTimestamp(entry.at);

            if (!at) {
                return null;
            }

            return {
                at,
                action: textValue(entry.action, 32) || "update",
                flag: Object.hasOwn(FLAG_LABELS, entry.flag) ? entry.flag : "",
                by: textValue(entry.by, 40) || "demo-admin",
                from: Object.hasOwn(STATUS_LABELS, entry.from) ? entry.from : "",
                to: Object.hasOwn(STATUS_LABELS, entry.to) ? entry.to : ""
            };
        })
        .filter(Boolean)
        .slice(-50);
}

function createEl(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function readStorage(key) {
    try {
        return window.localStorage.getItem(key);
    } catch (error) {
        console.warn("Bastet Admin: localStorage is unavailable.", error);
        return null;
    }
}

function writeStorage(key, value) {
    try {
        window.localStorage.setItem(key, value);
        return true;
    } catch (error) {
        console.warn("Bastet Admin: could not write to localStorage.", error);
        return false;
    }
}

function removeStorage(key) {
    try {
        window.localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.warn("Bastet Admin: could not remove localStorage data.", error);
        return false;
    }
}

function readSession() {
    try {
        return window.sessionStorage.getItem(SESSION_KEY) === "demo";
    } catch (error) {
        console.warn("Bastet Admin: sessionStorage is unavailable.", error);
        return false;
    }
}

function writeSession() {
    try {
        window.sessionStorage.setItem(SESSION_KEY, "demo");
        return true;
    } catch (error) {
        console.warn("Bastet Admin: could not write the demo session.", error);
        return false;
    }
}

function clearSession() {
    try {
        window.sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
        console.warn("Bastet Admin: could not clear the demo session.", error);
    }
}

function seedCatalogue() {
    return SEED_TITLES.map(title => {
        const engagement = SEED_ENGAGEMENT[title.id] || {};
        const moderation = SEED_MODERATION[title.id];
        const history = moderation
            ? moderation.flags.map(flag => ({
                at: moderation.at,
                action: "flag",
                flag,
                by: "demo-admin",
                from: title.status,
                to: title.status
            }))
            : [];

        return normalizeMovie({
            ...title,
            ...engagement,
            flags: moderation ? [...moderation.flags] : [],
            moderationHistory: history
        });
    }).filter(Boolean);
}

function normalizeMovie(value) {
    if (!value || typeof value !== "object") {
        return null;
    }

    const title = typeof value.title === "string" ? value.title.trim() : "";
    const year = Number(value.year);
    const genre = typeof value.genre === "string" ? value.genre.trim() : "";
    const mediaType = value.mediaType === "tv" ? "tv" : value.mediaType === "movie" ? "movie" : "";
    const status = Object.hasOwn(STATUS_LABELS, value.status) ? value.status : "draft";
    const rawRating = value.rating;
    const ratingNumber = rawRating === null || rawRating === undefined || rawRating === "" ? NaN : Number(rawRating);
    const rating = Number.isFinite(ratingNumber) && ratingNumber >= 0 && ratingNumber <= 10
        ? Math.round(ratingNumber * 10) / 10
        : null;
    const now = new Date().toISOString();

    if (!title || title.length > 120 || !Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR || !genre || !mediaType) {
        return null;
    }

    const id = typeof value.id === "string" && value.id ? value.id : makeId();
    const seed = SEED_ENGAGEMENT[id] || null;
    const isTv = mediaType === "tv";

    return {
        id,
        title,
        year,
        genre,
        mediaType,
        status,
        rating,
        synopsis: typeof value.synopsis === "string" ? value.synopsis.trim().slice(0, 280) : "",
        tmdbId: positiveInteger(value.tmdbId, 99999999),
        posterPath: imageReference(value.posterPath),
        backdropPath: imageReference(value.backdropPath),
        logoPath: imageReference(value.logoPath),
        cast: stringList(value.cast, 30, 80),
        director: textValue(value.director, 100),
        runtime: positiveInteger(value.runtime, 600),
        seasons: isTv ? positiveInteger(value.seasons, 100) : null,
        episodes: isTv ? positiveInteger(value.episodes, 10000) : null,
        releaseDate: isoDateOnly(value.releaseDate),
        certification: CERTIFICATIONS.includes(value.certification) ? value.certification : "",
        externalIds: externalIds(value.externalIds),
        views: value.views === undefined ? (seed?.views ?? 0) : countValue(value.views),
        ratingCount: value.ratingCount === undefined ? (seed?.ratingCount ?? 0) : countValue(value.ratingCount),
        lastViewedAt: value.lastViewedAt === undefined
            ? (seed?.lastViewedAt ?? null)
            : isoTimestamp(value.lastViewedAt),
        flags: flagList(
            value.flags === undefined
                ? (SEED_MODERATION[id]?.flags ?? [])
                : value.flags
        ),
        moderationHistory: moderationHistory(
            value.moderationHistory === undefined && SEED_MODERATION[id]
                ? SEED_MODERATION[id].flags.map(flag => ({
                    at: SEED_MODERATION[id].at,
                    action: "flag",
                    flag,
                    by: "demo-admin",
                    from: status,
                    to: status
                }))
                : value.moderationHistory
        ),
        addedAt: typeof value.addedAt === "string" ? value.addedAt : now,
        updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : now
    };
}

function loadCatalogue() {
    const raw = readStorage(STORAGE_KEY);

    if (raw === null) {
        const seeded = seedCatalogue();
        const saved = writeStorage(STORAGE_KEY, JSON.stringify(seeded));
        syncStorageNote(saved);

        if (!saved) {
            startupNotice = "Browser storage is unavailable, so demo changes last for this session only.";
        }

        return seeded;
    }

    try {
        const parsed = JSON.parse(raw);

        if (!Array.isArray(parsed)) {
            throw new Error("The saved catalogue is not an array.");
        }

        const normalized = parsed.map(normalizeMovie).filter(Boolean);
        const serialized = JSON.stringify(normalized);

        // Persist the upgraded shape once when migrating older saved data.
        if (serialized !== raw) {
            const saved = writeStorage(STORAGE_KEY, serialized);
            syncStorageNote(saved);
        }

        if (normalized.length !== parsed.length) {
            startupNotice = "Some saved demo titles could not be read and were removed.";
        }

        return normalized;
    } catch (error) {
        console.warn("Bastet Admin: saved catalogue could not be read. Restoring sample data.", error);

        const seeded = seedCatalogue();
        const saved = writeStorage(STORAGE_KEY, JSON.stringify(seeded));
        syncStorageNote(saved);
        startupNotice = "Saved demo data could not be read, so the sample catalogue was restored.";
        return seeded;
    }
}

function syncStorageNote(saved) {
    dom.tableFootNote.textContent = saved
        ? "Sample catalogue stored in this browser."
        : "Browser storage is unavailable — changes last for this session only.";
}

function persistCatalogue(next) {
    catalogue = next;
    const saved = writeStorage(STORAGE_KEY, JSON.stringify(next));
    syncStorageNote(saved);
    return saved;
}

function showToast(message, tone = "success") {
    window.clearTimeout(toastTimer);

    dom.toastMessage.textContent = message;
    dom.toastIcon.textContent = tone === "error" ? "error" : "check_circle";
    dom.toast.dataset.tone = tone;
    dom.toast.hidden = false;
    dom.toast.classList.remove("is-visible");

    // Restart the entrance animation when a second toast arrives.
    void dom.toast.offsetWidth;
    dom.toast.classList.add("is-visible");

    toastTimer = window.setTimeout(() => {
        dom.toast.hidden = true;
        dom.toast.classList.remove("is-visible");
    }, 4600);
}

function syncModalState() {
    const anyOpen = dom.movieDialog.open || dom.confirmDialog.open || dom.tmdbDialog.open;
    document.body.classList.toggle("admin-modal-open", anyOpen);
}

function showDashboard({ focus = true } = {}) {
    dom.loginView.hidden = true;
    dom.dashboardView.hidden = false;
    renderDashboard();
    activatePanel(activePanel);

    if (focus) {
        dom.dashboardTitle.focus({ preventScroll: true });
    }

    if (startupNotice) {
        showToast(startupNotice, "error");
        startupNotice = "";
    }
}

function showLogin({ focus = true } = {}) {
    dom.dashboardView.hidden = true;
    dom.loginView.hidden = false;
    document.title = "Admin sign in — Bastet Admin";
    dom.loginForm.reset();
    clearLoginErrors();

    if (focus) {
        dom.loginEmail.focus();
    }
}

function renderDashboard() {
    renderStats();
    renderGenreChart();
    renderStatusChart();
    renderEngagement();
    renderTable();
    renderFeatured();
    renderModeration();
    renderAuditLog();
    updateTabCounts();
}

function renderStats() {
    const total = catalogue.length;
    const movies = catalogue.filter(movie => movie.mediaType === "movie").length;
    const tvShows = catalogue.filter(movie => movie.mediaType === "tv").length;
    const published = catalogue.filter(movie => movie.status === "published").length;

    dom.statTotal.textContent = String(total);
    dom.statMovies.textContent = String(movies);
    dom.statTv.textContent = String(tvShows);
    dom.statPublished.textContent = String(published);
}

function renderGenreChart() {
    const stats = new Map();

    catalogue.forEach(movie => {
        const entry = stats.get(movie.genre) || { count: 0, views: 0 };
        entry.count += 1;
        entry.views += movie.views;
        stats.set(movie.genre, entry);
    });

    const sorted = [...stats.entries()].sort((a, b) => {
        if (b[1].views !== a[1].views) {
            return b[1].views - a[1].views;
        }

        if (b[1].count !== a[1].count) {
            return b[1].count - a[1].count;
        }

        return a[0].localeCompare(b[0]);
    });
    const visible = sorted.slice(0, 6);

    dom.genreChart.replaceChildren();

    if (visible.length === 0) {
        dom.genreChart.removeAttribute("role");
        dom.genreChart.append(
            createEl("p", "admin-chart-empty", "No genre data yet. Add a title to populate this chart.")
        );
        dom.genreNote.textContent = "Analytics are calculated from the demo catalogue.";
        return;
    }

    dom.genreChart.setAttribute("role", "list");
    const useViews = sorted.some(([, entry]) => entry.views > 0);
    const maxWeight = useViews ? sorted[0][1].views : sorted[0][1].count;

    visible.forEach(([genre, entry]) => {
        const row = createEl("div", "admin-genre-row");
        row.setAttribute("role", "listitem");

        const label = createEl("span", "admin-genre-label", genre);
        const track = createEl("div", "admin-genre-track");
        const fill = createEl("div", "admin-genre-fill");
        const value = createEl(
            "span",
            "admin-genre-count",
            useViews
                ? `${entry.count} · ${formatCompactNumber(entry.views)}`
                : String(entry.count)
        );
        const weight = useViews ? entry.views : entry.count;

        value.title = `${entry.count} ${plural(entry.count, "title", "titles")} · ${entry.views.toLocaleString()} mock views`;
        fill.style.width = `${Math.max(4, (weight / maxWeight) * 100)}%`;
        track.append(fill);
        row.append(label, track, value);
        dom.genreChart.append(row);
    });

    const titleCount = `${catalogue.length} demo ${plural(catalogue.length, "title", "titles")}`;

    dom.genreNote.textContent = useViews
        ? `Bar width reflects mock views; labels show titles · views. Top ${visible.length} of ${sorted.length} genres.`
        : `Calculated from ${titleCount}. No engagement views recorded yet.`;
}

function renderStatusChart() {
    const total = catalogue.length;
    const counts = { published: 0, review: 0, draft: 0 };

    catalogue.forEach(movie => {
        if (Object.hasOwn(counts, movie.status)) {
            counts[movie.status] += 1;
        }
    });

    const publishedPct = total ? (counts.published / total) * 100 : 0;
    const reviewPct = total ? (counts.review / total) * 100 : 0;
    const reviewEnd = publishedPct + reviewPct;

    if (total === 0) {
        dom.statusDonut.style.background = "var(--surface-control)";
    } else {
        dom.statusDonut.style.background = `conic-gradient(
            var(--status-dot) 0 ${publishedPct}%,
            var(--text-soft) ${publishedPct}% ${reviewEnd}%,
            var(--text-separator) ${reviewEnd}% 100%
        )`;
    }

    dom.statusDonutTotal.textContent = String(total);
    dom.statusDonut.setAttribute(
        "aria-label",
        total === 0
            ? "No titles in the demo catalogue."
            : `Status mix: ${counts.published} published, ${counts.review} in review, ${counts.draft} draft.`
    );

    dom.statusLegend.replaceChildren();

    ["published", "review", "draft"].forEach(status => {
        const count = counts[status];
        const percentage = total ? Math.round((count / total) * 100) : 0;
        const item = createEl("li", "admin-legend-item");
        const dot = createEl("span", `admin-legend-dot is-${status}`);
        const label = createEl("span", "admin-legend-label", STATUS_LABELS[status]);
        const value = createEl("span", "admin-legend-value", `${count} · ${percentage}%`);

        dot.setAttribute("aria-hidden", "true");
        item.append(dot, label, value);
        dom.statusLegend.append(item);
    });

    const ratings = catalogue
        .map(movie => movie.rating)
        .filter(rating => typeof rating === "number");
    const average = ratings.length
        ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
        : null;

    if (average === null) {
        dom.averageRating.textContent = "No ratings";
        dom.averageRatingChip.setAttribute("aria-label", "No ratings in the demo catalogue.");
    } else {
        const formatted = average.toFixed(1);
        dom.averageRating.textContent = `Avg ${formatted}`;
        dom.averageRatingChip.setAttribute("aria-label", `Average rating ${formatted} out of 10.`);
    }
}

function createStatusPill(status) {
    const pill = createEl("span", `admin-status-pill is-${status}`);
    const dot = createEl("span", "admin-status-dot");
    const label = createEl("span", "", STATUS_LABELS[status] || status);

    dot.setAttribute("aria-hidden", "true");
    pill.append(dot, label);
    return pill;
}

function createIconButton(iconName, label, action, id, danger = false) {
    const button = document.createElement("button");
    const icon = createEl("span", "material-symbols-rounded", iconName);

    button.type = "button";
    button.className = `admin-icon-button${danger ? " is-danger" : ""}`;
    button.dataset.action = action;
    button.dataset.id = id;
    button.setAttribute("aria-label", label);
    button.title = label;
    icon.setAttribute("aria-hidden", "true");
    button.append(icon);

    return button;
}

function createMovieRow(movie) {
    const row = document.createElement("tr");
    row.dataset.id = movie.id;

    const titleCell = document.createElement("td");
    titleCell.dataset.label = "Title";

    const titleWrap = createEl("div", "admin-title-cell");
    const typeIcon = createEl(
        "span",
        "admin-title-icon material-symbols-rounded",
        movie.mediaType === "tv" ? "live_tv" : "movie"
    );
    const titleText = createEl("span", "admin-title-text", movie.title);
    titleText.title = movie.title;

    typeIcon.setAttribute("aria-hidden", "true");

    if (movie.posterPath) {
        titleWrap.append(createPosterThumb(movie, "admin-title-poster"), titleText);
    } else {
        titleWrap.append(typeIcon, titleText);
    }

    titleCell.append(titleWrap);

    const yearCell = createEl("td", "admin-cell-year", String(movie.year));
    yearCell.dataset.label = "Year";

    const genreCell = createEl("td", "admin-cell-genre", movie.genre);
    genreCell.dataset.label = "Genre";

    const typeCell = createEl("td", "admin-cell-type", MEDIA_LABELS[movie.mediaType] || movie.mediaType);
    typeCell.dataset.label = "Type";

    const statusCell = createEl("td", "admin-cell-status");
    statusCell.dataset.label = "Status";
    statusCell.append(createStatusPill(movie.status));

    const ratingCell = createEl("td", "admin-cell-rating");
    ratingCell.dataset.label = "Rating";

    if (movie.rating === null) {
        const emptyRating = createEl("span", "admin-rating is-empty", "—");
        emptyRating.title = "Not rated";
        ratingCell.append(emptyRating);
    } else {
        const rating = createEl("span", "admin-rating");
        const star = createEl("span", "material-symbols-rounded", "star");
        const value = createEl("span", "", movie.rating.toFixed(1));

        star.setAttribute("aria-hidden", "true");
        rating.append(star, value);
        ratingCell.append(rating);
    }

    const viewsCell = createEl("td", "admin-cell-views", formatCompactNumber(movie.views));
    viewsCell.dataset.label = "Views";
    viewsCell.title = `${movie.views.toLocaleString()} mock views`;

    const actionsCell = createEl("td", "admin-cell-actions");
    const actions = createEl("div", "admin-row-actions");

    actionsCell.dataset.label = "Actions";
    actions.append(
        createIconButton("edit", `Edit ${movie.title}`, "edit", movie.id),
        createIconButton("delete", `Delete ${movie.title}`, "delete", movie.id, true)
    );
    actionsCell.append(actions);

    row.append(titleCell, yearCell, genreCell, typeCell, statusCell, ratingCell, viewsCell, actionsCell);
    return row;
}

function renderTable() {
    const query = normalizeText(dom.catalogueSearch.value);
    const status = dom.statusFilter.value;
    const filtered = catalogue
        .filter(movie => status === "all" || movie.status === status)
        .filter(movie => {
            if (!query) {
                return true;
            }

            const haystack = [
                movie.title,
                movie.genre,
                String(movie.year),
                movie.director,
                movie.cast.join(" "),
                MEDIA_LABELS[movie.mediaType] || movie.mediaType,
                STATUS_LABELS[movie.status] || movie.status
            ].join(" ").toLowerCase();

            return haystack.includes(query);
        })
        .sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));

    dom.clearSearch.hidden = dom.catalogueSearch.value.length === 0;
    dom.tableBody.replaceChildren();

    filtered.forEach(movie => {
        dom.tableBody.append(createMovieRow(movie));
    });

    const total = catalogue.length;
    const shown = filtered.length;
    const isEmpty = shown === 0;
    const catalogueEmpty = total === 0;

    dom.tableSummary.textContent = total === 0
        ? "No titles in the catalogue"
        : shown === 0
            ? "No titles match"
            : shown === total
                ? `${total} ${plural(total, "title", "titles")}`
                : `${shown} of ${total} titles match`;
    dom.tableFootCount.textContent = total === 0
        ? "Showing 0 titles"
        : `Showing ${shown} of ${total} ${plural(total, "title", "titles")}`;
    dom.tableWrap.hidden = isEmpty;
    dom.tableEmpty.hidden = !isEmpty;

    if (isEmpty) {
        dom.emptyIcon.textContent = catalogueEmpty ? "movie" : "search_off";
        dom.emptyTitle.textContent = catalogueEmpty ? "No titles in the catalogue" : "No matching titles";
        dom.emptyCopy.textContent = catalogueEmpty
            ? "Add the first demo title to get started."
            : "Try a different search or status filter.";
        dom.emptyAction.dataset.action = catalogueEmpty ? "add" : "clear";
        dom.emptyActionIcon.textContent = catalogueEmpty ? "add" : "filter_list";
        dom.emptyActionLabel.textContent = catalogueEmpty ? "Add movie" : "Clear filters";
    }
}

function clearFilters({ focus = false } = {}) {
    dom.catalogueSearch.value = "";
    dom.statusFilter.value = "all";
    renderTable();

    if (focus) {
        dom.catalogueSearch.focus();
    }
}

function focusRowAction(id) {
    requestAnimationFrame(() => {
        const buttons = dom.tableBody.querySelectorAll('button[data-action="edit"]');
        const button = [...buttons].find(item => item.dataset.id === id);

        if (button) {
            button.focus();
            return;
        }

        if (!dom.tableEmpty.hidden) {
            dom.emptyAction.focus();
            return;
        }

        dom.catalogueSearch.focus();
    });
}

/* ————————————————————————————————————————————————
   Featured titles
   ———————————————————————————————————————————————— */

function normalizeFeaturedIds(value) {
    if (!Array.isArray(value)) {
        return [];
    }

    const known = new Set(catalogue.map(movie => movie.id));
    const ids = value
        .map(item => {
            if (typeof item === "string") {
                return item;
            }

            if (item && typeof item === "object") {
                return textValue(item.catalogueId, 120) || textValue(item.movieId, 120);
            }

            return "";
        })
        .filter(Boolean);

    return [...new Set(ids)].filter(id => known.has(id));
}

function loadFeatured() {
    const raw = readStorage(FEATURED_KEY);

    if (raw === null) {
        const seeded = normalizeFeaturedIds(DEFAULT_FEATURED_IDS);
        const saved = writeStorage(FEATURED_KEY, JSON.stringify(seeded));
        syncStorageNote(saved);
        return seeded;
    }

    try {
        const parsed = JSON.parse(raw);
        const normalized = normalizeFeaturedIds(parsed);
        const serialized = JSON.stringify(normalized);

        if (serialized !== raw) {
            writeStorage(FEATURED_KEY, serialized);
        }

        return normalized;
    } catch (error) {
        console.warn("Bastet Admin: saved featured list could not be read. Starting empty.", error);
        startupNotice = "Saved featured titles could not be read and were removed.";
        return [];
    }
}

function persistFeatured(next) {
    featured = next;
    return writeStorage(FEATURED_KEY, JSON.stringify(next));
}

function featuredMovies() {
    const byId = new Map(catalogue.map(movie => [movie.id, movie]));
    return featured.map(id => byId.get(id)).filter(Boolean);
}

function featuredExportEntries() {
    const entries = [];
    let skipped = 0;

    featuredMovies().forEach(movie => {
        if (movie.tmdbId) {
            entries.push({
                id: movie.tmdbId,
                mediaType: movie.mediaType,
                query: movie.title,
                year: movie.year
            });
        } else {
            skipped += 1;
        }
    });

    return { entries, skipped };
}

function renderFeatured() {
    const movies = featuredMovies();
    const exportState = featuredExportEntries();
    const known = new Set(featured);

    dom.featuredSelect.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a catalogue title…";
    dom.featuredSelect.append(placeholder);

    const eligible = catalogue
        .filter(movie => !known.has(movie.id))
        .sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));

    eligible.forEach(movie => {
        const option = document.createElement("option");
        option.value = movie.id;
        option.textContent = `${movie.title} (${movie.year}) · ${MEDIA_LABELS[movie.mediaType]}`;
        dom.featuredSelect.append(option);
    });

    if (eligible.length === 0) {
        const option = document.createElement("option");
        option.value = "";
        option.disabled = true;
        option.textContent = catalogue.length === 0
            ? "No catalogue titles yet"
            : "All catalogue titles are featured";
        dom.featuredSelect.append(option);
    }

    dom.featuredList.replaceChildren();

    movies.forEach((movie, index) => {
        const item = createEl("article", "admin-featured-item");
        item.setAttribute("role", "listitem");
        item.dataset.id = movie.id;

        const position = createEl("span", "admin-featured-position", String(index + 1));
        const poster = createEl("span", "admin-featured-poster");
        poster.setAttribute("aria-hidden", "true");

        if (movie.posterPath) {
            const image = document.createElement("img");
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            image.src = artworkUrl(movie.posterPath, "w92");
            image.addEventListener("error", () => {
                image.remove();
                poster.append(createEl("span", "material-symbols-rounded", "image"));
            });
            poster.append(image);
        } else {
            poster.append(createEl("span", "material-symbols-rounded", "image"));
        }

        const main = createEl("div", "admin-featured-main");
        const titleLine = createEl("div", "admin-featured-title-line");
        const title = createEl("strong", "admin-featured-title", movie.title);
        titleLine.append(title);
        const meta = createEl(
            "p",
            "admin-featured-meta",
            `${movie.year} · ${MEDIA_LABELS[movie.mediaType]} · ${STATUS_LABELS[movie.status]}`
        );
        const tmdb = createEl(
            "span",
            `admin-featured-tmdb${movie.tmdbId ? " is-ready" : ""}`,
            movie.tmdbId ? `TMDB #${movie.tmdbId}` : "No TMDB ID — export skipped"
        );
        main.append(titleLine, meta, tmdb);

        const controls = createEl("div", "admin-featured-controls");
        const up = createIconButton("arrow_upward", `Move ${movie.title} up`, "featured-up", movie.id);
        const down = createIconButton("arrow_downward", `Move ${movie.title} down`, "featured-down", movie.id);
        const remove = createIconButton("delete", `Remove ${movie.title} from featured`, "featured-remove", movie.id, true);

        up.disabled = index === 0;
        down.disabled = index === movies.length - 1;
        controls.append(up, down, remove);

        item.append(position, poster, main, controls);
        dom.featuredList.append(item);
    });

    dom.featuredList.hidden = movies.length === 0;
    dom.featuredEmpty.hidden = movies.length > 0;
    dom.featuredCountChip.textContent = `${movies.length} ${plural(movies.length, "title", "titles")}`;
    dom.featuredTabCount.textContent = String(movies.length);

    const missing = exportState.skipped;
    dom.featuredNote.textContent = movies.length === 0
        ? "Add a catalogue title to build the home carousel order."
        : `Order saved locally. ${exportState.entries.length} of ${movies.length} ready for FEATURED_MOVIES export${missing ? `; ${missing} need a TMDB ID` : ""}. The main app still reads config.js until it is integrated.`;

    updateFeaturedAddState();
}

function updateFeaturedAddState() {
    dom.featuredAdd.disabled = !dom.featuredSelect.value;
}

function addFeaturedTitle() {
    const id = dom.featuredSelect.value;
    const movie = catalogue.find(item => item.id === id);

    if (!movie) {
        showToast("Choose a title from the catalogue first.", "error");
        return;
    }

    if (featured.includes(id)) {
        showToast(`“${movie.title}” is already featured.`, "error");
        return;
    }

    const saved = persistFeatured([...featured, id]);
    renderFeatured();
    showToast(
        saved
            ? `“${movie.title}” added to featured.`
            : `“${movie.title}” featured for this session only — browser storage is unavailable.`,
        saved ? "success" : "error"
    );
}

function removeFeaturedTitle(id) {
    const movie = catalogue.find(item => item.id === id);

    if (!featured.includes(id)) {
        return;
    }

    const saved = persistFeatured(featured.filter(item => item !== id));
    renderFeatured();
    showToast(
        saved
            ? `“${movie?.title ?? "Title"}” removed from featured.`
            : "Featured order updated for this session only — browser storage is unavailable.",
        saved ? "success" : "error"
    );
}

function moveFeaturedTitle(id, direction) {
    const index = featured.indexOf(id);

    if (index === -1) {
        return;
    }

    const target = index + direction;

    if (target < 0 || target >= featured.length) {
        return;
    }

    const next = [...featured];
    [next[index], next[target]] = [next[target], next[index]];
    const saved = persistFeatured(next);
    renderFeatured();

    const movie = catalogue.find(item => item.id === id);
    showToast(
        saved
            ? `“${movie?.title ?? "Title"}” moved to position ${target + 1}.`
            : "Featured order changed for this session only — browser storage is unavailable.",
        saved ? "success" : "error"
    );
}

function writeFeaturedSharedKey() {
    const { entries, skipped } = featuredExportEntries();
    const saved = writeStorage(SYNC_FEATURED_KEY, JSON.stringify(entries));
    const detail = skipped
        ? ` ${skipped} ${plural(skipped, "title", "titles")} without a TMDB ID ${plural(skipped, "was", "were")} skipped.`
        : "";
    showToast(
        saved
            ? `Wrote ${entries.length} featured ${plural(entries.length, "entry", "entries")} to ${SYNC_FEATURED_KEY}.${detail}`
            : "Could not write the shared featured key — browser storage is unavailable.",
        saved ? "success" : "error"
    );
}

/* ————————————————————————————————————————————————
   Audit log
   ———————————————————————————————————————————————— */

function normalizeAuditEntry(value) {
    if (!value || typeof value !== "object") {
        return null;
    }

    const at = isoTimestamp(value.at);

    if (!at) {
        return null;
    }

    const action = textValue(value.action, 24) || "status";
    const title = textValue(value.title, 120);

    if (!title) {
        return null;
    }

    return {
        at,
        action,
        title,
        movieId: textValue(value.movieId, 120),
        from: Object.hasOwn(STATUS_LABELS, value.from) ? value.from : "",
        to: Object.hasOwn(STATUS_LABELS, value.to) ? value.to : "",
        flag: Object.hasOwn(FLAG_LABELS, value.flag) ? value.flag : "",
        by: textValue(value.by, 40) || "demo-admin"
    };
}

function seedAuditLog() {
    const titles = new Map(SEED_TITLES.map(movie => [movie.id, movie]));
    const entries = [];

    Object.entries(SEED_MODERATION).forEach(([id, moderation]) => {
        const movie = titles.get(id);

        if (!movie) {
            return;
        }

        moderation.flags.forEach(flag => {
            entries.push(normalizeAuditEntry({
                at: moderation.at,
                action: "flag",
                title: movie.title,
                movieId: movie.id,
                from: movie.status,
                to: movie.status,
                flag,
                by: "demo-admin"
            }));
        });
    });

    return entries.filter(Boolean);
}

function loadAuditLog() {
    const raw = readStorage(AUDIT_KEY);

    if (raw === null) {
        const seeded = seedAuditLog();
        writeStorage(AUDIT_KEY, JSON.stringify(seeded));
        return seeded;
    }

    try {
        const parsed = JSON.parse(raw);

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed.map(normalizeAuditEntry).filter(Boolean).slice(0, 100);
    } catch (error) {
        console.warn("Bastet Admin: audit log could not be read.", error);
        return [];
    }
}

function persistAuditLog(next) {
    auditLog = next.slice(0, 100);
    return writeStorage(AUDIT_KEY, JSON.stringify(auditLog));
}

function appendAudit(entries) {
    const now = new Date().toISOString();
    const normalized = entries.map(entry => normalizeAuditEntry({ at: now, ...entry })).filter(Boolean);

    if (normalized.length === 0) {
        return;
    }

    persistAuditLog([...normalized, ...auditLog]);
    renderAuditLog();
}

function renderAuditLog() {
    dom.auditList.replaceChildren();

    const entries = auditLog.slice(0, 30);

    entries.forEach(entry => {
        const item = createEl("article", "admin-audit-item");
        const icon = createEl(
            "span",
            `admin-audit-icon material-symbols-rounded${entry.action === "flag" ? " is-flag" : entry.action === "reject" ? " is-reject" : ""}`,
            entry.action === "approve" ? "check_circle"
                : entry.action === "reject" ? "block"
                    : entry.action === "flag" ? "flag"
                        : entry.action === "import" ? "upload"
                            : "edit"
        );
        icon.setAttribute("aria-hidden", "true");

        const body = createEl("div", "admin-audit-body");
        const title = createEl("p", "admin-audit-title", entry.title);
        const meta = createEl(
            "p",
            "admin-audit-meta",
            `${AUDIT_ACTION_LABELS[entry.action] || "Updated"} · ${formatDateTime(entry.at)} · ${entry.by}`
        );
        body.append(title, meta);

        const transition = createEl("span", "admin-audit-transition");
        const from = entry.from ? STATUS_LABELS[entry.from] : "";
        const to = entry.to ? STATUS_LABELS[entry.to] : "";

        if (entry.action === "flag" && entry.flag) {
            transition.textContent = FLAG_LABELS[entry.flag];
        } else if (from || to) {
            transition.textContent = `${from || "—"} → ${to || "—"}`;
        } else {
            transition.textContent = entry.action === "import" ? "Imported" : "Updated";
        }

        item.append(icon, body, transition);
        dom.auditList.append(item);
    });

    dom.auditEmpty.hidden = entries.length > 0;
    dom.auditClear.disabled = auditLog.length === 0;
}

/* ————————————————————————————————————————————————
   Moderation
   ———————————————————————————————————————————————— */

function moderationQueue() {
    return catalogue.filter(movie => movie.status === "review" || movie.flags.length > 0);
}

function createPosterThumb(movie, className) {
    const thumb = createEl("span", className);
    thumb.setAttribute("aria-hidden", "true");

    if (!movie.posterPath) {
        thumb.append(createEl("span", "material-symbols-rounded", "image"));
        return thumb;
    }

    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.src = artworkUrl(movie.posterPath, "w92");
    image.addEventListener("error", () => {
        image.remove();
        thumb.append(createEl("span", "material-symbols-rounded", "image"));
    });
    thumb.append(image);
    return thumb;
}

function renderModeration() {
    const queue = moderationQueue();
    const queueIds = new Set(queue.map(movie => movie.id));
    selectedModeration = new Set([...selectedModeration].filter(id => queueIds.has(id)));

    dom.moderationList.replaceChildren();

    queue.forEach(movie => {
        const item = createEl("article", "admin-moderation-item");
        item.setAttribute("role", "listitem");
        item.dataset.id = movie.id;

        const checkLabel = createEl("label", "admin-check-line admin-moderation-check");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = selectedModeration.has(movie.id);
        checkbox.dataset.moderationId = movie.id;
        checkbox.setAttribute("aria-label", `Select ${movie.title} for moderation`);
        checkLabel.append(checkbox);

        const poster = createPosterThumb(movie, "admin-moderation-poster");
        const main = createEl("div", "admin-moderation-main");
        const heading = createEl("div", "admin-moderation-heading");
        const title = createEl("strong", "admin-moderation-title", movie.title);
        const meta = createEl("span", "admin-moderation-meta", `${movie.year} · ${MEDIA_LABELS[movie.mediaType]}`);
        heading.append(title, meta);

        const body = createEl("p", "admin-moderation-body", movie.synopsis || "No synopsis provided.");

        const badges = createEl("div", "admin-moderation-badges");
        badges.append(createStatusPill(movie.status));

        movie.flags.forEach(flag => {
            const chip = createEl("span", "admin-flag-chip");
            chip.append(createEl("span", "material-symbols-rounded", "flag"));
            chip.append(createEl("span", "", FLAG_LABELS[flag]));
            badges.append(chip);
        });

        if (movie.tmdbId) {
            badges.append(createEl("span", "admin-mini-chip", `TMDB #${movie.tmdbId}`));
        }

        if (movie.ratingCount > 0) {
            badges.append(createEl("span", "admin-mini-chip", `${formatCompactNumber(movie.ratingCount)} ratings`));
        }

        main.append(heading, body, badges);

        const actions = createEl("div", "admin-moderation-actions");
        const approve = createEl("button", "admin-button admin-button-quiet admin-button-sm");
        const approveIcon = createEl("span", "material-symbols-rounded", "check");
        approveIcon.setAttribute("aria-hidden", "true");
        approve.type = "button";
        approve.dataset.action = "moderate-approve";
        approve.dataset.id = movie.id;
        approve.append(approveIcon, document.createTextNode("Approve"));

        const reject = createEl("button", "admin-button admin-button-quiet admin-button-sm");
        const rejectIcon = createEl("span", "material-symbols-rounded", "block");
        rejectIcon.setAttribute("aria-hidden", "true");
        reject.type = "button";
        reject.dataset.action = "moderate-reject";
        reject.dataset.id = movie.id;
        reject.append(rejectIcon, document.createTextNode("Reject"));

        const flagLabel = createEl("label", "admin-moderation-flag");
        const flagSelect = document.createElement("select");
        flagSelect.dataset.flagControl = movie.id;
        flagSelect.setAttribute("aria-label", `Add a content flag to ${movie.title}`);
        const flagPlaceholder = document.createElement("option");
        flagPlaceholder.value = "";
        flagPlaceholder.textContent = "Flag…";
        flagSelect.append(flagPlaceholder);
        Object.entries(FLAG_LABELS).forEach(([value, label]) => {
            if (!movie.flags.includes(value)) {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = label;
                flagSelect.append(option);
            }
        });
        flagLabel.append(flagSelect);

        actions.append(approve, reject, flagLabel);
        item.append(checkLabel, poster, main, actions);
        dom.moderationList.append(item);
    });

    dom.moderationList.hidden = queue.length === 0;
    dom.moderationEmpty.hidden = queue.length > 0;
    dom.moderationCountChip.textContent = `${queue.length} in queue`;
    dom.moderationTabCount.textContent = String(queue.length);
    updateModerationControls();
}

function updateModerationControls() {
    const queue = moderationQueue();
    const selected = queue.filter(movie => selectedModeration.has(movie.id)).length;

    dom.moderationSelectAll.checked = queue.length > 0 && selected === queue.length;
    dom.moderationSelectAll.indeterminate = selected > 0 && selected < queue.length;
    dom.moderationApprove.disabled = selected === 0;
    dom.moderationReject.disabled = selected === 0;
    dom.moderationFlag.disabled = selected === 0 || !dom.moderationFlagType.value;
}

function setModerationSelection(id, checked) {
    if (checked) {
        selectedModeration.add(id);
    } else {
        selectedModeration.delete(id);
    }

    const row = dom.moderationList.querySelector(`[data-id="${CSS.escape(id)}"]`);
    row?.classList.toggle("is-selected", checked);
    updateModerationControls();
}

function applyModeration(action, ids, flag = "") {
    const targetIds = new Set(ids);
    const now = new Date().toISOString();
    const auditEntries = [];
    let changed = 0;

    if (targetIds.size === 0) {
        return;
    }

    const next = catalogue.map(movie => {
        if (!targetIds.has(movie.id)) {
            return movie;
        }

        const from = movie.status;
        let status = movie.status;
        let flags = [...movie.flags];

        if (action === "approve") {
            status = "published";
            flags = [];
        } else if (action === "reject") {
            status = "draft";
        } else if (action === "flag" && flag) {
            flags = flagList([...flags, flag]);
        }

        const statusChanged = status !== movie.status;
        const flagAdded = action === "flag" && flags.length !== movie.flags.length;
        const flagsCleared = action === "approve" && movie.flags.length > 0;

        if (!statusChanged && !flagAdded && !flagsCleared) {
            return movie;
        }

        changed += 1;

        const historyEntry = {
            at: now,
            action,
            flag: action === "flag" ? flag : "",
            by: "demo-admin",
            from,
            to: status
        };

        auditEntries.push({
            action,
            title: movie.title,
            movieId: movie.id,
            from,
            to: status,
            flag: action === "flag" ? flag : ""
        });

        return {
            ...movie,
            status,
            flags,
            moderationHistory: moderationHistory([...movie.moderationHistory, historyEntry]),
            updatedAt: now
        };
    });

    if (changed === 0) {
        showToast("No moderation changes were needed.", "error");
        selectedModeration.clear();
        renderModeration();
        return;
    }

    const saved = persistCatalogue(next);
    selectedModeration.clear();
    appendAudit(auditEntries);
    renderDashboard();

    const label = action === "approve" ? "approved" : action === "reject" ? "rejected" : "flagged";
    showToast(
        saved
            ? `${changed} ${plural(changed, "title", "titles")} ${label}.`
            : `${changed} ${plural(changed, "title", "titles")} ${label} for this session only — browser storage is unavailable.`,
        saved ? "success" : "error"
    );
}

function clearAuditLog() {
    if (auditLog.length === 0) {
        return;
    }

    openConfirm({
        title: "Clear the audit log?",
        copy: `This removes ${auditLog.length} saved moderation ${plural(auditLog.length, "entry", "entries")} from this browser. The catalogue is not affected.`,
        label: "Clear log",
        icon: "delete",
        onConfirm: () => {
            const saved = persistAuditLog([]);
            renderAuditLog();
            showToast(
                saved
                    ? "Moderation audit log cleared."
                    : "Audit log cleared for this session only — browser storage is unavailable.",
                saved ? "success" : "error"
            );
        }
    });
}

/* ————————————————————————————————————————————————
   Engagement analytics
   ———————————————————————————————————————————————— */

function renderEngagement() {
    const totalViews = catalogue.reduce((sum, movie) => sum + movie.views, 0);
    const totalRatings = catalogue.reduce((sum, movie) => sum + movie.ratingCount, 0);
    const published = catalogue.filter(movie => movie.status === "published");
    const viewedPublished = published.filter(movie => movie.views > 0).length;
    const viewedRate = published.length ? Math.round((viewedPublished / published.length) * 100) : 0;
    const conversion = totalViews ? Math.min(100, Math.round((totalRatings / totalViews) * 100)) : 0;

    dom.engagementViews.textContent = formatCompactNumber(totalViews);
    dom.engagementRatings.textContent = formatCompactNumber(totalRatings);
    dom.engagementViewed.textContent = `${viewedRate}%`;
    dom.engagementConversion.textContent = `${conversion}%`;

    const mostViewed = catalogue
        .filter(movie => movie.views > 0)
        .sort((a, b) => b.views - a.views || a.title.localeCompare(b.title))
        .slice(0, 10);

    const highestRated = catalogue
        .filter(movie => movie.rating !== null && movie.ratingCount >= 5)
        .sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount || a.title.localeCompare(b.title))
        .slice(0, 10);

    renderRankList(dom.mostViewedList, mostViewed, "views");
    renderRankList(dom.highestRatedList, highestRated, "rating");
    renderEngagementTrend(totalViews);
}

function renderRankList(container, movies, mode) {
    container.replaceChildren();

    if (movies.length === 0) {
        container.removeAttribute("role");
        container.append(createEl(
            "p",
            "admin-chart-empty",
            mode === "views"
                ? "No views recorded yet. Mock engagement appears when titles are seeded or imported."
                : "No titles have at least 5 ratings yet."
        ));
        return;
    }

    container.setAttribute("role", "list");
    const maxViews = Math.max(...movies.map(movie => movie.views), 1);

    movies.forEach((movie, index) => {
        const row = createEl("div", "admin-rank-row");
        row.setAttribute("role", "listitem");

        const rank = createEl("span", "admin-rank-number", String(index + 1));
        const poster = createPosterThumb(movie, "admin-rank-poster");
        const main = createEl("div", "admin-rank-main");
        const line = createEl("div", "admin-rank-title-line");
        const title = createEl("span", "admin-rank-title", movie.title);
        title.title = movie.title;
        const value = createEl(
            "span",
            "admin-rank-value",
            mode === "views"
                ? formatCompactNumber(movie.views)
                : movie.rating.toFixed(1)
        );
        line.append(title, value);

        const track = createEl("div", "admin-rank-track");
        const fill = createEl("div", "admin-rank-fill");
        const width = mode === "views"
            ? (movie.views / maxViews) * 100
            : (movie.rating / 10) * 100;
        fill.style.width = `${Math.max(4, width)}%`;
        track.append(fill);

        const meta = createEl(
            "span",
            "admin-rank-meta",
            mode === "views"
                ? `${movie.genre} · last viewed ${movie.lastViewedAt ? formatShortDate(movie.lastViewedAt) : "never"}`
                : `${formatCompactNumber(movie.ratingCount)} ratings · ${movie.genre}`
        );

        main.append(line, track, meta);
        row.append(rank, poster, main);
        container.append(row);
    });
}

function renderEngagementTrend(totalViews) {
    const days = 14;
    const width = 600;
    const height = 120;
    const padding = 10;
    const weights = Array.from({ length: days }, (_, index) => {
        const hash = (index * 37 + totalViews * 13) % 41;
        return 0.55 + (hash / 41) * 0.9;
    });
    const weightTotal = weights.reduce((sum, value) => sum + value, 0);
    const values = totalViews > 0
        ? weights.map(weight => Math.round((weight / weightTotal) * totalViews))
        : Array(days).fill(0);
    const maxValue = Math.max(...values, 1);
    const points = values.map((value, index) => {
        const x = padding + (index / (days - 1)) * (width - padding * 2);
        const y = height - padding - (value / maxValue) * (height - padding * 2);
        return [x, y];
    });
    const pointText = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

    dom.engagementSparkline.replaceChildren();

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("aria-hidden", "true");

    [0.25, 0.5, 0.75].forEach(ratio => {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", String(padding));
        line.setAttribute("x2", String(width - padding));
        line.setAttribute("y1", String(height * ratio));
        line.setAttribute("y2", String(height * ratio));
        line.setAttribute("class", "admin-spark-grid");
        svg.append(line);
    });

    const area = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    area.setAttribute("points", `${padding},${height - padding} ${pointText} ${width - padding},${height - padding}`);
    area.setAttribute("class", "admin-spark-area");
    svg.append(area);

    const polyline = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    polyline.setAttribute("points", pointText);
    polyline.setAttribute("class", "admin-spark-line");
    svg.append(polyline);

    const last = points[points.length - 1];
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", last[0].toFixed(1));
    dot.setAttribute("cy", last[1].toFixed(1));
    dot.setAttribute("r", "4");
    dot.setAttribute("class", "admin-spark-dot");
    svg.append(dot);

    dom.engagementSparkline.append(svg);
    dom.engagementSparkline.setAttribute(
        "aria-label",
        totalViews > 0
            ? `Mock 14-day engagement trend for ${totalViews.toLocaleString()} views across the demo catalogue.`
            : "Mock engagement trend with no recorded views."
    );
    dom.trendChip.textContent = totalViews > 0
        ? `${days} days · ${formatCompactNumber(totalViews)} views`
        : `${days} days · no views`;
}

/* ————————————————————————————————————————————————
   Import / export
   ———————————————————————————————————————————————— */

function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.rel = "noopener";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function catalogueExportPayload() {
    const featuredState = featuredExportEntries();

    return {
        app: "bastet-admin",
        version: 1,
        exportedAt: new Date().toISOString(),
        summary: {
            titles: catalogue.length,
            featured: featuredState.entries.length,
            featuredSkipped: featuredState.skipped,
            views: catalogue.reduce((sum, movie) => sum + movie.views, 0),
            ratings: catalogue.reduce((sum, movie) => sum + movie.ratingCount, 0)
        },
        titles: catalogue,
        featured: featuredState.entries,
        featuredOrder: [...featured]
    };
}

function exportCatalogueJson() {
    downloadJson(`bastet-catalogue-${new Date().toISOString().slice(0, 10)}.json`, catalogueExportPayload());
    dom.exportNote.textContent = "Full catalogue exported with featured order and analytics fields.";
    showToast("Catalogue JSON downloaded.");
}

function exportFeaturedJson() {
    const { entries, skipped } = featuredExportEntries();

    downloadJson(`bastet-featured-${new Date().toISOString().slice(0, 10)}.json`, entries);
    dom.exportNote.textContent = skipped
        ? `Exported ${entries.length} featured ${plural(entries.length, "entry", "entries")}; ${skipped} skipped for missing TMDB IDs.`
        : `Exported ${entries.length} featured ${plural(entries.length, "entry", "entries")} in FEATURED_MOVIES format.`;
    showToast(
        skipped
            ? `Featured export contains ${entries.length} ${plural(entries.length, "entry", "entries")}; ${skipped} skipped without a TMDB ID.`
            : `Featured export contains ${entries.length} ${plural(entries.length, "entry", "entries")}.`,
        skipped ? "error" : "success"
    );
}

function featuredConfigSnippet() {
    const { entries } = featuredExportEntries();
    return `export const FEATURED_MOVIES = ${JSON.stringify(entries, null, 4)};\n`;
}

async function copyText(value) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();

    if (!copied) {
        throw new Error("Clipboard copy was not available.");
    }
}

async function copyFeaturedSnippet() {
    const { entries, skipped } = featuredExportEntries();

    try {
        await copyText(featuredConfigSnippet());
        showToast(
            skipped
                ? `Copied FEATURED_MOVIES with ${entries.length} entries; ${skipped} skipped without a TMDB ID.`
                : `Copied FEATURED_MOVIES with ${entries.length} ${plural(entries.length, "entry", "entries")}.`,
            skipped ? "error" : "success"
        );
    } catch (error) {
        console.warn("Bastet Admin: could not copy the featured snippet.", error);
        showToast("Clipboard access was unavailable. Download the featured JSON instead.", "error");
    }
}

function importedFeaturedIds(payload, titles) {
    const byId = new Map(titles.map(movie => [movie.id, movie]));
    const byTmdb = new Map(
        titles
            .filter(movie => movie.tmdbId)
            .map(movie => [`${movie.tmdbId}:${movie.mediaType}`, movie])
    );
    const byKey = new Map(
        titles.map(movie => [
            `${normalizeText(movie.title)}:${movie.year}:${movie.mediaType}`,
            movie
        ])
    );
    const ids = [];

    if (Array.isArray(payload.featuredOrder)) {
        payload.featuredOrder.forEach(item => {
            if (typeof item === "string" && byId.has(item)) {
                ids.push(item);
            }
        });
    }

    if (Array.isArray(payload.featured)) {
        payload.featured.forEach(item => {
            if (!item || typeof item !== "object") {
                return;
            }

            const tmdbId = positiveInteger(item.id, 99999999);
            const mediaType = item.mediaType === "tv" ? "tv" : item.mediaType === "movie" ? "movie" : "";
            const matched = (tmdbId && mediaType ? byTmdb.get(`${tmdbId}:${mediaType}`) : null)
                || byKey.get(`${normalizeText(item.query)}:${Number(item.year)}:${mediaType}`);

            if (matched) {
                ids.push(matched.id);
            }
        });
    }

    return [...new Set(ids)].filter(id => byId.has(id));
}

function parseImportedPayload(text, fileName) {
    const parsed = JSON.parse(text);
    const rawTitles = Array.isArray(parsed) ? parsed : parsed?.titles;

    if (!Array.isArray(rawTitles) || rawTitles.length === 0) {
        throw new Error("The file does not contain a non-empty titles array.");
    }

    const titles = [];
    let invalid = 0;

    rawTitles.forEach(raw => {
        const normalized = normalizeMovie(raw);

        if (normalized) {
            titles.push(normalized);
        } else {
            invalid += 1;
        }
    });

    if (titles.length === 0) {
        throw new Error("No valid catalogue titles were found in the file.");
    }

    const featuredIds = Array.isArray(parsed)
        ? []
        : importedFeaturedIds(parsed, titles);

    return {
        fileName,
        titles,
        featuredIds,
        invalid,
        featuredSkipped: Array.isArray(parsed?.featured)
            ? Math.max(0, parsed.featured.length - featuredIds.length)
            : 0
    };
}

async function handleImportFileChange() {
    pendingImport = null;
    dom.importStart.disabled = true;
    dom.importStatus.textContent = "";
    dom.importStatus.dataset.tone = "";

    const file = dom.importFile.files?.[0];

    if (!file) {
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        dom.importStatus.textContent = "That file is larger than 5 MB. Choose a smaller export.";
        dom.importStatus.dataset.tone = "error";
        dom.importFile.value = "";
        return;
    }

    try {
        const text = await file.text();
        const payload = parseImportedPayload(text, file.name);
        pendingImport = payload;
        dom.importStart.disabled = false;

        const details = [
            `${payload.titles.length} ${plural(payload.titles.length, "title", "titles")}`,
            payload.featuredIds.length ? `${payload.featuredIds.length} featured` : "",
            payload.invalid ? `${payload.invalid} invalid skipped` : ""
        ].filter(Boolean).join(", ");

        dom.importStatus.textContent = `Ready to import ${details} from ${file.name}.`;
        dom.importStatus.dataset.tone = payload.invalid ? "warning" : "success";
    } catch (error) {
        console.warn("Bastet Admin: import file could not be read.", error);
        dom.importStatus.textContent = `Could not import that file: ${error.message}`;
        dom.importStatus.dataset.tone = "error";
        dom.importFile.value = "";
    }
}

function importMode() {
    return document.querySelector('input[name="import-mode"]:checked')?.value === "replace"
        ? "replace"
        : "merge";
}

function requestImport() {
    if (!pendingImport) {
        showToast("Choose a valid catalogue JSON file first.", "error");
        return;
    }

    if (importMode() === "replace") {
        openConfirm({
            title: "Replace the catalogue?",
            copy: `This replaces all ${catalogue.length} current titles and the featured order with ${pendingImport.titles.length} imported ${plural(pendingImport.titles.length, "title", "titles")}. This cannot be undone.`,
            label: "Replace catalogue",
            icon: "upload",
            onConfirm: () => performImport("replace")
        });
        return;
    }

    performImport("merge");
}

function performImport(mode) {
    if (!pendingImport) {
        return;
    }

    const imported = pendingImport.titles;
    let nextTitles;
    let added = 0;
    let updated = 0;

    if (mode === "replace") {
        const importedMap = new Map();

        imported.forEach(movie => {
            importedMap.set(movie.id, { ...movie });
        });

        nextTitles = [...importedMap.values()];
        added = nextTitles.length;
    } else {
        const map = new Map(catalogue.map(movie => [movie.id, movie]));
        const byTmdb = new Map(
            catalogue
                .filter(movie => movie.tmdbId)
                .map(movie => [`${movie.tmdbId}:${movie.mediaType}`, movie])
        );
        const byKey = new Map(
            catalogue.map(movie => [
                `${normalizeText(movie.title)}:${movie.year}:${movie.mediaType}`,
                movie
            ])
        );

        imported.forEach(movie => {
            const matches = [
                map.get(movie.id),
                movie.tmdbId ? byTmdb.get(`${movie.tmdbId}:${movie.mediaType}`) : null,
                byKey.get(`${normalizeText(movie.title)}:${movie.year}:${movie.mediaType}`)
            ].filter(Boolean);
            const target = matches[0];

            if (target) {
                const replacement = { ...movie, id: target.id };
                map.set(target.id, replacement);
                if (replacement.tmdbId) {
                    byTmdb.set(`${replacement.tmdbId}:${replacement.mediaType}`, replacement);
                }
                byKey.set(`${normalizeText(replacement.title)}:${replacement.year}:${replacement.mediaType}`, replacement);
                updated += 1;
            } else {
                map.set(movie.id, movie);
                if (movie.tmdbId) {
                    byTmdb.set(`${movie.tmdbId}:${movie.mediaType}`, movie);
                }
                byKey.set(`${normalizeText(movie.title)}:${movie.year}:${movie.mediaType}`, movie);
                added += 1;
            }
        });

        nextTitles = [...map.values()];
    }

    const availableIds = new Set(nextTitles.map(movie => movie.id));
    const nextFeatured = (mode === "replace"
        ? pendingImport.featuredIds
        : [...featured, ...pendingImport.featuredIds]
    ).filter((id, index, list) => availableIds.has(id) && list.indexOf(id) === index);

    const catalogueSaved = persistCatalogue(nextTitles);
    const featuredSaved = persistFeatured(nextFeatured);
    const saved = catalogueSaved && featuredSaved;

    appendAudit([{
        action: "import",
        title: mode === "replace"
            ? `Catalogue replaced with ${imported.length} imported titles`
            : `Catalogue merged with ${imported.length} imported titles`,
        movieId: "",
        from: "",
        to: ""
    }]);

    dom.importFile.value = "";
    dom.importStart.disabled = true;
    pendingImport = null;
    dom.importStatus.textContent = saved
        ? "Import complete. The catalogue and featured order were saved."
        : "Import applied for this session only — browser storage is unavailable.";
    dom.importStatus.dataset.tone = saved ? "success" : "error";

    if (mode === "replace") {
        dom.catalogueSearch.value = "";
        dom.statusFilter.value = "all";
    }

    renderDashboard();
    showToast(
        saved
            ? `Imported ${added + updated} ${plural(added + updated, "title", "titles")} (${added} added, ${updated} updated).`
            : "Imported titles last for this session only — browser storage is unavailable.",
        saved ? "success" : "error"
    );
}

/* ————————————————————————————————————————————————
   TMDB integration
   ———————————————————————————————————————————————— */

function readTmdbToken() {
    return textValue(readStorage(TMDB_TOKEN_KEY), 500);
}

async function resolveTmdbCredentials(force = false) {
    const token = readTmdbToken();

    if (token) {
        return { token, apiKey: "", source: "token" };
    }

    if (!tmdbConfigPromise || force) {
        tmdbConfigPromise = import("../config.js")
            .then(config => ({
                token: textValue(config.TMDB_ACCESS_TOKEN, 500),
                apiKey: textValue(config.TMDB_API_KEY, 100),
                source: "config"
            }))
            .catch(error => {
                console.warn("Bastet Admin: config.js could not be loaded for TMDB credentials.", error);
                return { token: "", apiKey: "", source: "" };
            });
    }

    return tmdbConfigPromise;
}

async function updateTmdbStatus() {
    const token = readTmdbToken();
    const credentials = await resolveTmdbCredentials();
    const configured = Boolean(credentials.token || credentials.apiKey);

    if (configured) {
        const source = token ? "a saved access token" : "the API key in config.js";
        dom.tmdbStatusChip.textContent = token ? "Token saved" : "config.js key";
        dom.tmdbStatusChip.classList.add("admin-chip-strong");
        dom.tmdbStatus.textContent = `TMDB requests will use ${source}. Credentials are not included in exports.`;
        dom.tmdbStatus.dataset.tone = "success";
    } else {
        dom.tmdbStatusChip.textContent = "Not configured";
        dom.tmdbStatusChip.classList.remove("admin-chip-strong");
        dom.tmdbStatus.textContent = "Add a TMDB read access token to enable search and autofill, or add a key to config.js.";
        dom.tmdbStatus.dataset.tone = "warning";
    }
}

function saveTmdbToken() {
    const token = dom.tmdbToken.value.trim();

    if (!token) {
        showToast("Paste a TMDB read access token before saving.", "error");
        dom.tmdbToken.focus();
        return;
    }

    const saved = writeStorage(TMDB_TOKEN_KEY, token);
    dom.tmdbToken.value = "";
    tmdbConfigPromise = null;
    updateTmdbStatus();

    showToast(
        saved
            ? "TMDB token saved in this browser only."
            : "Could not save the TMDB token — browser storage is unavailable.",
        saved ? "success" : "error"
    );
}

function forgetTmdbToken() {
    const removed = removeStorage(TMDB_TOKEN_KEY);
    dom.tmdbToken.value = "";
    tmdbConfigPromise = null;
    updateTmdbStatus();
    showToast(
        removed
            ? "TMDB token removed from this browser."
            : "Could not remove the token — browser storage is unavailable.",
        removed ? "success" : "error"
    );
}

function tmdbErrorMessage(error) {
    if (error?.message === "TMDB_NOT_CONFIGURED") {
        return "TMDB is not configured. Add a read access token in Tools.";
    }

    if (error?.status === 401) {
        return "TMDB rejected the credential. Check the token in Tools.";
    }

    if (error?.status === 429) {
        return "TMDB rate limit reached. Wait a moment and try again.";
    }

    return error?.message || "The TMDB request could not be completed.";
}

async function tmdbRequest(path, params = {}) {
    const credentials = await resolveTmdbCredentials();

    if (!credentials.token && !credentials.apiKey) {
        const error = new Error("TMDB_NOT_CONFIGURED");
        throw error;
    }

    const url = new URL(`${TMDB_API_BASE}${path}`);

    Object.entries({ language: "en-US", ...params }).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
            url.searchParams.set(key, String(value));
        }
    });

    if (!credentials.token && credentials.apiKey) {
        url.searchParams.set("api_key", credentials.apiKey);
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    if (tmdbRequestController) {
        tmdbRequestController.abort();
    }

    tmdbRequestController = controller;

    try {
        const response = await fetch(url, {
            headers: credentials.token
                ? { Accept: "application/json", Authorization: `Bearer ${credentials.token}` }
                : { Accept: "application/json" },
            signal: controller.signal
        });
        const payload = await response.json().catch(() => null);

        if (!response.ok) {
            const error = new Error(
                payload?.status_message || `TMDB request failed with status ${response.status}.`
            );
            error.status = response.status;
            throw error;
        }

        if (!payload) {
            throw new Error("TMDB returned an unreadable response.");
        }

        return payload;
    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error("The TMDB request timed out. Try again.");
        }

        throw error;
    } finally {
        window.clearTimeout(timeout);

        if (tmdbRequestController === controller) {
            tmdbRequestController = null;
        }
    }
}

function openTmdbSearch() {
    dom.tmdbQuery.value = dom.movieTitle.value.trim();
    dom.tmdbType.value = dom.movieType.value === "tv" ? "tv" : dom.movieType.value === "movie" ? "movie" : "multi";
    dom.tmdbResults.replaceChildren();
    dom.tmdbSearchStatus.textContent = "";
    dom.tmdbSearchStatus.dataset.tone = "";
    dom.tmdbEmpty.hidden = false;
    dom.tmdbDialog.showModal();
    syncModalState();

    requestAnimationFrame(() => {
        dom.tmdbQuery.focus();
        dom.tmdbQuery.select();
    });
}

function closeTmdbSearch() {
    if (dom.tmdbDialog.open) {
        dom.tmdbDialog.close();
    }

    syncModalState();
}

function tmdbResultYear(item) {
    const date = item.release_date || item.first_air_date || "";
    return date ? date.slice(0, 4) : "—";
}

function renderTmdbResults(results, query) {
    dom.tmdbResults.replaceChildren();
    dom.tmdbEmpty.hidden = results.length > 0;
    dom.tmdbSearchStatus.textContent = results.length
        ? `${results.length} ${plural(results.length, "result", "results")} for “${query}”. Pick one to fill the form.`
        : `No TMDB results for “${query}”. Try another title or type.`;
    dom.tmdbSearchStatus.dataset.tone = results.length ? "success" : "warning";

    const emptyTitle = dom.tmdbEmpty.querySelector("h3");
    const emptyCopy = dom.tmdbEmpty.querySelector("p");

    if (!results.length && emptyTitle && emptyCopy) {
        emptyTitle.textContent = "No matching TMDB titles";
        emptyCopy.textContent = "Try a shorter title, switch the type, or add a token in Tools if TMDB is not configured.";
    }

    results.slice(0, 12).forEach(item => {
        const mediaType = item.media_type === "tv" ? "tv" : item.media_type === "movie" ? "movie" : dom.tmdbType.value;
        const article = createEl("article", "admin-tmdb-result");
        article.setAttribute("role", "listitem");

        article.append(createPosterThumb({ posterPath: item.poster_path || "" }, "admin-tmdb-result-poster"));

        const main = createEl("div", "admin-tmdb-result-main");
        const heading = createEl("div", "admin-tmdb-result-heading");
        const title = createEl("strong", "", item.title || item.name || "Untitled");
        const meta = createEl(
            "span",
            "admin-tmdb-result-meta",
            `${tmdbResultYear(item)} · ${MEDIA_LABELS[mediaType] || "Title"}${item.vote_average ? ` · ★ ${item.vote_average.toFixed(1)}` : ""}`
        );
        heading.append(title, meta);

        const overview = createEl(
            "p",
            "admin-tmdb-result-copy",
            item.overview || "No overview available from TMDB."
        );

        const pick = createEl("button", "admin-button admin-button-quiet admin-button-sm");
        const pickIcon = createEl("span", "material-symbols-rounded", "cloud_download");
        pickIcon.setAttribute("aria-hidden", "true");
        pick.type = "button";
        pick.dataset.tmdbPick = String(item.id);
        pick.dataset.mediaType = mediaType;
        pick.append(pickIcon, document.createTextNode("Use this title"));

        main.append(heading, overview, pick);
        article.append(main);
        dom.tmdbResults.append(article);
    });
}

async function searchTmdb(event) {
    event.preventDefault();
    const query = dom.tmdbQuery.value.trim();

    if (!query) {
        dom.tmdbSearchStatus.textContent = "Enter a title to search TMDB.";
        dom.tmdbSearchStatus.dataset.tone = "error";
        dom.tmdbQuery.focus();
        return;
    }

    const type = dom.tmdbType.value;
    dom.tmdbSubmit.disabled = true;
    dom.tmdbResults.replaceChildren();
    dom.tmdbEmpty.hidden = true;
    dom.tmdbSearchStatus.textContent = `Searching TMDB for “${query}”…`;
    dom.tmdbSearchStatus.dataset.tone = "";

    try {
        const payload = await tmdbRequest(`/search/${type}`, {
            query,
            include_adult: "false",
            page: 1
        });
        const results = (payload.results || []).filter(item =>
            type === "multi"
                ? item.media_type === "movie" || item.media_type === "tv"
                : true
        );
        renderTmdbResults(results, query);
    } catch (error) {
        console.warn("Bastet Admin: TMDB search failed.", error);
        dom.tmdbEmpty.hidden = false;
        dom.tmdbSearchStatus.textContent = tmdbErrorMessage(error);
        dom.tmdbSearchStatus.dataset.tone = "error";
    } finally {
        dom.tmdbSubmit.disabled = false;
    }
}

function tmdbCertification(details, mediaType) {
    if (mediaType === "movie") {
        const regions = details.release_dates?.results || [];
        const region = regions.find(item => item.iso_3166_1 === "US") || regions[0];
        const entry = region?.release_dates?.find(item => item.certification);

        return CERTIFICATIONS.includes(entry?.certification) ? entry.certification : "";
    }

    const regions = details.content_ratings?.results || [];
    const region = regions.find(item => item.iso_3166_1 === "US") || regions[0];
    return CERTIFICATIONS.includes(region?.rating) ? region.rating : "";
}

function applyTmdbDetails(details, mediaType, { closeDialog = false } = {}) {
    const isTv = mediaType === "tv";
    const genre = details.genres?.[0]?.name || "";
    const date = details.release_date || details.first_air_date || "";
    const logo = details.images?.logos?.find(item => item.iso_639_1 === "en")
        || details.images?.logos?.[0]
        || null;
    const cast = (details.credits?.cast || []).slice(0, 12).map(person => person.name).filter(Boolean);
    const director = isTv
        ? (details.created_by || []).map(person => person.name).filter(Boolean).slice(0, 3).join(", ")
        : (details.credits?.crew || []).find(person => person.job === "Director")?.name || "";

    dom.movieTitle.value = details.title || details.name || dom.movieTitle.value;
    dom.movieYear.value = date ? date.slice(0, 4) : dom.movieYear.value;
    dom.movieType.value = isTv ? "tv" : "movie";

    if (genre) {
        ensureSelectOption(dom.movieGenre, genre);
        dom.movieGenre.value = genre;
    }

    dom.movieRating.value = details.vote_average > 0
        ? String(Math.round(details.vote_average * 10) / 10)
        : dom.movieRating.value;
    dom.movieSynopsis.value = details.overview || dom.movieSynopsis.value;
    dom.movieTmdbId.value = String(details.id || "");
    dom.moviePosterPath.value = details.poster_path || "";
    dom.movieBackdropPath.value = details.backdrop_path || "";
    dom.movieLogoPath.value = logo?.file_path || "";
    dom.movieCast.value = cast.join(", ");
    dom.movieDirector.value = director.slice(0, 100);
    dom.movieRuntime.value = details.runtime
        ? String(details.runtime)
        : details.episode_run_time?.[0]
            ? String(details.episode_run_time[0])
            : "";
    dom.movieSeasons.value = isTv && details.number_of_seasons ? String(details.number_of_seasons) : "";
    dom.movieEpisodes.value = isTv && details.number_of_episodes ? String(details.number_of_episodes) : "";
    dom.movieReleaseDate.value = date || "";
    dom.movieCertification.value = tmdbCertification(details, mediaType);
    dom.movieImdb.value = details.external_ids?.imdb_id || "";
    dom.movieTvdb.value = details.external_ids?.tvdb_id ? String(details.external_ids.tvdb_id) : "";

    updateMediaTypeFields();
    updateSynopsisCount();
    updateArtworkPreviews();
    clearMovieErrors();

    if (closeDialog) {
        closeTmdbSearch();
    }

    showToast(`Filled the form from TMDB #${details.id}.`);
}

async function loadTmdbDetails(id, mediaType, options = {}) {
    const isTv = mediaType === "tv";
    const append = isTv
        ? "credits,external_ids,images,content_ratings"
        : "credits,external_ids,images,release_dates";

    return tmdbRequest(`/${isTv ? "tv" : "movie"}/${id}`, {
        append_to_response: append,
        include_image_language: "en,null"
    });
}

async function pickTmdbResult(id, mediaType) {
    if (!id) {
        return;
    }

    dom.tmdbSearchStatus.textContent = "Loading TMDB details…";
    dom.tmdbSearchStatus.dataset.tone = "";

    try {
        const details = await loadTmdbDetails(id, mediaType);
        applyTmdbDetails(details, mediaType, { closeDialog: true });
        requestAnimationFrame(() => {
            dom.movieTitle.focus();
        });
    } catch (error) {
        console.warn("Bastet Admin: TMDB details could not be loaded.", error);
        dom.tmdbSearchStatus.textContent = tmdbErrorMessage(error);
        dom.tmdbSearchStatus.dataset.tone = "error";
    }
}

async function fetchTmdbFromForm() {
    const id = positiveInteger(dom.movieTmdbId.value, 99999999);
    const mediaType = dom.movieType.value === "tv" ? "tv" : "movie";

    if (!id) {
        if (dom.movieTitle.value.trim()) {
            openTmdbSearch();
            return;
        }

        const field = dom.movieForm.querySelector('[data-field="tmdbId"]');
        const input = field?.querySelector("input");
        input?.setAttribute("aria-invalid", "true");
        const error = field?.querySelector(".admin-field-error");

        if (error) {
            error.textContent = "Enter a TMDB ID or use Search TMDB.";
            error.hidden = false;
        }

        dom.movieTmdbId.focus();
        return;
    }

    dom.movieTmdbFetch.disabled = true;
    dom.movieTmdbFetch.lastChild.textContent = " Loading…";

    try {
        const details = await loadTmdbDetails(id, mediaType);
        applyTmdbDetails(details, mediaType);
    } catch (error) {
        console.warn("Bastet Admin: TMDB autofill failed.", error);
        const field = dom.movieForm.querySelector('[data-field="tmdbId"]');
        const errorNode = field?.querySelector(".admin-field-error");

        if (errorNode) {
            errorNode.textContent = tmdbErrorMessage(error);
            errorNode.hidden = false;
        }

        showToast(tmdbErrorMessage(error), "error");
    } finally {
        dom.movieTmdbFetch.disabled = false;
        dom.movieTmdbFetch.lastChild.textContent = " Fetch";
    }
}

/* ————————————————————————————————————————————————
   Artwork file previews
   ———————————————————————————————————————————————— */

function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.addEventListener("load", () => resolve(String(reader.result || "")));
        reader.addEventListener("error", () => reject(new Error("The image could not be read.")));
        reader.readAsDataURL(file);
    });
}

async function handleArtFileChange(input) {
    const file = input.files?.[0];
    const targetId = input.dataset.artTarget;
    const target = targetId ? document.getElementById(targetId) : null;

    if (!file || !target) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        showToast("Choose a PNG, JPEG, WebP or GIF image.", "error");
        input.value = "";
        return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
        showToast("Choose an image smaller than 300 KB for local preview.", "error");
        input.value = "";
        return;
    }

    try {
        const dataUrl = await readFileAsDataUrl(file);
        target.value = dataUrl;
        const field = target.closest(".admin-field");
        const error = field?.querySelector(".admin-field-error");

        if (error) {
            error.hidden = true;
            error.textContent = "";
        }

        target.removeAttribute("aria-invalid");
        updateArtworkPreviews();
        showToast("Local image preview added. Use a CDN URL for production.");
    } catch (error) {
        console.warn("Bastet Admin: image file could not be read.", error);
        showToast("The image could not be read. Try another file.", "error");
    } finally {
        input.value = "";
    }
}

/* ————————————————————————————————————————————————
   Workspace tabs
   ———————————————————————————————————————————————— */

const PANEL_TITLES = {
    overview: "Catalogue dashboard",
    catalogue: "Catalogue titles",
    featured: "Featured titles",
    moderation: "Moderation queue",
    tools: "Import, export & TMDB"
};

function activatePanel(name, { focusPanel = false, focusTab = false } = {}) {
    const target = dom.sectionTabs.find(tab => tab.dataset.panel === name);
    const targetPanel = dom.tabPanels.find(panel => panel.dataset.panel === name);

    if (!target || !targetPanel) {
        return;
    }

    activePanel = name;

    dom.sectionTabs.forEach(tab => {
        const selected = tab === target;
        tab.classList.toggle("is-active", selected);
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
    });

    dom.tabPanels.forEach(panel => {
        panel.hidden = panel !== targetPanel;
    });

    document.title = `${PANEL_TITLES[name] || "Catalogue dashboard"} — Bastet Admin`;

    if (focusTab) {
        target.focus();
    }

    if (focusPanel) {
        targetPanel.focus({ preventScroll: true });
    }
}

function updateTabCounts() {
    dom.featuredTabCount.textContent = String(featured.length);
    dom.moderationTabCount.textContent = String(moderationQueue().length);
}

/* ————————————————————————————————————————————————
   Login
   ———————————————————————————————————————————————— */

function clearLoginErrors() {
    dom.loginForm.querySelectorAll(".admin-field-error").forEach(error => {
        error.hidden = true;
        error.textContent = "";
    });
    dom.loginForm.querySelectorAll("[aria-invalid]").forEach(input => {
        input.removeAttribute("aria-invalid");
    });
    dom.loginError.hidden = true;
    dom.loginError.textContent = "";
}

function setLoginFieldError(fieldName, message) {
    const field = dom.loginForm.querySelector(`[data-field="${fieldName}"]`);

    if (!field) {
        return null;
    }

    const input = field.querySelector("input");
    const error = field.querySelector(".admin-field-error");

    if (!input || !error) {
        return input;
    }

    if (message) {
        error.textContent = message;
        error.hidden = false;
        input.setAttribute("aria-invalid", "true");
    } else {
        error.hidden = true;
        error.textContent = "";
        input.removeAttribute("aria-invalid");
    }

    return input;
}

function validateLogin() {
    clearLoginErrors();

    let firstInvalid = null;
    const email = dom.loginEmail.value.trim();
    const password = dom.loginPassword.value;

    if (!email) {
        firstInvalid ||= setLoginFieldError("email", "Enter your email address.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        firstInvalid ||= setLoginFieldError("email", "Enter a valid email address.");
    } else {
        setLoginFieldError("email", "");
    }

    if (!password) {
        const passwordInput = setLoginFieldError("password", "Enter your password.");
        firstInvalid ||= passwordInput;
    } else {
        setLoginFieldError("password", "");
    }

    return firstInvalid;
}

function handleLogin(event) {
    event.preventDefault();

    const firstInvalid = validateLogin();

    if (firstInvalid) {
        firstInvalid.focus();
        return;
    }

    const emailMatches = dom.loginEmail.value.trim().toLowerCase() === DEMO_EMAIL;
    const passwordMatches = dom.loginPassword.value === DEMO_PASSWORD;

    if (!emailMatches || !passwordMatches) {
        dom.loginError.textContent = "Those credentials don't match the demo account. Use the credentials shown below.";
        dom.loginError.hidden = false;
        dom.loginPassword.focus();
        dom.loginPassword.select();
        return;
    }

    writeSession();
    showDashboard();
    showToast("Signed in to the demo admin workspace.");
}

/* ————————————————————————————————————————————————
   Add / edit form
   ———————————————————————————————————————————————— */

function clearMovieErrors() {
    dom.movieForm.querySelectorAll(".admin-field-error").forEach(error => {
        error.hidden = true;
        error.textContent = "";
    });
    dom.movieForm.querySelectorAll("[aria-invalid]").forEach(input => {
        input.removeAttribute("aria-invalid");
    });
    dom.movieFormError.hidden = true;
    dom.movieFormError.textContent = "";
}

function clearMovieFieldError(field) {
    const input = field.querySelector("input, select, textarea");
    const error = field.querySelector(".admin-field-error");

    if (input) {
        input.removeAttribute("aria-invalid");
    }

    if (error) {
        error.hidden = true;
        error.textContent = "";
    }

    dom.movieFormError.hidden = true;
}

function updateSynopsisCount() {
    dom.synopsisCount.textContent = String(dom.movieSynopsis.value.length);
}

function artworkUrl(value, size) {
    const text = String(value ?? "").trim();

    if (!text) {
        return "";
    }

    return text.startsWith("/") ? `${TMDB_IMAGE_BASE}${size}${text}` : text;
}

function ensureSelectOption(select, value, label = value) {
    if (!value) {
        return;
    }

    if (![...select.options].some(option => option.value === value)) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        select.append(option);
    }
}

function updateMediaTypeFields() {
    const isTv = dom.movieType.value === "tv";

    dom.movieForm.querySelectorAll("[data-tv-only]").forEach(field => {
        field.hidden = !isTv;
    });

    dom.movieReleaseLabelText.textContent = isTv ? "First air date" : "Release date";
    dom.movieRuntimeLabelText.textContent = isTv ? "Episode runtime (min)" : "Runtime (min)";
    dom.movieDirectorLabelText.textContent = isTv ? "Creator" : "Director";
}

function updateArtworkPreview(container, value, iconName, size) {
    const placeholder = createEl("span", "admin-art-placeholder material-symbols-rounded", iconName);
    placeholder.setAttribute("aria-hidden", "true");
    container.replaceChildren(placeholder);
    container.classList.remove("has-image");

    if (!value || !isValidImageReference(value)) {
        return;
    }

    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
        image.remove();
        container.classList.remove("has-image");
        container.replaceChildren(placeholder);
    });
    image.src = artworkUrl(value, size);
    container.classList.add("has-image");
    container.append(image);
}

function updateArtworkPreviews() {
    updateArtworkPreview(dom.posterPreview, dom.moviePosterPath.value, "image", "w342");
    updateArtworkPreview(dom.backdropPreview, dom.movieBackdropPath.value, "landscape", "w780");
    updateArtworkPreview(dom.logoPreview, dom.movieLogoPath.value, "branding_watermark", "w300");
}

function readMovieForm() {
    return {
        title: dom.movieTitle.value.trim(),
        year: dom.movieYear.value.trim(),
        mediaType: dom.movieType.value,
        genre: dom.movieGenre.value,
        status: dom.movieStatus.value,
        rating: dom.movieRating.value.trim(),
        synopsis: dom.movieSynopsis.value.trim(),
        tmdbId: dom.movieTmdbId.value.trim(),
        posterPath: dom.moviePosterPath.value.trim(),
        backdropPath: dom.movieBackdropPath.value.trim(),
        logoPath: dom.movieLogoPath.value.trim(),
        cast: dom.movieCast.value,
        director: dom.movieDirector.value.trim(),
        runtime: dom.movieRuntime.value.trim(),
        seasons: dom.movieSeasons.value.trim(),
        episodes: dom.movieEpisodes.value.trim(),
        releaseDate: dom.movieReleaseDate.value,
        certification: dom.movieCertification.value,
        imdb: dom.movieImdb.value.trim(),
        tvdb: dom.movieTvdb.value.trim()
    };
}

function validateMovie(values) {
    const errors = new Map();
    const yearNumber = Number(values.year);

    if (!values.title) {
        errors.set("title", "Enter a title.");
    } else if (values.title.length > 120) {
        errors.set("title", "Keep the title under 120 characters.");
    }

    if (!values.year) {
        errors.set("year", "Enter a release year.");
    } else if (!Number.isInteger(yearNumber)) {
        errors.set("year", "Enter a whole year.");
    } else if (yearNumber < MIN_YEAR || yearNumber > MAX_YEAR) {
        errors.set("year", `Enter a year between ${MIN_YEAR} and ${MAX_YEAR}.`);
    }

    if (!["movie", "tv"].includes(values.mediaType)) {
        errors.set("mediaType", "Choose a movie or TV show.");
    }

    if (!values.genre) {
        errors.set("genre", "Choose a genre.");
    } else if (!GENRES.includes(values.genre)) {
        errors.set("genre", "Choose a genre from the list.");
    }

    if (!Object.hasOwn(STATUS_LABELS, values.status)) {
        errors.set("status", "Choose a status.");
    }

    if (values.rating !== "") {
        const rating = Number(values.rating);

        if (!Number.isFinite(rating) || rating < 0 || rating > 10) {
            errors.set("rating", "Enter a rating from 0 to 10.");
        }
    }

    if (values.synopsis.length > 280) {
        errors.set("synopsis", "Keep the synopsis under 280 characters.");
    }

    if (values.tmdbId !== "") {
        const tmdbId = Number(values.tmdbId);

        if (!Number.isInteger(tmdbId) || tmdbId < 1 || tmdbId > 99999999) {
            errors.set("tmdbId", "Enter a positive whole TMDB ID.");
        }
    }

    [
        ["posterPath", "poster"],
        ["backdropPath", "backdrop"],
        ["logoPath", "logo"]
    ].forEach(([field, label]) => {
        if (values[field] && !isValidImageReference(values[field])) {
            errors.set(field, `Enter a TMDB path, an HTTPS URL or a small local ${label} image.`);
        }
    });

    const cast = stringList(values.cast, 31, 81);

    if (cast.length > 30) {
        errors.set("cast", "List no more than 30 cast members.");
    } else if (cast.some(name => name.length > 80)) {
        errors.set("cast", "Keep each cast name under 80 characters.");
    }

    if (values.director.length > 100) {
        errors.set("director", "Keep the director or creator under 100 characters.");
    }

    if (values.runtime !== "") {
        const runtime = Number(values.runtime);

        if (!Number.isInteger(runtime) || runtime < 1 || runtime > 600) {
            errors.set("runtime", "Enter a runtime from 1 to 600 minutes.");
        }
    }

    if (values.mediaType === "tv") {
        if (values.seasons !== "") {
            const seasons = Number(values.seasons);

            if (!Number.isInteger(seasons) || seasons < 1 || seasons > 100) {
                errors.set("seasons", "Enter a season count from 1 to 100.");
            }
        }

        if (values.episodes !== "") {
            const episodes = Number(values.episodes);

            if (!Number.isInteger(episodes) || episodes < 1 || episodes > 10000) {
                errors.set("episodes", "Enter an episode count from 1 to 10000.");
            }
        }
    }

    if (values.releaseDate) {
        const normalizedDate = isoDateOnly(values.releaseDate);
        const releaseYear = Number(values.releaseDate.slice(0, 4));

        if (!normalizedDate) {
            errors.set("releaseDate", "Enter a valid date.");
        } else if (!Number.isInteger(releaseYear) || releaseYear < MIN_YEAR || releaseYear > MAX_YEAR) {
            errors.set("releaseDate", `Enter a date between ${MIN_YEAR} and ${MAX_YEAR}.`);
        }
    }

    if (values.certification && !CERTIFICATIONS.includes(values.certification)) {
        errors.set("certification", "Choose a certification from the list.");
    }

    if (values.imdb && !/^tt\d{5,12}$/i.test(values.imdb)) {
        errors.set("imdb", "Use an IMDb ID such as tt1234567.");
    }

    if (values.tvdb && !/^\d{1,10}$/.test(values.tvdb)) {
        errors.set("tvdb", "Use a numeric TVDB ID.");
    }

    if (!errors.has("title") && !errors.has("year") && !errors.has("mediaType")) {
        const duplicate = catalogue.some(movie =>
            movie.id !== editingId &&
            normalizeText(movie.title) === normalizeText(values.title) &&
            movie.year === yearNumber &&
            movie.mediaType === values.mediaType
        );

        if (duplicate) {
            errors.set("title", "A title with this name and year already exists.");
        }
    }

    return errors;
}

function renderMovieErrors(errors) {
    clearMovieErrors();

    const order = [
        "title", "year", "mediaType", "genre", "status", "rating",
        "tmdbId", "posterPath", "backdropPath", "logoPath", "cast",
        "director", "runtime", "seasons", "episodes", "releaseDate",
        "certification", "imdb", "tvdb", "synopsis"
    ];
    let firstInput = null;

    order.forEach(name => {
        const message = errors.get(name);

        if (!message) {
            return;
        }

        const field = dom.movieForm.querySelector(`[data-field="${name}"]`);

        if (!field) {
            return;
        }

        const input = field.querySelector("input, select, textarea");
        const error = field.querySelector(".admin-field-error");

        if (input) {
            input.setAttribute("aria-invalid", "true");

            if (!firstInput) {
                firstInput = input;
            }
        }

        if (error) {
            error.textContent = message;
            error.hidden = false;
        }
    });

    if (firstInput) {
        firstInput.focus();
    }
}

function openMovieDialog(movie = null) {
    if (dom.movieDialog.open) {
        return;
    }

    editingId = movie?.id ?? null;
    dom.movieForm.reset();
    clearMovieErrors();

    dom.movieDialogEyebrow.textContent = movie ? "EDIT CATALOGUE ENTRY" : "NEW CATALOGUE ENTRY";
    dom.movieDialogTitle.textContent = movie
        ? (movie.mediaType === "tv" ? "Edit TV show" : "Edit movie")
        : "Add movie";
    dom.movieDialogSub.textContent = movie
        ? "Update this demo catalogue entry."
        : "Add a title to the local demo catalogue.";
    dom.movieSaveIcon.textContent = movie ? "check" : "add";
    dom.movieSaveLabel.textContent = movie ? "Save changes" : "Add to catalogue";

    if (movie) {
        dom.movieTitle.value = movie.title;
        dom.movieYear.value = String(movie.year);
        dom.movieType.value = movie.mediaType;

        if (![...dom.movieGenre.options].some(option => option.value === movie.genre)) {
            const customGenre = document.createElement("option");
            customGenre.value = movie.genre;
            customGenre.textContent = movie.genre;
            dom.movieGenre.append(customGenre);
        }

        dom.movieGenre.value = movie.genre;
        dom.movieStatus.value = movie.status;
        dom.movieRating.value = movie.rating === null ? "" : String(movie.rating);
        dom.movieSynopsis.value = movie.synopsis || "";
        dom.movieTmdbId.value = movie.tmdbId === null ? "" : String(movie.tmdbId);
        dom.moviePosterPath.value = movie.posterPath || "";
        dom.movieBackdropPath.value = movie.backdropPath || "";
        dom.movieLogoPath.value = movie.logoPath || "";
        dom.movieCast.value = movie.cast.join(", ");
        dom.movieDirector.value = movie.director || "";
        dom.movieRuntime.value = movie.runtime === null ? "" : String(movie.runtime);
        dom.movieSeasons.value = movie.seasons === null ? "" : String(movie.seasons);
        dom.movieEpisodes.value = movie.episodes === null ? "" : String(movie.episodes);
        dom.movieReleaseDate.value = movie.releaseDate || "";
        dom.movieCertification.value = movie.certification || "";
        dom.movieImdb.value = movie.externalIds.imdb || "";
        dom.movieTvdb.value = movie.externalIds.tvdb || "";
    }

    updateMediaTypeFields();
    updateSynopsisCount();
    updateArtworkPreviews();
    dom.movieDialog.showModal();
    syncModalState();

    requestAnimationFrame(() => {
        dom.movieTitle.focus();
    });
}

function closeMovieDialog() {
    if (dom.movieDialog.open) {
        dom.movieDialog.close();
    }

    editingId = null;
    syncModalState();
}

function saveMovie(event) {
    event.preventDefault();

    const values = readMovieForm();
    const errors = validateMovie(values);

    if (errors.size > 0) {
        renderMovieErrors(errors);
        return;
    }

    const wasEditing = Boolean(editingId);
    const existing = wasEditing
        ? catalogue.find(movie => movie.id === editingId)
        : null;

    if (wasEditing && !existing) {
        dom.movieFormError.textContent = "This title is no longer in the catalogue. Close the form and try again.";
        dom.movieFormError.hidden = false;
        return;
    }

    const year = Number(values.year);
    const rating = values.rating === "" ? null : Math.round(Number(values.rating) * 10) / 10;
    const now = new Date().toISOString();
    const isTv = values.mediaType === "tv";
    const base = {
        title: values.title,
        year,
        mediaType: values.mediaType,
        genre: values.genre,
        status: values.status,
        rating,
        synopsis: values.synopsis,
        tmdbId: positiveInteger(values.tmdbId, 99999999),
        posterPath: imageReference(values.posterPath),
        backdropPath: imageReference(values.backdropPath),
        logoPath: imageReference(values.logoPath),
        cast: stringList(values.cast, 30, 80),
        director: textValue(values.director, 100),
        runtime: positiveInteger(values.runtime, 600),
        seasons: isTv ? positiveInteger(values.seasons, 100) : null,
        episodes: isTv ? positiveInteger(values.episodes, 10000) : null,
        releaseDate: isoDateOnly(values.releaseDate),
        certification: CERTIFICATIONS.includes(values.certification) ? values.certification : "",
        externalIds: {
            imdb: textValue(values.imdb, 24),
            tvdb: textValue(values.tvdb, 24)
        }
    };

    let next;
    let savedId;
    let savedMovie;
    let statusChanged = false;

    if (wasEditing) {
        statusChanged = existing.status !== values.status;
        const history = statusChanged
            ? [
                ...existing.moderationHistory,
                {
                    at: now,
                    action: "status",
                    flag: "",
                    by: "demo-admin",
                    from: existing.status,
                    to: values.status
                }
            ]
            : existing.moderationHistory;
        savedMovie = normalizeMovie({
            ...existing,
            ...base,
            moderationHistory: history,
            updatedAt: now
        });

        if (!savedMovie) {
            dom.movieFormError.textContent = "This title could not be saved. Check the fields and try again.";
            dom.movieFormError.hidden = false;
            return;
        }

        next = catalogue.map(movie => movie.id === editingId ? savedMovie : movie);
        savedId = existing.id;
    } else {
        savedMovie = normalizeMovie({
            id: makeId(),
            ...base,
            views: 0,
            ratingCount: 0,
            lastViewedAt: null,
            flags: [],
            moderationHistory: [],
            addedAt: now,
            updatedAt: now
        });

        if (!savedMovie) {
            dom.movieFormError.textContent = "This title could not be created. Check the fields and try again.";
            dom.movieFormError.hidden = false;
            return;
        }

        next = [savedMovie, ...catalogue];
        savedId = savedMovie.id;
    }

    const saved = persistCatalogue(next);

    if (statusChanged) {
        appendAudit([{
            action: "status",
            title: savedMovie.title,
            movieId: savedMovie.id,
            from: existing.status,
            to: savedMovie.status
        }]);
    }

    closeMovieDialog();
    renderDashboard();
    activatePanel("catalogue");

    let message;

    if (saved) {
        message = wasEditing
            ? `Changes saved for “${values.title}”.`
            : `“${values.title}” added to the demo catalogue.`;
    } else {
        message = wasEditing
            ? `“${values.title}” updated for this session only — browser storage is unavailable.`
            : `“${values.title}” added for this session only — browser storage is unavailable.`;
    }

    showToast(message, saved ? "success" : "error");
    focusRowAction(savedId);
}

/* ————————————————————————————————————————————————
   Confirmation dialog (delete / reset)
   ———————————————————————————————————————————————— */

function openConfirm({ title, copy, label, icon, onConfirm }) {
    pendingConfirm = onConfirm;
    dom.confirmTitle.textContent = title;
    dom.confirmCopy.textContent = copy;
    dom.confirmActionLabel.textContent = label;
    dom.confirmActionIcon.textContent = icon;
    dom.confirmDialog.showModal();
    syncModalState();

    requestAnimationFrame(() => {
        dom.confirmCancel.focus();
    });
}

function requestDelete(id) {
    const movie = catalogue.find(item => item.id === id);

    if (!movie) {
        showToast("That title is no longer in the catalogue.", "error");
        return;
    }

    openConfirm({
        title: "Remove this title?",
        copy: `“${movie.title}” (${movie.year}) will be removed from the demo catalogue.`,
        label: "Delete title",
        icon: "delete",
        onConfirm: () => {
            const next = catalogue.filter(item => item.id !== id);
            const saved = persistCatalogue(next);

            if (featured.includes(id)) {
                persistFeatured(featured.filter(item => item !== id));
            }

            renderDashboard();
            showToast(
                saved
                    ? `“${movie.title}” removed from the demo catalogue.`
                    : `“${movie.title}” removed for this session only — browser storage is unavailable.`,
                saved ? "success" : "error"
            );
            focusRowAction("");
        }
    });
}

function requestReset() {
    openConfirm({
        title: "Reset demo data?",
        copy: "This replaces the catalogue, featured order and audit log with the original sample data. Any additions, edits or deletions will be lost.",
        label: "Reset data",
        icon: "refresh",
        onConfirm: () => {
            const savedCatalogue = persistCatalogue(seedCatalogue());
            const savedFeatured = persistFeatured(normalizeFeaturedIds(DEFAULT_FEATURED_IDS));
            const savedAudit = persistAuditLog(seedAuditLog());
            const saved = savedCatalogue && savedFeatured && savedAudit;

            selectedModeration.clear();
            pendingImport = null;
            dom.catalogueSearch.value = "";
            dom.statusFilter.value = "all";
            dom.importFile.value = "";
            dom.importStart.disabled = true;
            dom.importStatus.textContent = "";
            renderDashboard();
            showToast(
                saved
                    ? "Demo workspace reset to the original sample data."
                    : "Demo workspace reset for this session only — browser storage is unavailable.",
                saved ? "success" : "error"
            );
        }
    });
}

function handleLogout() {
    clearSession();

    if (dom.movieDialog.open) {
        dom.movieDialog.close();
    }

    if (dom.confirmDialog.open) {
        dom.confirmDialog.close();
    }

    if (dom.tmdbDialog.open) {
        dom.tmdbDialog.close();
    }

    dom.catalogueSearch.value = "";
    dom.statusFilter.value = "all";
    activePanel = "overview";
    showLogin({ focus: true });
    showToast("Signed out of the demo admin workspace.");
}

/* ————————————————————————————————————————————————
   Events and boot
   ———————————————————————————————————————————————— */

function bindLogin() {
    dom.loginForm.addEventListener("submit", handleLogin);

    dom.fillDemo.addEventListener("click", () => {
        dom.loginEmail.value = DEMO_EMAIL;
        dom.loginPassword.value = DEMO_PASSWORD;
        clearLoginErrors();
        dom.loginSubmit.focus();
        showToast("Demo credentials filled. Select Sign in to continue.");
    });

    [dom.loginEmail, dom.loginPassword].forEach(input => {
        input.addEventListener("input", () => {
            const field = input.closest(".admin-field");
            const error = field?.querySelector(".admin-field-error");

            input.removeAttribute("aria-invalid");

            if (error) {
                error.hidden = true;
                error.textContent = "";
            }

            dom.loginError.hidden = true;
            dom.loginError.textContent = "";
        });
    });
}

function bindDashboard() {
    dom.addMovieButton.addEventListener("click", () => openMovieDialog(null));
    dom.resetDemoButton.addEventListener("click", requestReset);
    dom.logoutButton.addEventListener("click", handleLogout);

    dom.catalogueSearch.addEventListener("input", renderTable);
    dom.statusFilter.addEventListener("change", renderTable);

    dom.clearSearch.addEventListener("click", () => {
        dom.catalogueSearch.value = "";
        renderTable();
        dom.catalogueSearch.focus();
    });

    dom.emptyAction.addEventListener("click", () => {
        if (dom.emptyAction.dataset.action === "clear") {
            clearFilters({ focus: true });
            return;
        }

        openMovieDialog(null);
    });

    dom.tableBody.addEventListener("click", event => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest("button[data-action]");

        if (!button) {
            return;
        }

        const { action, id } = button.dataset;

        if (action === "edit") {
            const movie = catalogue.find(item => item.id === id);

            if (movie) {
                openMovieDialog(movie);
            } else {
                showToast("That title is no longer in the catalogue.", "error");
            }

            return;
        }

        if (action === "delete") {
            requestDelete(id);
        }
    });

    dom.sectionTabs.forEach((tab, index) => {
        tab.addEventListener("click", () => {
            activatePanel(tab.dataset.panel);
        });

        tab.addEventListener("keydown", event => {
            const lastIndex = dom.sectionTabs.length - 1;
            let nextIndex = null;

            if (event.key === "ArrowRight") {
                nextIndex = index === lastIndex ? 0 : index + 1;
            } else if (event.key === "ArrowLeft") {
                nextIndex = index === 0 ? lastIndex : index - 1;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = lastIndex;
            }

            if (nextIndex === null) {
                return;
            }

            event.preventDefault();
            const nextTab = dom.sectionTabs[nextIndex];
            activatePanel(nextTab.dataset.panel, { focusTab: true });
        });
    });

    dom.featuredSelect.addEventListener("change", updateFeaturedAddState);
    dom.featuredAdd.addEventListener("click", addFeaturedTitle);

    dom.featuredList.addEventListener("click", event => {
        const button = event.target.closest?.("button[data-action]");

        if (!button) {
            return;
        }

        const { action, id } = button.dataset;

        if (action === "featured-remove") {
            removeFeaturedTitle(id);
        } else if (action === "featured-up") {
            moveFeaturedTitle(id, -1);
        } else if (action === "featured-down") {
            moveFeaturedTitle(id, 1);
        }
    });

    dom.featuredExport.addEventListener("click", exportFeaturedJson);
    dom.featuredSync.addEventListener("click", writeFeaturedSharedKey);

    dom.moderationSelectAll.addEventListener("change", () => {
        const checked = dom.moderationSelectAll.checked;

        moderationQueue().forEach(movie => {
            if (checked) {
                selectedModeration.add(movie.id);
            } else {
                selectedModeration.delete(movie.id);
            }
        });

        dom.moderationList.querySelectorAll("input[data-moderation-id]").forEach(input => {
            input.checked = checked;
            input.closest(".admin-moderation-item")?.classList.toggle("is-selected", checked);
        });
        updateModerationControls();
    });

    dom.moderationList.addEventListener("click", event => {
        const button = event.target.closest?.("button[data-action]");

        if (!button) {
            return;
        }

        const { action, id } = button.dataset;

        if (action === "moderate-approve") {
            applyModeration("approve", new Set([id]));
        } else if (action === "moderate-reject") {
            applyModeration("reject", new Set([id]));
        }
    });

    dom.moderationList.addEventListener("change", event => {
        const checkbox = event.target.closest?.("input[data-moderation-id]");

        if (checkbox) {
            setModerationSelection(checkbox.dataset.moderationId, checkbox.checked);
            return;
        }

        const flagSelect = event.target.closest?.("select[data-flag-control]");

        if (flagSelect && flagSelect.value) {
            applyModeration("flag", new Set([flagSelect.dataset.flagControl]), flagSelect.value);
        }
    });

    dom.moderationFlagType.addEventListener("change", updateModerationControls);

    dom.moderationApprove.addEventListener("click", () => {
        applyModeration("approve", selectedModeration);
    });

    dom.moderationReject.addEventListener("click", () => {
        applyModeration("reject", selectedModeration);
    });

    dom.moderationFlag.addEventListener("click", () => {
        const flag = dom.moderationFlagType.value;

        if (!flag) {
            showToast("Choose a flag type first.", "error");
            dom.moderationFlagType.focus();
            return;
        }

        applyModeration("flag", selectedModeration, flag);
    });

    dom.auditClear.addEventListener("click", clearAuditLog);

    dom.exportCatalogue.addEventListener("click", exportCatalogueJson);
    dom.exportFeatured.addEventListener("click", exportFeaturedJson);
    dom.copyFeaturedSnippet.addEventListener("click", copyFeaturedSnippet);
    dom.importFile.addEventListener("change", handleImportFileChange);
    dom.importStart.addEventListener("click", requestImport);

    dom.tmdbTokenSave.addEventListener("click", saveTmdbToken);
    dom.tmdbTokenClear.addEventListener("click", forgetTmdbToken);
    dom.tmdbToken.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            saveTmdbToken();
        }
    });

    dom.syncFeatured.addEventListener("click", writeFeaturedSharedKey);
}

function bindMovieForm() {
    dom.movieForm.addEventListener("submit", saveMovie);
    dom.movieCancel.addEventListener("click", closeMovieDialog);
    dom.movieDialogClose.addEventListener("click", closeMovieDialog);

    dom.movieForm.addEventListener("input", event => {
        const field = event.target.closest?.(".admin-field");

        if (field) {
            clearMovieFieldError(field);
        }

        if (event.target === dom.movieSynopsis) {
            updateSynopsisCount();
        }

        if ([dom.moviePosterPath, dom.movieBackdropPath, dom.movieLogoPath].includes(event.target)) {
            updateArtworkPreviews();
        }
    });

    dom.movieForm.addEventListener("change", event => {
        const field = event.target.closest?.(".admin-field");

        if (field) {
            clearMovieFieldError(field);
        }

        if (event.target === dom.movieType) {
            updateMediaTypeFields();
        }

        if (event.target.matches?.(".admin-art-file")) {
            handleArtFileChange(event.target);
        }
    });

    dom.movieTmdbFetch.addEventListener("click", fetchTmdbFromForm);
    dom.movieTmdbSearch.addEventListener("click", openTmdbSearch);

    dom.movieDialog.addEventListener("click", event => {
        if (event.target === dom.movieDialog) {
            closeMovieDialog();
        }
    });

    dom.movieDialog.addEventListener("close", () => {
        editingId = null;
        syncModalState();
    });
}

function bindTmdbDialog() {
    dom.tmdbForm.addEventListener("submit", searchTmdb);
    dom.tmdbDialogClose.addEventListener("click", closeTmdbSearch);

    dom.tmdbResults.addEventListener("click", event => {
        const button = event.target.closest?.("button[data-tmdb-pick]");

        if (!button) {
            return;
        }

        pickTmdbResult(button.dataset.tmdbPick, button.dataset.mediaType);
    });

    dom.tmdbDialog.addEventListener("click", event => {
        if (event.target === dom.tmdbDialog) {
            closeTmdbSearch();
        }
    });

    dom.tmdbDialog.addEventListener("close", () => {
        syncModalState();
    });
}

function bindConfirmDialog() {
    dom.confirmCancel.addEventListener("click", () => {
        pendingConfirm = null;
        dom.confirmDialog.close();
    });

    dom.confirmAction.addEventListener("click", () => {
        const action = pendingConfirm;
        pendingConfirm = null;
        dom.confirmDialog.close();

        if (typeof action !== "function") {
            return;
        }

        try {
            action();
        } catch (error) {
            console.error("Bastet Admin: demo action failed.", error);
            showToast("The demo action could not be completed.", "error");
        }
    });

    dom.confirmDialog.addEventListener("cancel", () => {
        pendingConfirm = null;
    });

    dom.confirmDialog.addEventListener("click", event => {
        if (event.target === dom.confirmDialog) {
            pendingConfirm = null;
            dom.confirmDialog.close();
        }
    });

    dom.confirmDialog.addEventListener("close", () => {
        syncModalState();
    });
}

function init() {
    dom.movieYear.max = String(MAX_YEAR);
    dom.movieYear.placeholder = String(CURRENT_YEAR);

    catalogue = loadCatalogue();
    featured = loadFeatured();
    auditLog = loadAuditLog();

    bindLogin();
    bindDashboard();
    bindMovieForm();
    bindConfirmDialog();
    bindTmdbDialog();

    updateTmdbStatus();

    if (readSession()) {
        showDashboard({ focus: false });
    } else {
        showLogin({ focus: false });
    }
}

init();


