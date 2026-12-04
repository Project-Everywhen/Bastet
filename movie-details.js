/**
 * Bastet — Movie Details
 *
 * Loads a single TMDB title from movie.html?id=<tmdb id>&type=movie|tv,
 * renders it, and exposes a Watchlist action.
 *
 * Watchlist uses the shared storage contract in storage.js. Identity
 * is the pair (id, mediaType); storage.js keeps Home, Library and this
 * page in sync through `bastet:storage-change`.
 */

import {
    addToWatchlist,
    isInWatchlist,
    removeFromWatchlist,
    STORAGE_CHANGE_EVENT
} from "./storage.js";

const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";

const elements = {
    main: document.querySelector("#md-main"),
    skeleton: document.querySelector("#md-skeleton"),
    detail: document.querySelector("#md-detail"),
    error: document.querySelector("#md-error"),
    errorTitle: document.querySelector("#md-error-title"),
    errorMessage: document.querySelector("#md-error-message"),
    retry: document.querySelector("#md-retry"),

    backdrop: document.querySelector("#md-backdrop"),
    certification: document.querySelector("#md-certification"),
    certificationSeparator: document.querySelector("#md-certification-separator"),
    title: document.querySelector("#md-title"),
    tagline: document.querySelector("#md-tagline"),
    year: document.querySelector("#md-year"),
    ratingValue: document.querySelector("#md-rating-value"),
    runtime: document.querySelector("#md-runtime"),
    runtimeSeparator: document.querySelector("#md-runtime-separator"),
    genres: document.querySelector("#md-genres"),
    productionSection: document.querySelector("#md-production-section"),
    productionList: document.querySelector("#md-production"),
    watchlist: document.querySelector("#md-watchlist"),
    watchlistIcon: document.querySelector("#md-watchlist-icon"),
    watchlistLabel: document.querySelector("#md-watchlist-label"),
    watchlistStatus: document.querySelector("#md-watchlist-status"),

    overview: document.querySelector("#md-overview"),
    seasonsSection: document.querySelector("#md-seasons-section"),
    seasonsSummary: document.querySelector("#md-seasons-summary"),
    seasonsEmpty: document.querySelector("#md-seasons-empty"),
    seasonTabs: document.querySelector("#md-season-tabs"),
    seasonPanel: document.querySelector("#md-season-panel"),
    episodesLoading: document.querySelector("#md-episodes-loading"),
    episodesError: document.querySelector("#md-episodes-error"),
    episodesErrorMessage: document.querySelector("#md-episodes-error-message"),
    episodesRetry: document.querySelector("#md-episodes-retry"),
    episodes: document.querySelector("#md-episodes"),
    episodesEmpty: document.querySelector("#md-episodes-empty"),
    episodesStatus: document.querySelector("#md-episodes-status"),

    collectionSection: document.querySelector("#md-collection-section"),
    collectionName: document.querySelector("#md-collection-name"),
    collectionLoading: document.querySelector("#md-collection-loading"),
    collectionError: document.querySelector("#md-collection-error"),
    collectionErrorMessage: document.querySelector("#md-collection-error-message"),
    collectionRetry: document.querySelector("#md-collection-retry"),
    collectionList: document.querySelector("#md-collection-list"),

    castSection: document.querySelector("#md-cast-section"),
    castList: document.querySelector("#md-cast"),
    castEmpty: document.querySelector("#md-cast-empty"),

    trailersSection: document.querySelector("#md-trailers-section"),
    trailersSummary: document.querySelector("#md-trailers-summary"),
    trailersList: document.querySelector("#md-trailers-list"),

    moreSection: document.querySelector("#md-more-section"),
    moreSummary: document.querySelector("#md-more-summary"),
    moreLoading: document.querySelector("#md-more-loading"),
    moreError: document.querySelector("#md-more-error"),
    moreErrorMessage: document.querySelector("#md-more-error-message"),
    moreRetry: document.querySelector("#md-more-retry"),
    moreList: document.querySelector("#md-more-list"),
    moreEmpty: document.querySelector("#md-more-empty"),

    trailerDialog: document.querySelector("#md-trailer-dialog"),
    trailerClose: document.querySelector("#md-trailer-close"),
    trailerFrame: document.querySelector("#md-trailer-frame"),
    trailerDialogTitle: document.querySelector("#md-trailer-dialog-title"),
    trailerDialogMeta: document.querySelector("#md-trailer-dialog-meta"),
    trailerExternal: document.querySelector("#md-trailer-external"),

    personDialog: document.querySelector("#md-person-dialog"),
    personClose: document.querySelector("#md-person-close"),
    personLoading: document.querySelector("#md-person-loading"),
    personError: document.querySelector("#md-person-error"),
    personErrorTitle: document.querySelector("#md-person-error-title"),
    personErrorMessage: document.querySelector("#md-person-error-message"),
    personRetry: document.querySelector("#md-person-retry"),
    personContent: document.querySelector("#md-person-content"),
    personPhoto: document.querySelector("#md-person-photo"),
    personName: document.querySelector("#md-person-name"),
    personRole: document.querySelector("#md-person-role"),
    personBirthdayFact: document.querySelector("#md-person-birthday-fact"),
    personBirthday: document.querySelector("#md-person-birthday"),
    personDeathFact: document.querySelector("#md-person-death-fact"),
    personDeath: document.querySelector("#md-person-death"),
    personBirthplaceFact: document.querySelector("#md-person-birthplace-fact"),
    personBirthplace: document.querySelector("#md-person-birthplace"),
    personDepartmentFact: document.querySelector("#md-person-department-fact"),
    personDepartment: document.querySelector("#md-person-department"),
    personBioText: document.querySelector("#md-person-bio-text"),

    creditFact: document.querySelector("#md-credit-fact"),
    creditLabel: document.querySelector("#md-credit-label"),
    credit: document.querySelector("#md-credit"),
    releaseLabel: document.querySelector("#md-release-label"),
    release: document.querySelector("#md-release"),
    runtimeFact: document.querySelector("#md-runtime-fact"),
    runtimeFactLabel: document.querySelector("#md-runtime-label"),
    runtimeFactValue: document.querySelector("#md-runtime-fact-value"),
    seasonsFact: document.querySelector("#md-seasons-fact"),
    seasons: document.querySelector("#md-seasons"),
    statusFact: document.querySelector("#md-status-fact"),
    status: document.querySelector("#md-status"),
    certificationDetail: document.querySelector("#md-certification-detail"),
    originCountry: document.querySelector("#md-origin-country"),
    language: document.querySelector("#md-language"),
    voteDetail: document.querySelector("#md-vote-detail"),
    typeDetail: document.querySelector("#md-type-detail"),
    factsTitle: document.querySelector("#md-facts-title")
};

const state = {
    id: null,
    mediaType: null,
    data: null,
    controller: null
};

const personState = {
    id: null,
    name: "",
    role: "",
    trigger: null,
    controller: null
};

const personCache = new Map();

const seasonState = {
    showId: null,
    seasons: [],
    selected: null,
    controller: null,
    cache: new Map()
};

const collectionState = {
    id: null,
    name: "",
    controller: null,
    cache: new Map()
};

const trailerState = {
    trigger: null
};

const moreState = {
    controller: null,
    cache: new Map()
};

let configPromise = null;
let languageNames = null;

class ApiError extends Error {
    constructor(kind, message) {
        super(message);
        this.name = "ApiError";
        this.kind = kind;
    }
}

function setText(node, value) {
    if (node) {
        node.textContent = value;
    }
}

function setView(view) {
    if (elements.skeleton) {
        elements.skeleton.hidden = view !== "loading";
    }

    if (elements.detail) {
        elements.detail.hidden = view !== "detail";
    }

    if (elements.error) {
        elements.error.hidden = view !== "error";
    }

    elements.main?.setAttribute("aria-busy", String(view === "loading"));
}

function parseRoute() {
    const params = new URLSearchParams(window.location.search);
    const rawId = (params.get("id") || "").trim();
    const rawType = (params.get("type") || "").trim().toLowerCase();
    const mediaType = rawType === "movie" || rawType === "tv" ? rawType : "";

    if (!/^\d{1,10}$/.test(rawId) || !mediaType) {
        return null;
    }

    const id = Number(rawId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return null;
    }

    return { id, mediaType };
}

