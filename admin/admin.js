// Bastet Admin — self-contained catalogue management prototype.
// Demo authentication and sample data only. No backend, no real
// credentials, and no claims of security. The catalogue persists in
// localStorage; the signed-in flag lives in sessionStorage.
import { enhanceFilterSelect } from "../filter-select.js";

const DEMO_EMAIL = "admin@bastet.demo";
const DEMO_PASSWORD = "bastet2026";
const SESSION_KEY = "bastet-admin-session";
const STORAGE_KEY = "bastet-admin-catalogue-v1";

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
    movieSynopsis: document.getElementById("movie-synopsis"),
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
    toast: document.getElementById("admin-toast"),
    toastIcon: document.getElementById("admin-toast-icon"),
    toastMessage: document.getElementById("admin-toast-message")
};

const selectSyncers = new Map();

let catalogue = [];
let editingId = null;
let pendingConfirm = null;
let toastTimer = 0;
let startupNotice = "";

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
    return SEED_TITLES.map(title => ({ ...title }));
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

    return {
        id: typeof value.id === "string" && value.id ? value.id : makeId(),
        title,
        year,
        genre,
        mediaType,
        status,
        rating,
        synopsis: typeof value.synopsis === "string" ? value.synopsis.trim().slice(0, 280) : "",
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

        if (normalized.length !== parsed.length) {
            const saved = writeStorage(STORAGE_KEY, JSON.stringify(normalized));
            syncStorageNote(saved);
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
    const anyOpen = dom.movieDialog.open || dom.confirmDialog.open;
    document.body.classList.toggle("admin-modal-open", anyOpen);
}

function showDashboard({ focus = true } = {}) {
    dom.loginView.hidden = true;
    dom.dashboardView.hidden = false;
    document.title = "Catalogue dashboard — Bastet Admin";
    renderDashboard();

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
    renderTable();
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
    const counts = new Map();

    catalogue.forEach(movie => {
        counts.set(movie.genre, (counts.get(movie.genre) || 0) + 1);
    });

    const sorted = [...counts.entries()].sort((a, b) => {
        if (b[1] !== a[1]) {
            return b[1] - a[1];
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
    const maxCount = visible[0][1];

    visible.forEach(([genre, count]) => {
        const row = createEl("div", "admin-genre-row");
        row.setAttribute("role", "listitem");

        const label = createEl("span", "admin-genre-label", genre);
        const track = createEl("div", "admin-genre-track");
        const fill = createEl("div", "admin-genre-fill");
        const value = createEl("span", "admin-genre-count", String(count));

        fill.style.width = `${Math.max(4, (count / maxCount) * 100)}%`;
        track.append(fill);
        row.append(label, track, value);
        dom.genreChart.append(row);
    });

    const titleCount = `${catalogue.length} demo ${plural(catalogue.length, "title", "titles")}`;

    dom.genreNote.textContent = sorted.length > visible.length
        ? `Top ${visible.length} of ${sorted.length} genres · calculated from ${titleCount}.`
        : `Calculated from ${titleCount}.`;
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
    titleWrap.append(typeIcon, titleText);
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

    const actionsCell = createEl("td", "admin-cell-actions");
    const actions = createEl("div", "admin-row-actions");

    actionsCell.dataset.label = "Actions";
    actions.append(
        createIconButton("edit", `Edit ${movie.title}`, "edit", movie.id),
        createIconButton("delete", `Delete ${movie.title}`, "delete", movie.id, true)
    );
    actionsCell.append(actions);

    row.append(titleCell, yearCell, genreCell, typeCell, statusCell, ratingCell, actionsCell);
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

function readMovieForm() {
    return {
        title: dom.movieTitle.value.trim(),
        year: dom.movieYear.value.trim(),
        mediaType: dom.movieType.value,
        genre: dom.movieGenre.value,
        status: dom.movieStatus.value,
        rating: dom.movieRating.value.trim(),
        synopsis: dom.movieSynopsis.value.trim()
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

    const order = ["title", "year", "mediaType", "genre", "status", "rating", "synopsis"];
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
                firstInput = input.matches("select.filter-select-native")
                    ? input.parentElement.querySelector(".filter-select-trigger") || input
                    : input;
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
    }

    selectSyncers.forEach(sync => sync());
    updateSynopsisCount();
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
    const base = {
        title: values.title,
        year,
        mediaType: values.mediaType,
        genre: values.genre,
        status: values.status,
        rating,
        synopsis: values.synopsis
    };

    let next;
    let savedId;

    if (wasEditing) {
        const updated = { ...existing, ...base, updatedAt: now };
        next = catalogue.map(movie => movie.id === editingId ? updated : movie);
        savedId = existing.id;
    } else {
        const created = { id: makeId(), ...base, addedAt: now, updatedAt: now };
        next = [created, ...catalogue];
        savedId = created.id;
    }

    const saved = persistCatalogue(next);

    closeMovieDialog();
    renderDashboard();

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
        copy: "This replaces the current local catalogue with the original 10 sample titles. Any additions, edits or deletions will be lost.",
        label: "Reset data",
        icon: "refresh",
        onConfirm: () => {
            const saved = persistCatalogue(seedCatalogue());

            dom.catalogueSearch.value = "";
            dom.statusFilter.value = "all";
            renderDashboard();
            showToast(
                saved
                    ? "Demo catalogue reset to the original sample data."
                    : "Demo catalogue reset for this session only — browser storage is unavailable.",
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

    dom.catalogueSearch.value = "";
    dom.statusFilter.value = "all";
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
    });

    dom.movieForm.addEventListener("change", event => {
        const field = event.target.closest?.(".admin-field");

        if (field) {
            clearMovieFieldError(field);
        }
    });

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

function bindConfirmDialog() {
    dom.confirmCancel.addEventListener("click", () => {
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

    dom.confirmDialog.addEventListener("click", event => {
        if (event.target === dom.confirmDialog) {
            dom.confirmDialog.close();
        }
    });

    dom.confirmDialog.addEventListener("close", () => {
        pendingConfirm = null;
        syncModalState();
    });
}

function init() {
    dom.movieYear.max = String(MAX_YEAR);
    dom.movieYear.placeholder = String(CURRENT_YEAR);

    document
        .querySelectorAll(".admin-filter select, .admin-field select")
        .forEach(select => selectSyncers.set(select, enhanceFilterSelect(select)));

    catalogue = loadCatalogue();

    bindLogin();
    bindDashboard();
    bindMovieForm();
    bindConfirmDialog();

    if (readSession()) {
        showDashboard({ focus: false });
    } else {
        showLogin({ focus: false });
    }
}

init();