async function loadConfig() {
    if (!configPromise) {
        configPromise = import("./config.js").catch(() => null);
    }

    return configPromise;
}

async function tmdb(path, params, signal) {
    const config = await loadConfig();

    if (!config) {
        throw new ApiError(
            "config",
            "Bastet could not load config.js. Copy config.example.js to config.js, add your TMDB token, then reload this page."
        );
    }

    const token = String(config.TMDB_ACCESS_TOKEN || "").trim();
    const apiKey = String(config.TMDB_API_KEY || "").trim();

    if (!token && !apiKey) {
        throw new ApiError(
            "config",
            "Bastet needs TMDB credentials. Add a token to config.js, then reload this page."
        );
    }

    const url = new URL(`${API_BASE}${path}`);
    const query = {
        language: String(config.TMDB_LANGUAGE || "en-US"),
        ...params
    };

    Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            url.searchParams.set(key, String(value));
        }
    });

    const headers = { accept: "application/json" };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    } else {
        url.searchParams.set("api_key", apiKey);
    }

    // A stalled TMDB connection must not leave the page loading forever.
    let requestSignal = signal;

    if (typeof AbortSignal.timeout === "function") {
        const timeoutSignal = AbortSignal.timeout(15000);

        if (signal && typeof AbortSignal.any === "function") {
            requestSignal = AbortSignal.any([signal, timeoutSignal]);
        } else if (!signal) {
            requestSignal = timeoutSignal;
        }
    }

    const response = await fetch(url.toString(), { headers, signal: requestSignal });

    if (!response.ok) {
        if (response.status === 404) {
            throw new ApiError("not-found", "TMDB has no record of this title. It may have been removed.");
        }

        if (response.status === 401 || response.status === 403) {
            throw new ApiError(
                "auth",
                "TMDB rejected the request. Check the token in config.js, then reload this page."
            );
        }

        throw new ApiError("request", `TMDB responded with status ${response.status}.`);
    }

    try {
        return await response.json();
    } catch {
        throw new ApiError("request", "TMDB returned a response Bastet could not read.");
    }
}

function imageUrl(path, size) {
    if (typeof path !== "string" || !path.startsWith("/")) {
        return "";
    }

    return `${IMAGE_BASE}/${size}${path}`;
}

function getTitle(data) {
    const title = typeof data.title === "string" ? data.title : data.name;
    return typeof title === "string" && title.trim() ? title.trim() : "Untitled";
}

function getDate(data) {
    const value = typeof data.release_date === "string" ? data.release_date : data.first_air_date;

    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(value)) {
        return "";
    }

    return value.slice(0, 10);
}

function getYear(date) {
    return date ? date.slice(0, 4) : "";
}

function formatDate(isoDate) {
    if (!isoDate) {
        return "Not available";
    }

    const date = new Date(`${isoDate}T00:00:00Z`);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    try {
        return new Intl.DateTimeFormat("en", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC"
        }).format(date);
    } catch {
        return isoDate;
    }
}

function formatRuntime(minutes) {
    if (!Number.isFinite(minutes) || minutes <= 0) {
        return "";
    }

    const hours = Math.floor(minutes / 60);
    const remainder = Math.round(minutes % 60);

    if (!hours) {
        return `${remainder}m`;
    }

    return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
}

function formatShortDate(isoDate) {
    if (!isoDate) {
        return "";
    }

    const date = new Date(`${isoDate}T00:00:00Z`);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    try {
        return new Intl.DateTimeFormat("en", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        }).format(date);
    } catch {
        return isoDate;
    }
}

function getRuntime(data, isTv) {
    if (isTv) {
        const episodeRuntime = Array.isArray(data.episode_run_time) ? data.episode_run_time[0] : 0;
        return Number(episodeRuntime) || Number(data.last_episode_to_air?.runtime) || 0;
    }

    return Number(data.runtime) || 0;
}

function getRating(data) {
    const average = Number(data.vote_average);
    return Number.isFinite(average) && average > 0 ? average : 0;
}

function getCertification(data, isTv) {
    const results = isTv ? data.content_ratings?.results : data.release_dates?.results;

    if (!Array.isArray(results) || !results.length) {
        return "";
    }

    const preferred = results.find(entry => entry.iso_3166_1 === "US") || results[0];

    if (!preferred) {
        return "";
    }

    if (isTv) {
        const rating = typeof preferred.rating === "string" ? preferred.rating.trim() : "";
        return rating.slice(0, 12);
    }

    const releases = Array.isArray(preferred.release_dates) ? preferred.release_dates : [];
    const certified = releases.find(
        entry => typeof entry.certification === "string" && entry.certification.trim()
    );

    return certified ? certified.certification.trim().slice(0, 12) : "";
}

function getLanguageName(code) {
    if (typeof code !== "string" || !code.trim()) {
        return "Not available";
    }

    if (languageNames === null) {
        try {
            languageNames = new Intl.DisplayNames(["en"], { type: "language" });
        } catch {
            languageNames = false;
        }
    }

    if (languageNames) {
        try {
            const name = languageNames.of(code);
            return name || code.toUpperCase();
        } catch {
            return code.toUpperCase();
        }
    }

    return code.toUpperCase();
}

function getOriginCountries(data) {
    const names = Array.isArray(data.production_countries)
        ? data.production_countries
              .map(country =>
                  country && typeof country.name === "string" ? country.name.trim() : ""
              )
              .filter(Boolean)
        : [];

    if (names.length) {
        return [...new Set(names)].join(", ");
    }

    const codes = Array.isArray(data.origin_country)
        ? data.origin_country
              .map(code => (typeof code === "string" ? code.trim() : ""))
              .filter(Boolean)
        : [];

    return codes.length ? [...new Set(codes)].join(", ") : "Not available";
}

function getWatchlistCandidate() {
    if (!state.data) {
        return null;
    }

    return {
        id: state.id,
        mediaType: state.mediaType,
        title: getTitle(state.data),
        posterPath:
            typeof state.data.poster_path === "string" ? state.data.poster_path : "",
        backdropPath:
            typeof state.data.backdrop_path === "string" ? state.data.backdrop_path : "",
        releaseDate: getDate(state.data),
        voteAverage: getRating(state.data),
        overview: typeof state.data.overview === "string" ? state.data.overview : ""
    };
}

function syncWatchlistButton() {
    if (!elements.watchlist) {
        return;
    }

    const candidate = getWatchlistCandidate();
    const saved = candidate ? isInWatchlist(candidate) : false;
    elements.watchlist.setAttribute("aria-pressed", String(saved));
    setText(elements.watchlistLabel, saved ? "In watchlist" : "Watchlist");
    setText(elements.watchlistIcon, saved ? "bookmark_added" : "bookmark_add");
}

function announceWatchlist(message) {
    setText(elements.watchlistStatus, message);
}

function toggleWatchlist() {
    const candidate = getWatchlistCandidate();

    if (!candidate) {
        return;
    }

    const wasSaved = isInWatchlist(candidate);
    const result = wasSaved
        ? removeFromWatchlist(candidate)
        : addToWatchlist(candidate);

    if (!result.ok) {
        announceWatchlist("This title could not be updated in your watchlist.");
        return;
    }

    const title = candidate.title;
    syncWatchlistButton();
    announceWatchlist(
        result.persisted
            ? wasSaved
                ? `${title} was removed from your watchlist.`
                : `${title} was added to your watchlist.`
            : `${title} was updated for this tab only; browser storage is unavailable.`
    );
}

function renderGenres(genres) {
    if (!elements.genres) {
        return;
    }

    const fragment = document.createDocumentFragment();
    const names = Array.isArray(genres)
        ? genres
              .map(genre => (genre && typeof genre.name === "string" ? genre.name.trim() : ""))
              .filter(Boolean)
        : [];

    (names.length ? names : ["Genre not listed"]).forEach(name => {
        const item = document.createElement("li");
        item.textContent = name;
        fragment.append(item);
    });

    elements.genres.replaceChildren(fragment);
}

function createProductionFallback(name) {
    const fallback = document.createElement("span");
    fallback.className = "md-production-fallback";
    fallback.setAttribute("aria-hidden", "true");

    const initials = name
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0))
        .join("")
        .toUpperCase();

    fallback.textContent = initials || "?";
    return fallback;
}

function renderProduction(data) {
    if (!elements.productionSection || !elements.productionList) {
        return;
    }

    const companies = Array.isArray(data.production_companies) ? data.production_companies : [];
    const seen = new Set();
    const valid = [];

    companies.forEach(company => {
        const name = typeof company?.name === "string" ? company.name.trim() : "";

        if (!name || seen.has(name)) {
            return;
        }

        seen.add(name);
        valid.push({ ...company, name });
    });

    if (!valid.length) {
        elements.productionSection.hidden = true;
        elements.productionList.replaceChildren();
        return;
    }

    elements.productionSection.hidden = false;
    const fragment = document.createDocumentFragment();

    valid.slice(0, 12).forEach(company => {
        const item = document.createElement("li");
        item.className = "md-production-item";
        item.setAttribute("aria-label", company.name);

        const tile = document.createElement("div");
        tile.className = "md-production-tile";
        tile.title = company.name;

        const logo = imageUrl(company.logo_path, "w185");

        if (logo) {
            const image = document.createElement("img");
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            image.src = logo;
            image.addEventListener(
                "error",
                () => image.replaceWith(createProductionFallback(company.name)),
                { once: true }
            );
            tile.append(image);
        } else {
            tile.append(createProductionFallback(company.name));
        }

        item.append(tile);
        fragment.append(item);
    });

    elements.productionList.replaceChildren(fragment);
}

function formatPersonDate(value) {
    const raw = typeof value === "string" ? value.trim() : "";

    if (!raw) {
        return "";
    }

    return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? formatDate(raw) : raw.slice(0, 60);
}

function setPersonFact(fact, valueNode, value) {
    if (!fact) {
        return;
    }

    fact.hidden = !value;
    setText(valueNode, value || "");
}

function setPersonView(view) {
    if (elements.personLoading) {
        elements.personLoading.hidden = view !== "loading";
    }

    if (elements.personContent) {
        elements.personContent.hidden = view !== "content";
    }

    if (elements.personError) {
        elements.personError.hidden = view !== "error";
    }

    elements.personDialog?.setAttribute("aria-busy", String(view === "loading"));
}

function describePersonError(error) {
    if (error instanceof ApiError) {
        if (error.kind === "not-found") {
            return "TMDB has no profile for this actor.";
        }

        return error.message;
    }

    return "Check your connection and try again.";
}

function showPersonError(title, message) {
    setText(elements.personErrorTitle, title);
    setText(elements.personErrorMessage, message);
    setPersonView("error");
}

function renderPerson(data) {
    const name =
        typeof data.name === "string" && data.name.trim() ? data.name.trim() : personState.name;
    const birthday = formatPersonDate(data.birthday);
    const deathday = formatPersonDate(data.deathday);
    const birthplace =
        typeof data.place_of_birth === "string" ? data.place_of_birth.trim() : "";
    const department =
        typeof data.known_for_department === "string" ? data.known_for_department.trim() : "";
    const biography = typeof data.biography === "string" ? data.biography.trim() : "";

    setText(elements.personName, name || "Actor");

    if (elements.personRole) {
        elements.personRole.hidden = !personState.role;
        setText(elements.personRole, personState.role ? `as ${personState.role}` : "");
    }

    setPersonFact(elements.personBirthdayFact, elements.personBirthday, birthday);
    setPersonFact(elements.personDeathFact, elements.personDeath, deathday);
    setPersonFact(elements.personBirthplaceFact, elements.personBirthplace, birthplace);
    setPersonFact(elements.personDepartmentFact, elements.personDepartment, department);

    setText(
        elements.personBioText,
        biography || "No biography is available for this actor yet."
    );
    elements.personBioText?.classList.toggle("is-missing", !biography);

    if (elements.personPhoto) {
        const photoUrl = imageUrl(data.profile_path, "w342");

        elements.personPhoto.alt = "";

        if (photoUrl) {
            elements.personPhoto.hidden = false;
            elements.personPhoto.onerror = () => {
                elements.personPhoto.hidden = true;
                elements.personPhoto.removeAttribute("src");
            };
            elements.personPhoto.src = photoUrl;
        } else {
            elements.personPhoto.hidden = true;
            elements.personPhoto.removeAttribute("src");
            elements.personPhoto.onerror = null;
        }
    }

    setPersonView("content");
}

async function loadPerson(id) {
    if (!id) {
        return;
    }

    personState.controller?.abort();

    const cached = personCache.get(id);

    if (cached) {
        personState.controller = null;
        renderPerson(cached);
        return;
    }

    const controller = new AbortController();
    personState.controller = controller;
    setPersonView("loading");

    try {
        const data = await tmdb(`/person/${id}`, {}, controller.signal);

        if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw new ApiError("request", "TMDB returned an empty profile.");
        }

        if (personState.id !== id) {
            return;
        }

        personCache.set(id, data);
        renderPerson(data);
    } catch (error) {
        if (error?.name === "AbortError" || personState.id !== id) {
            return;
        }

        if (error?.name === "TimeoutError") {
            showPersonError(
                "TMDB took too long to respond",
                "The profile request timed out. Check your connection and try again."
            );
            return;
        }

        showPersonError("We couldn't load this actor", describePersonError(error));
    } finally {
        if (personState.controller === controller) {
            personState.controller = null;
        }
    }
}

function openPersonDialog(person, trigger) {
    if (!elements.personDialog) {
        return;
    }

    const id = Number(person?.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return;
    }

    personState.id = id;
    personState.name = typeof person.name === "string" ? person.name.trim() : "";
    personState.role = typeof person.character === "string" ? person.character.trim() : "";
    personState.trigger = trigger || null;

    setText(elements.personName, personState.name || "Actor");

    if (elements.personRole) {
        elements.personRole.hidden = !personState.role;
        setText(elements.personRole, personState.role ? `as ${personState.role}` : "");
    }

    setPersonView("loading");

    if (!elements.personDialog.open) {
        elements.personDialog.showModal();
    }

    document.body.classList.add("md-person-open");
    loadPerson(id);
}

function closePersonDialog() {
    if (elements.personDialog?.open) {
        elements.personDialog.close();
    }
}

function handlePersonDialogClose() {
    personState.controller?.abort();
    personState.controller = null;
    personState.id = null;
    document.body.classList.remove("md-person-open");

    const trigger = personState.trigger;
    personState.trigger = null;

    if (trigger?.isConnected && typeof trigger.focus === "function") {
        trigger.focus({ preventScroll: true });
    }
}

function getSeasonName(season) {
    const number = Number(season?.season_number);
    const name = typeof season?.name === "string" ? season.name.trim() : "";

    if (name) {
        return name;
    }

    return number === 0 ? "Specials" : `Season ${Number.isFinite(number) ? number : "?"}`;
}

function getSeasonCountLabel(count) {
    const total = Number(count);

    if (!Number.isFinite(total) || total <= 0) {
        return "";
    }

    return `${total} ${total === 1 ? "episode" : "episodes"}`;
}

function setEpisodesStatus(message) {
    setText(elements.episodesStatus, message || "");
}

function setEpisodesView(view) {
    if (elements.episodesLoading) {
        elements.episodesLoading.hidden = view !== "loading";
    }

    if (elements.episodesError) {
        elements.episodesError.hidden = view !== "error";
    }

    if (elements.episodes) {
        elements.episodes.hidden = view !== "list";
    }

    if (elements.episodesEmpty) {
        elements.episodesEmpty.hidden = view !== "empty";
    }

    elements.seasonPanel?.setAttribute("aria-busy", String(view === "loading"));
}

function renderEpisodeSkeletons() {
    if (!elements.episodesLoading || elements.episodesLoading.childElementCount) {
        return;
    }

    const fragment = document.createDocumentFragment();

    for (let index = 0; index < 3; index += 1) {
        const card = document.createElement("div");
        card.className = "md-episode-skeleton";
        card.setAttribute("aria-hidden", "true");

        const art = document.createElement("div");
        art.className = "md-episode-skeleton-art md-skeleton-block";

        const body = document.createElement("div");
        body.className = "md-episode-skeleton-body";

        const title = document.createElement("span");
        title.className =
            "md-episode-skeleton-line md-episode-skeleton-line--title md-skeleton-block";

        const line = document.createElement("span");
        line.className = "md-episode-skeleton-line md-skeleton-block";

        const shortLine = document.createElement("span");
        shortLine.className =
            "md-episode-skeleton-line md-episode-skeleton-line--short md-skeleton-block";

        body.append(title, line, shortLine);
        card.append(art, body);
        fragment.append(card);
    }

    elements.episodesLoading.replaceChildren(fragment);
}

function updateSeasonTabSelection(seasonNumber) {
    if (!elements.seasonTabs) {
        return;
    }

    const tabs = [...elements.seasonTabs.querySelectorAll("[role='tab']")];
    let activeTab = null;

    tabs.forEach(tab => {
        const selected = Number(tab.dataset.seasonNumber) === seasonNumber;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;

        if (selected) {
            activeTab = tab;
        }
    });

    if (activeTab && elements.seasonPanel) {
        elements.seasonPanel.setAttribute("aria-labelledby", activeTab.id);
    }

    if (activeTab && elements.seasonTabs) {
        const strip = elements.seasonTabs;
        const stripRect = strip.getBoundingClientRect();
        const tabRect = activeTab.getBoundingClientRect();

        if (tabRect.left < stripRect.left) {
            strip.scrollLeft -= stripRect.left - tabRect.left;
        } else if (tabRect.right > stripRect.right) {
            strip.scrollLeft += tabRect.right - stripRect.right;
        }
    }
}

function renderSeasonTabs(seasons) {
    if (!elements.seasonTabs) {
        return;
    }

    const fragment = document.createDocumentFragment();

    seasons.forEach(season => {
        const number = Number(season.season_number);
        const name = getSeasonName(season);
        const countLabel = getSeasonCountLabel(season.episode_count);

        const tab = document.createElement("button");
        tab.type = "button";
        tab.className = "md-season-tab";
        tab.id = `md-season-tab-${number}`;
        tab.dataset.seasonNumber = String(number);
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", "md-season-panel");
        tab.setAttribute("aria-selected", "false");
        tab.tabIndex = -1;

        const art = document.createElement("span");
        art.className = "md-season-art";

        const placeholder = document.createElement("span");
        placeholder.className = "md-season-placeholder";
        placeholder.setAttribute("aria-hidden", "true");
        placeholder.textContent = number === 0 ? "SP" : `S${number}`;
        art.append(placeholder);

        const poster = imageUrl(season.poster_path, "w185");

        if (poster) {
            const image = document.createElement("img");
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            image.src = poster;
            image.addEventListener("error", () => image.remove(), { once: true });
            art.append(image);
        }

        const nameNode = document.createElement("span");
        nameNode.className = "md-season-name";
        nameNode.textContent = name;

        tab.append(art, nameNode);

        if (countLabel) {
            const countNode = document.createElement("span");
            countNode.className = "md-season-count";
            countNode.textContent = countLabel;
            tab.append(countNode);
        }

        tab.addEventListener("click", () => selectSeason(number));
        fragment.append(tab);
    });

    elements.seasonTabs.replaceChildren(fragment);
}

function createEpisodeCard(episode, seasonNumber, fallbackNumber) {
    const rawNumber = episode?.episode_number;
    const parsedNumber = Number(rawNumber);
    const episodeNumber =
        Number.isInteger(parsedNumber) && parsedNumber >= 0 && rawNumber !== null && rawNumber !== ""
            ? parsedNumber
            : fallbackNumber;
    const title =
        typeof episode?.name === "string" && episode.name.trim()
            ? episode.name.trim()
            : `Episode ${episodeNumber}`;
    const overview = typeof episode?.overview === "string" ? episode.overview.trim() : "";
    const runtime = formatRuntime(Number(episode?.runtime));
    const rating = getRating(episode || {});
    const airDate = formatShortDate(
        typeof episode?.air_date === "string" ? episode.air_date : ""
    );

    const item = document.createElement("li");
    item.className = "md-episode-card";

    const art = document.createElement("div");
    art.className = "md-episode-art";

    const placeholder = document.createElement("div");
    placeholder.className = "md-episode-placeholder";
    placeholder.setAttribute("aria-hidden", "true");

    const placeholderIcon = document.createElement("span");
    placeholderIcon.className = "material-symbols-rounded";
    placeholderIcon.textContent = "movie";
    placeholder.append(placeholderIcon);
    art.append(placeholder);

    const still = imageUrl(episode?.still_path, "w300");

    if (still) {
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.src = still;
        image.addEventListener("error", () => image.remove(), { once: true });
        art.append(image);
    }

    const badge = document.createElement("span");
    badge.className = "md-episode-number";
    badge.textContent =
        seasonNumber === 0 ? `Special ${episodeNumber}` : `S${seasonNumber} E${episodeNumber}`;
    art.append(badge);

    const body = document.createElement("div");
    body.className = "md-episode-body";

    const titleNode = document.createElement("h3");
    titleNode.className = "md-episode-title";
    titleNode.textContent = title;

    const overviewNode = document.createElement("p");
    overviewNode.className = "md-episode-overview";
    overviewNode.textContent = overview || "No episode synopsis is available.";
    overviewNode.classList.toggle("is-missing", !overview);

    const meta = document.createElement("p");
    meta.className = "md-episode-meta";

    const metaLeft = document.createElement("span");
    metaLeft.className = "md-episode-meta-left";

    if (runtime) {
        const runtimeNode = document.createElement("span");
        runtimeNode.textContent = runtime;
        metaLeft.append(runtimeNode);
    }

    if (rating) {
        const ratingNode = document.createElement("span");
        ratingNode.className = "md-episode-rating";

        const star = document.createElement("span");
        star.className = "material-symbols-rounded";
        star.setAttribute("aria-hidden", "true");
        star.textContent = "star";

        ratingNode.append(star, document.createTextNode(rating.toFixed(1)));
        metaLeft.append(ratingNode);
    }

    if (metaLeft.childElementCount) {
        meta.append(metaLeft);
    }

    if (airDate) {
        const air = document.createElement("span");
        air.className = "md-episode-air";
        air.textContent = airDate;
        meta.append(air);
    }

    body.append(titleNode, overviewNode);

    if (meta.childElementCount) {
        body.append(meta);
    }

    item.append(art, body);
    return item;
}

function renderEpisodes(season, seasonNumber) {
    if (!elements.episodes || !elements.episodesEmpty) {
        return;
    }

    const seasonMeta = seasonState.seasons.find(item => item.season_number === seasonNumber);
    const seasonName = getSeasonName(seasonMeta || { season_number: seasonNumber });
    const episodes = Array.isArray(season?.episodes) ? season.episodes : [];
    const playable = episodes
        .filter(episode => episode && typeof episode === "object")
        .sort((a, b) => {
            const aNumber = Number(a.episode_number) || 0;
            const bNumber = Number(b.episode_number) || 0;
            return aNumber - bNumber;
        });

    if (!playable.length) {
        elements.episodes.replaceChildren();
        setEpisodesView("empty");
        setEpisodesStatus(`No episodes are available for ${seasonName}.`);
        return;
    }

    const fragment = document.createDocumentFragment();

    playable.forEach((episode, index) => {
        fragment.append(createEpisodeCard(episode, seasonNumber, index + 1));
    });

    elements.episodes.replaceChildren(fragment);
    setEpisodesView("list");
    setEpisodesStatus(
        `${playable.length} ${playable.length === 1 ? "episode" : "episodes"} in ${seasonName}.`
    );
}

function describeEpisodesError(error) {
    if (error instanceof ApiError) {
        if (error.kind === "not-found") {
            return "TMDB has no episode list for this season.";
        }

        return error.message;
    }

    return "Check your connection and try again.";
}

function showEpisodesError(message) {
    setText(elements.episodesErrorMessage, message);
    setEpisodesView("error");
    setEpisodesStatus("Episodes could not be loaded.");
}

async function selectSeason(seasonNumber) {
    const number = Number(seasonNumber);
    const seasonMeta = seasonState.seasons.find(season => season.season_number === number);

    if (!Number.isInteger(number) || number < 0 || !seasonMeta) {
        return;
    }

    seasonState.selected = number;
    updateSeasonTabSelection(number);
    seasonState.controller?.abort();
    seasonState.controller = null;

    const cached = seasonState.cache.get(number);

    if (cached) {
        renderEpisodes(cached, number);
        return;
    }

    setEpisodesView("loading");
    setEpisodesStatus(`Loading ${getSeasonName(seasonMeta)} episodes…`);

    const controller = new AbortController();
    seasonState.controller = controller;

    try {
        const data = await tmdb(`/tv/${state.id}/season/${number}`, {}, controller.signal);

        if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw new ApiError("request", "TMDB returned an empty season record.");
        }

        if (seasonState.showId !== state.id || seasonState.selected !== number) {
            return;
        }

        seasonState.cache.set(number, data);
        renderEpisodes(data, number);
    } catch (error) {
        if (error?.name === "AbortError" || seasonState.selected !== number) {
            return;
        }

        if (error?.name === "TimeoutError") {
            showEpisodesError("The episode request timed out. Check your connection and try again.");
            return;
        }

        showEpisodesError(describeEpisodesError(error));
    } finally {
        if (seasonState.controller === controller) {
            seasonState.controller = null;
        }
    }
}

function prepareSeasons(data, isTv) {
    seasonState.controller?.abort();
    seasonState.controller = null;

    if (!isTv) {
        seasonState.showId = null;
        seasonState.seasons = [];
        seasonState.selected = null;

        if (elements.seasonsSection) {
            elements.seasonsSection.hidden = true;
        }

        elements.seasonTabs?.replaceChildren();
        elements.episodes?.replaceChildren();
        return;
    }

    if (seasonState.showId !== state.id) {
        seasonState.cache.clear();
    }

    seasonState.showId = state.id;
    seasonState.selected = null;

    const seen = new Set();
    const seasons = [];

    if (Array.isArray(data.seasons)) {
        data.seasons.forEach(season => {
            const rawNumber = season?.season_number;
            const number = Number(rawNumber);

            if (
                rawNumber === null ||
                rawNumber === "" ||
                !Number.isInteger(number) ||
                number < 0 ||
                seen.has(number)
            ) {
                return;
            }

            seen.add(number);
            seasons.push({ ...season, season_number: number });
        });
    }

    seasons.sort((a, b) => {
        if (a.season_number === 0) {
            return 1;
        }

        if (b.season_number === 0) {
            return -1;
        }

        return a.season_number - b.season_number;
    });
    seasonState.seasons = seasons;

    if (elements.seasonsSection) {
        elements.seasonsSection.hidden = false;
    }

    if (!seasons.length) {
        setText(elements.seasonsSummary, "");

        if (elements.seasonsEmpty) {
            elements.seasonsEmpty.hidden = false;
        }

        if (elements.seasonTabs) {
            elements.seasonTabs.hidden = true;
        }

        if (elements.seasonPanel) {
            elements.seasonPanel.hidden = true;
        }

        elements.seasonTabs?.replaceChildren();
        elements.episodes?.replaceChildren();
        return;
    }

    if (elements.seasonsEmpty) {
        elements.seasonsEmpty.hidden = true;
    }

    if (elements.seasonTabs) {
        elements.seasonTabs.hidden = false;
    }

    if (elements.seasonPanel) {
        elements.seasonPanel.hidden = false;
    }

    const regularCount = seasons.filter(season => season.season_number > 0).length;
    const hasSpecials = seasons.some(season => season.season_number === 0);
    const summary = [];

    if (regularCount > 0) {
        summary.push(`${regularCount} ${regularCount === 1 ? "season" : "seasons"}`);
    }

    if (hasSpecials) {
        summary.push("specials");
    }

    setText(elements.seasonsSummary, summary.join(" · "));
    renderSeasonTabs(seasons);

    const defaultSeason = seasons.find(season => season.season_number > 0) || seasons[0];
    selectSeason(defaultSeason.season_number);
}

function handleSeasonKeydown(event) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
        return;
    }

    const tabs = [...(elements.seasonTabs?.querySelectorAll("[role='tab']") || [])];
    const currentIndex = tabs.indexOf(document.activeElement);

    if (currentIndex < 0) {
        return;
    }

    event.preventDefault();

    let nextIndex = currentIndex;

    if (event.key === "ArrowLeft") {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === "ArrowRight") {
        nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === "Home") {
        nextIndex = 0;
    } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
    }

    const nextTab = tabs[nextIndex];
    nextTab.focus();
    selectSeason(Number(nextTab.dataset.seasonNumber));
}

function setCollectionView(view) {
    if (elements.collectionLoading) {
        elements.collectionLoading.hidden = view !== "loading";
    }

    if (elements.collectionError) {
        elements.collectionError.hidden = view !== "error";
    }

    if (elements.collectionList) {
        elements.collectionList.hidden = view !== "list";
    }

    elements.collectionSection?.setAttribute("aria-busy", String(view === "loading"));
}

function renderCollectionSkeletons() {
    if (!elements.collectionLoading || elements.collectionLoading.childElementCount) {
        return;
    }

    const fragment = document.createDocumentFragment();

    for (let index = 0; index < 4; index += 1) {
        const skeleton = document.createElement("div");
        skeleton.className = "md-collection-skeleton md-skeleton-block";
        skeleton.setAttribute("aria-hidden", "true");
        fragment.append(skeleton);
    }

    elements.collectionLoading.replaceChildren(fragment);
}

function describeCollectionError(error) {
    if (error instanceof ApiError) {
        if (error.kind === "not-found") {
            return "TMDB no longer lists this collection.";
        }

        return error.message;
    }

    return "Check your connection and try again.";
}

function showCollectionError(message) {
    setText(elements.collectionErrorMessage, message);
    setCollectionView("error");
}

function createCollectionCard(part) {
    const id = Number(part.id);
    const title = part.title.trim();
    const year = getYear(getDate(part));
    const rating = getRating(part);
    const isCurrent = id === state.id;

    const item = document.createElement("li");
    item.className = "md-collection-item";

    const link = document.createElement("a");
    link.className = "md-collection-card";
    link.href = `movie.html?id=${id}&type=movie`;

    if (isCurrent) {
        link.setAttribute("aria-current", "page");
    }

    const art = document.createElement("span");
    art.className = "md-collection-art";

    const placeholder = document.createElement("span");
    placeholder.className = "md-collection-placeholder";
    placeholder.setAttribute("aria-hidden", "true");

    const placeholderIcon = document.createElement("span");
    placeholderIcon.className = "material-symbols-rounded";
    placeholderIcon.textContent = "movie";
    placeholder.append(placeholderIcon);
    art.append(placeholder);

    const poster = imageUrl(part.poster_path, "w185");

    if (poster) {
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.src = poster;
        image.addEventListener("error", () => image.remove(), { once: true });
        art.append(image);
    }

    if (isCurrent) {
        const current = document.createElement("span");
        current.className = "md-collection-current";
        current.textContent = "This movie";
        art.append(current);
    }

    const titleNode = document.createElement("span");
    titleNode.className = "md-collection-title";
    titleNode.textContent = title;

    link.append(art, titleNode);

    if (year || rating) {
        const meta = document.createElement("span");
        meta.className = "md-collection-meta";

        if (year) {
            meta.append(document.createTextNode(year));
        }

        if (rating) {
            if (year) {
                meta.append(document.createTextNode("·"));
            }

            const star = document.createElement("span");
            star.className = "material-symbols-rounded";
            star.setAttribute("aria-hidden", "true");
            star.textContent = "star";
            meta.append(star, document.createTextNode(rating.toFixed(1)));
        }

        link.append(meta);
    }

    item.append(link);
    return item;
}

function renderCollection(collection) {
    if (!elements.collectionList) {
        return;
    }

    const seen = new Set();
    const parts = [];

    if (Array.isArray(collection.parts)) {
        collection.parts.forEach(part => {
            const id = Number(part?.id);
            const title = typeof part?.title === "string" ? part.title.trim() : "";

            if (!Number.isSafeInteger(id) || id <= 0 || !title || seen.has(id)) {
                return;
            }

            seen.add(id);
            parts.push({ ...part, id, title });
        });
    }

    parts.sort((a, b) => {
        const aDate = typeof a.release_date === "string" ? a.release_date : "";
        const bDate = typeof b.release_date === "string" ? b.release_date : "";

        if (aDate && bDate && aDate !== bDate) {
            return aDate < bDate ? -1 : 1;
        }

        if (aDate && !bDate) {
            return -1;
        }

        if (!aDate && bDate) {
            return 1;
        }

        return a.id - b.id;
    });

    if (parts.length <= 1) {
        if (elements.collectionSection) {
            elements.collectionSection.hidden = true;
        }

        elements.collectionList.replaceChildren();
        return;
    }

    const name = typeof collection.name === "string" ? collection.name.trim() : "";

    if (name) {
        collectionState.name = name;
        setText(elements.collectionName, name);
    }

    const fragment = document.createDocumentFragment();

    parts.forEach(part => {
        fragment.append(createCollectionCard(part));
    });

    elements.collectionList.replaceChildren(fragment);
    setCollectionView("list");
}

async function loadCollection(id) {
    collectionState.controller?.abort();

    const controller = new AbortController();
    collectionState.controller = controller;
    setCollectionView("loading");

    try {
        const data = await tmdb(`/collection/${id}`, {}, controller.signal);

        if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw new ApiError("request", "TMDB returned an empty collection.");
        }

        if (collectionState.id !== id) {
            return;
        }

        collectionState.cache.set(id, data);
        renderCollection(data);
    } catch (error) {
        if (error?.name === "AbortError" || collectionState.id !== id) {
            return;
        }

        if (error?.name === "TimeoutError") {
            showCollectionError("The collection request timed out. Check your connection and try again.");
            return;
        }

        showCollectionError(describeCollectionError(error));
    } finally {
        if (collectionState.controller === controller) {
            collectionState.controller = null;
        }
    }
}

function prepareCollection(data, isTv) {
    collectionState.controller?.abort();
    collectionState.controller = null;

    if (isTv) {
        collectionState.id = null;
        collectionState.name = "";

        if (elements.collectionSection) {
            elements.collectionSection.hidden = true;
        }

        elements.collectionList?.replaceChildren();
        return;
    }

    const collection = data.belongs_to_collection;
    const id = Number(collection?.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        collectionState.id = null;
        collectionState.name = "";

        if (elements.collectionSection) {
            elements.collectionSection.hidden = true;
        }

        elements.collectionList?.replaceChildren();
        return;
    }

    if (collectionState.id !== id) {
        collectionState.cache.clear();
    }

    collectionState.id = id;
    collectionState.name = typeof collection.name === "string" ? collection.name.trim() : "";

    if (elements.collectionSection) {
        elements.collectionSection.hidden = false;
    }

    setText(elements.collectionName, collectionState.name);
    setCollectionView("loading");

    const cached = collectionState.cache.get(id);

    if (cached) {
        renderCollection(cached);
        return;
    }

    loadCollection(id);
}

function renderCast(data) {
    if (!elements.castSection || !elements.castList || !elements.castEmpty) {
        return;
    }

    const cast = Array.isArray(data.credits?.cast) ? data.credits.cast.slice(0, 12) : [];
    elements.castSection.hidden = false;

    if (!cast.length) {
        elements.castList.hidden = true;
        elements.castEmpty.hidden = false;
        return;
    }

    elements.castList.hidden = false;
    elements.castEmpty.hidden = true;

    const fragment = document.createDocumentFragment();

    cast.forEach(person => {
        const name = typeof person?.name === "string" ? person.name.trim() : "";

        if (!name) {
            return;
        }

        const personId = Number(person?.id);
        const canOpenProfile = Number.isSafeInteger(personId) && personId > 0;

        const card = document.createElement("li");
        card.className = "md-cast-card";

        const art = document.createElement("div");
        art.className = "md-cast-art";

        const placeholder = document.createElement("div");
        placeholder.className = "md-cast-placeholder";
        placeholder.setAttribute("aria-hidden", "true");

        const placeholderIcon = document.createElement("span");
        placeholderIcon.className = "material-symbols-rounded";
        placeholderIcon.textContent = "person";
        placeholder.append(placeholderIcon);
        art.append(placeholder);

        const photo = imageUrl(person.profile_path, "w185");

        if (photo) {
            const image = document.createElement("img");
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            image.src = photo;
            image.addEventListener(
                "error",
                () => {
                    image.remove();
                },
                { once: true }
            );
            art.append(image);
        }

        const nameNode = document.createElement("p");
        nameNode.className = "md-cast-name";
        nameNode.textContent = name;

        if (canOpenProfile) {
            const trigger = document.createElement("button");
            trigger.type = "button";
            trigger.className = "md-cast-button";
            trigger.setAttribute("aria-label", `View details for ${name}`);
            trigger.setAttribute("aria-haspopup", "dialog");
            trigger.title = `View details for ${name}`;
            trigger.append(art);
            trigger.addEventListener("click", () => openPersonDialog(person, trigger));
            card.append(trigger);
        } else {
            card.append(art);
        }

        card.append(nameNode);

        const role = typeof person.character === "string" ? person.character.trim() : "";

        if (role) {
            const roleNode = document.createElement("p");
            roleNode.className = "md-cast-role";
            roleNode.textContent = role;
            card.append(roleNode);
        }

        fragment.append(card);
    });

    elements.castList.replaceChildren(fragment);
}

function getVideoYear(video) {
    const published = typeof video?.published_at === "string" ? video.published_at : "";
    return /^\d{4}/.test(published) ? published.slice(0, 4) : "";
}

function getTrailers(data) {
    const videos = Array.isArray(data.videos?.results) ? data.videos.results : [];
    const seen = new Set();
    const trailers = [];

    videos.forEach(video => {
        const key = typeof video?.key === "string" ? video.key.trim() : "";

        if (
            !video ||
            video.site !== "YouTube" ||
            video.type !== "Trailer" ||
            !/^[A-Za-z0-9_-]{6,}$/.test(key) ||
            seen.has(key)
        ) {
            return;
        }

        seen.add(key);
        trailers.push({ ...video, key });
    });

    trailers.sort((a, b) => {
        if (Boolean(a.official) !== Boolean(b.official)) {
            return a.official ? -1 : 1;
        }

        const dateA = typeof a.published_at === "string" ? a.published_at : "";
        const dateB = typeof b.published_at === "string" ? b.published_at : "";

        if (dateA && dateB && dateA !== dateB) {
            return dateA < dateB ? 1 : -1;
        }

        if (dateA && !dateB) {
            return -1;
        }

        if (!dateA && dateB) {
            return 1;
        }

        return 0;
    });

    return trailers;
}

function createTrailerCard(video) {
    const name =
        typeof video.name === "string" && video.name.trim()
            ? video.name.trim()
            : "Untitled video";
    const type = typeof video.type === "string" && video.type.trim() ? video.type.trim() : "Video";
    const year = getVideoYear(video);

    const item = document.createElement("li");
    item.className = "md-trailer-item";

    const card = document.createElement("button");
    card.type = "button";
    card.className = "md-trailer-card";

    const action = document.createElement("span");
    action.className = "md-sr-only";
    action.textContent = "Play trailer:";

    const art = document.createElement("span");
    art.className = "md-trailer-art";

    const placeholder = document.createElement("span");
    placeholder.className = "md-trailer-placeholder";
    placeholder.setAttribute("aria-hidden", "true");

    const placeholderIcon = document.createElement("span");
    placeholderIcon.className = "material-symbols-rounded";
    placeholderIcon.textContent = "movie";
    placeholder.append(placeholderIcon);

    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.src = `https://img.youtube.com/vi/${video.key}/hqdefault.jpg`;
    image.addEventListener("error", () => image.remove(), { once: true });

    const play = document.createElement("span");
    play.className = "md-trailer-play";
    play.setAttribute("aria-hidden", "true");

    const playIcon = document.createElement("span");
    playIcon.className = "md-trailer-play-icon";

    const playGlyph = document.createElement("span");
    playGlyph.className = "material-symbols-rounded";
    playGlyph.textContent = "play_arrow";

    playIcon.append(playGlyph);
    play.append(playIcon);

    const typeNode = document.createElement("span");
    typeNode.className = "md-trailer-type";
    typeNode.textContent = type;

    art.append(placeholder, image, play, typeNode);

    const titleNode = document.createElement("span");
    titleNode.className = "md-trailer-title";
    titleNode.textContent = name;

    card.append(action, art, titleNode);

    const metaParts = [];

    if (video.official === true) {
        metaParts.push("Official");
    }

    if (year) {
        metaParts.push(year);
    }

    if (metaParts.length) {
        const metaNode = document.createElement("span");
        metaNode.className = "md-trailer-meta";
        metaNode.textContent = metaParts.join(" · ");
        card.append(metaNode);
    }

    card.addEventListener("click", () => openTrailer(video, card));
    item.append(card);
    return item;
}

function renderTrailers(data) {
    if (!elements.trailersSection || !elements.trailersList) {
        return;
    }

    const trailers = getTrailers(data);

    if (!trailers.length) {
        elements.trailersSection.hidden = true;
        elements.trailersList.replaceChildren();
        return;
    }

    elements.trailersSection.hidden = false;
    setText(
        elements.trailersSummary,
        `${trailers.length} ${trailers.length === 1 ? "trailer" : "trailers"}`
    );

    const fragment = document.createDocumentFragment();

    trailers.forEach(trailer => {
        fragment.append(createTrailerCard(trailer));
    });

    elements.trailersList.replaceChildren(fragment);
}

function setMoreView(view) {
    if (elements.moreLoading) {
        elements.moreLoading.hidden = view !== "loading";
    }

    if (elements.moreError) {
        elements.moreError.hidden = view !== "error";
    }

    if (elements.moreList) {
        elements.moreList.hidden = view !== "list";
    }

    if (elements.moreEmpty) {
        elements.moreEmpty.hidden = view !== "empty";
    }

    elements.moreSection?.setAttribute("aria-busy", String(view === "loading"));
}

function renderMoreSkeletons() {
    if (!elements.moreLoading || elements.moreLoading.childElementCount) {
        return;
    }

    const fragment = document.createDocumentFragment();

    for (let index = 0; index < 6; index += 1) {
        const skeleton = document.createElement("div");
        skeleton.className = "md-more-skeleton md-skeleton-block";
        skeleton.setAttribute("aria-hidden", "true");
        fragment.append(skeleton);
    }

    elements.moreLoading.replaceChildren(fragment);
}

function collectMoreItems(data) {
    const results = Array.isArray(data?.results) ? data.results : [];
    const seen = new Set();
    const items = [];

    results.forEach(record => {
        const id = Number(record?.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return;
        }

        const mediaType =
            record?.media_type === "tv" || record?.media_type === "movie"
                ? record.media_type
                : state.mediaType;

        if (!mediaType || (id === state.id && mediaType === state.mediaType)) {
            return;
        }

        const title =
            typeof record?.title === "string" && record.title.trim()
                ? record.title.trim()
                : typeof record?.name === "string" && record.name.trim()
                  ? record.name.trim()
                  : "";

        if (!title) {
            return;
        }

        const key = `${mediaType}:${id}`;

        if (seen.has(key)) {
            return;
        }

        seen.add(key);
        items.push({ ...record, id, mediaType, title });
    });

    return items.slice(0, 16);
}

function createMoreCard(record) {
    const year = getYear(getDate(record));
    const rating = getRating(record);

    const listItem = document.createElement("li");
    listItem.className = "md-more-item";

    const link = document.createElement("a");
    link.className = "md-more-card";
    link.href = `movie.html?id=${record.id}&type=${record.mediaType}`;

    const art = document.createElement("span");
    art.className = "md-more-art";

    const placeholder = document.createElement("span");
    placeholder.className = "md-more-placeholder";
    placeholder.setAttribute("aria-hidden", "true");

    const placeholderIcon = document.createElement("span");
    placeholderIcon.className = "material-symbols-rounded";
    placeholderIcon.textContent = "movie";
    placeholder.append(placeholderIcon);
    art.append(placeholder);

    const poster = imageUrl(record.poster_path, "w342");

    if (poster) {
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.src = poster;
        image.addEventListener("error", () => image.remove(), { once: true });
        art.append(image);
    }

    const titleNode = document.createElement("span");
    titleNode.className = "md-more-title";
    titleNode.textContent = record.title;

    link.append(art, titleNode);

    const metaParts = [];

    if (year) {
        metaParts.push(year);
    }

    if (rating) {
        metaParts.push(`${rating.toFixed(1)}/10`);
    }

    if (metaParts.length) {
        const meta = document.createElement("span");
        meta.className = "md-more-meta";
        meta.textContent = metaParts.join(" · ");
        link.append(meta);
    }

    listItem.append(link);
    return listItem;
}

function renderMore(items) {
    if (!elements.moreList) {
        return;
    }

    if (!items.length) {
        elements.moreList.replaceChildren();
        setText(elements.moreSummary, "");
        setMoreView("empty");
        return;
    }

    const fragment = document.createDocumentFragment();

    items.forEach(record => {
        fragment.append(createMoreCard(record));
    });

    elements.moreList.replaceChildren(fragment);
    setText(elements.moreSummary, `${items.length} ${items.length === 1 ? "title" : "titles"}`);
    setMoreView("list");
}

function describeMoreError(error) {
    if (error instanceof ApiError) {
        if (error.kind === "not-found") {
            return "TMDB no longer lists recommendations for this title.";
        }

        return error.message;
    }

    return "Check your connection and try again.";
}

function showMoreError(message) {
    setText(elements.moreErrorMessage, message);
    setMoreView("error");
}

async function loadMore() {
    if (!state.id || !state.mediaType) {
        return;
    }

    const key = `${state.mediaType}:${state.id}`;
    moreState.controller?.abort();

    const controller = new AbortController();
    moreState.controller = controller;
    setMoreView("loading");

    try {
        let data = await tmdb(
            `/${state.mediaType}/${state.id}/recommendations`,
            {},
            controller.signal
        );
        let items = collectMoreItems(data);

        // Some titles have no recommendations; similar titles are the
        // next-best source and keep the section useful.
        if (!items.length) {
            data = await tmdb(
                `/${state.mediaType}/${state.id}/similar`,
                {},
                controller.signal
            );
            items = collectMoreItems(data);
        }

        if (moreState.controller !== controller) {
            return;
        }

        moreState.cache.set(key, items);
        renderMore(items);
    } catch (error) {
        if (error?.name === "AbortError" || moreState.controller !== controller) {
            return;
        }

        if (error?.name === "TimeoutError") {
            showMoreError("The recommendations request timed out. Check your connection and try again.");
            return;
        }

        showMoreError(describeMoreError(error));
    } finally {
        if (moreState.controller === controller) {
            moreState.controller = null;
        }
    }
}

function prepareMore() {
    if (!state.id || !state.mediaType) {
        if (elements.moreSection) {
            elements.moreSection.hidden = true;
        }

        return;
    }

    moreState.controller?.abort();
    moreState.controller = null;

    if (elements.moreSection) {
        elements.moreSection.hidden = false;
    }

    setText(elements.moreSummary, "");
    renderMoreSkeletons();

    const key = `${state.mediaType}:${state.id}`;
    const cached = moreState.cache.get(key);

    if (cached) {
        renderMore(cached);
        return;
    }

    setMoreView("loading");
    loadMore();
}

function openTrailer(video, trigger) {
    if (!elements.trailerDialog || !elements.trailerFrame) {
        return;
    }

    const name =
        typeof video.name === "string" && video.name.trim()
            ? video.name.trim()
            : "Untitled video";
    const type = typeof video.type === "string" && video.type.trim() ? video.type.trim() : "Video";
    const metaParts = [type];

    if (video.official === true) {
        metaParts.push("Official");
    }

    const year = getVideoYear(video);

    if (year) {
        metaParts.push(year);
    }

    trailerState.trigger = trigger || null;
    setText(elements.trailerDialogTitle, name);
    setText(elements.trailerDialogMeta, metaParts.join(" · "));
    elements.trailerFrame.title = `${name} — ${type}`;

    if (elements.trailerExternal) {
        elements.trailerExternal.href = `https://www.youtube.com/watch?v=${encodeURIComponent(video.key)}`;
    }

    elements.trailerFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.key)}?autoplay=1&rel=0`;
    document.body.classList.add("md-trailer-open");

    if (!elements.trailerDialog.open) {
        elements.trailerDialog.showModal();
    }

    elements.trailerClose?.focus({ preventScroll: true });
}

function closeTrailerDialog() {
    if (elements.trailerDialog?.open) {
        elements.trailerDialog.close();
    }
}

function handleTrailerDialogClose() {
    if (elements.trailerFrame) {
        elements.trailerFrame.removeAttribute("src");
        elements.trailerFrame.title = "Trailer player";
    }

    document.body.classList.remove("md-trailer-open");

    const trigger = trailerState.trigger;
    trailerState.trigger = null;

    if (trigger?.isConnected && typeof trigger.focus === "function") {
        trigger.focus({ preventScroll: true });
    }
}

function render(data) {
    const isTv = state.mediaType === "tv";
    const title = getTitle(data);
    const date = getDate(data);
    const year = getYear(date);
    const runtime = getRuntime(data, isTv);
    const runtimeText = formatRuntime(runtime);
    const rating = getRating(data);
    const certification = getCertification(data, isTv);

    document.title = `${title} — Bastet`;

    setText(elements.title, title);

    if (elements.certification) {
        elements.certification.hidden = !certification;
        setText(elements.certification, certification);
    }

    if (elements.certificationSeparator) {
        elements.certificationSeparator.hidden = !certification;
    }

    const tagline = typeof data.tagline === "string" ? data.tagline.trim() : "";
    if (elements.tagline) {
        elements.tagline.hidden = !tagline;
        setText(elements.tagline, tagline);
    }

    setText(elements.year, year || "Year unknown");
    setText(elements.ratingValue, rating ? rating.toFixed(1) : "—");

    if (elements.runtime) {
        elements.runtime.hidden = !runtimeText;
        setText(elements.runtime, runtimeText);
    }

    if (elements.runtimeSeparator) {
        elements.runtimeSeparator.hidden = !runtimeText;
    }

    renderGenres(data.genres);

    const overview = typeof data.overview === "string" ? data.overview.trim() : "";
    if (elements.overview) {
        elements.overview.textContent = overview || "No synopsis is available for this title yet.";
        elements.overview.classList.toggle("is-missing", !overview);
    }

    prepareSeasons(data, isTv);
    prepareCollection(data, isTv);
    prepareMore();
    renderProduction(data);
    renderCast(data);
    renderTrailers(data);

    const directorNames = Array.isArray(data.credits?.crew)
        ? data.credits.crew
              .filter(person => person && person.job === "Director" && typeof person.name === "string")
              .map(person => person.name.trim())
              .filter(Boolean)
        : [];
    const creatorNames = Array.isArray(data.created_by)
        ? data.created_by
              .map(person => (person && typeof person.name === "string" ? person.name.trim() : ""))
              .filter(Boolean)
        : [];
    const creditNames = isTv ? creatorNames : directorNames;

    setText(elements.creditLabel, isTv ? "Created by" : "Director");
    setText(elements.credit, creditNames.length ? creditNames.join(", ") : "Not available");

    setText(elements.releaseLabel, isTv ? "First aired" : "Release");
    setText(elements.release, formatDate(date));

    setText(elements.runtimeFactLabel, isTv ? "Episode runtime" : "Runtime");
    setText(elements.runtimeFactValue, runtimeText || "Not available");

    const seasons = isTv ? Number(data.number_of_seasons) : 0;
    if (elements.seasonsFact) {
        elements.seasonsFact.hidden = !(isTv && seasons > 0);
        setText(elements.seasons, seasons > 0 ? `${seasons} ${seasons === 1 ? "season" : "seasons"}` : "—");
    }

    const status = typeof data.status === "string" ? data.status.trim() : "";
    if (elements.statusFact) {
        elements.statusFact.hidden = !status;
        setText(elements.status, status);
    }

    setText(elements.certificationDetail, certification || "Not rated");
    setText(elements.originCountry, getOriginCountries(data));
    setText(elements.language, getLanguageName(data.original_language));
    setText(elements.typeDetail, isTv ? "TV series" : "Movie");
    setText(elements.factsTitle, isTv ? "Series Details" : "Movie Details");

    const votes = Number(data.vote_count);
    setText(
        elements.voteDetail,
        rating
            ? `${rating.toFixed(1)}/10${Number.isFinite(votes) && votes > 0 ? ` · ${new Intl.NumberFormat("en").format(votes)} votes` : ""}`
            : "No rating yet"
    );

    const backdropUrl = imageUrl(data.backdrop_path, "w1280");

    if (elements.backdrop) {
        elements.backdrop.alt = "";

        if (backdropUrl) {
            elements.backdrop.hidden = false;
            elements.backdrop.onerror = () => {
                elements.backdrop.hidden = true;
                elements.backdrop.removeAttribute("src");
            };
            elements.backdrop.src = backdropUrl;
        } else {
            elements.backdrop.hidden = true;
            elements.backdrop.removeAttribute("src");
            elements.backdrop.onerror = null;
        }
    }

    state.data = data;
    syncWatchlistButton();
    announceWatchlist("");
}

function showError(title, message, { canRetry = false } = {}) {
    setText(elements.errorTitle, title);
    setText(elements.errorMessage, message);

    if (elements.retry) {
        elements.retry.hidden = !canRetry;
    }

    setView("error");
    document.title = "Title unavailable — Bastet";
}

function describeError(error) {
    if (error instanceof ApiError) {
        if (error.kind === "config") {
            return {
                title: "TMDB credentials are missing",
                message: error.message,
                canRetry: false
            };
        }

        if (error.kind === "not-found") {
            return {
                title: "We couldn't find that title",
                message: error.message,
                canRetry: false
            };
        }

        if (error.kind === "auth") {
            return {
                title: "TMDB rejected this request",
                message: error.message,
                canRetry: false
            };
        }

        return {
            title: "TMDB didn't answer as expected",
            message: error.message,
            canRetry: true
        };
    }

    return {
        title: "We couldn't reach TMDB",
        message: "Check your connection and try again.",
        canRetry: true
    };
}

async function loadDetails() {
    if (!state.id || !state.mediaType) {
        return;
    }

    state.controller?.abort();
    state.controller = new AbortController();
    const { signal } = state.controller;

    seasonState.controller?.abort();
    collectionState.controller?.abort();
    moreState.controller?.abort();

    setView("loading");
    announceWatchlist("");

    try {
        const data = await tmdb(
            `/${state.mediaType}/${state.id}`,
            {
                append_to_response: "credits,videos,release_dates,content_ratings"
            },
            signal
        );

        if (!data || typeof data !== "object") {
            throw new ApiError("request", "TMDB returned an empty title record.");
        }

        render(data);
        setView("detail");
    } catch (error) {
        if (error?.name === "AbortError") {
            return;
        }

        if (error?.name === "TimeoutError") {
            showError(
                "TMDB took too long to respond",
                "The request timed out. Check your connection and try again.",
                { canRetry: true }
            );
            return;
        }

        const copy = describeError(error);
        showError(copy.title, copy.message, { canRetry: copy.canRetry });
    }
}

function init() {
    const route = parseRoute();

    if (!route) {
        showError(
            "This title link is incomplete",
            "Bastet needs both a TMDB ID and a media type. Open a title from the app, or use a link such as movie.html?id=27205&type=movie."
        );
        return;
    }

    state.id = route.id;
    state.mediaType = route.mediaType;

    elements.watchlist?.addEventListener("click", toggleWatchlist);
    window.addEventListener(STORAGE_CHANGE_EVENT, event => {
        if (event.detail?.collection === "watchlist") {
            syncWatchlistButton();
        }
    });
    window.addEventListener("pageshow", syncWatchlistButton);
    elements.retry?.addEventListener("click", loadDetails);
    elements.personClose?.addEventListener("click", closePersonDialog);
    elements.personRetry?.addEventListener("click", () => {
        if (personState.id) {
            loadPerson(personState.id);
        }
    });

    elements.personDialog?.addEventListener("click", event => {
        if (event.target === elements.personDialog) {
            closePersonDialog();
        }
    });

    elements.personDialog?.addEventListener("close", handlePersonDialogClose);
    elements.trailerClose?.addEventListener("click", closeTrailerDialog);
    elements.trailerDialog?.addEventListener("click", event => {
        if (event.target === elements.trailerDialog) {
            closeTrailerDialog();
        }
    });
    elements.trailerDialog?.addEventListener("close", handleTrailerDialogClose);
    elements.seasonTabs?.addEventListener("keydown", handleSeasonKeydown);
    elements.episodesRetry?.addEventListener("click", () => {
        if (seasonState.selected !== null) {
            selectSeason(seasonState.selected);
        }
    });
    elements.collectionRetry?.addEventListener("click", () => {
        if (collectionState.id) {
            loadCollection(collectionState.id);
        }
    });
    elements.moreRetry?.addEventListener("click", loadMore);

    renderEpisodeSkeletons();
    renderCollectionSkeletons();
    renderMoreSkeletons();

    loadDetails();
}

init();
