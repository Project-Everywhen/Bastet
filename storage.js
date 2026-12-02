const STORAGE_VERSION = 1;

export const STORAGE_KEYS = Object.freeze({
    watchlist: "bastet.watchlist.v1",
    history: "bastet.history.v1",
    preferences: "bastet.preferences.v1"
});

export const STORAGE_CHANGE_EVENT = "bastet:storage-change";
export const HISTORY_LIMIT = 50;

let historyLimit = HISTORY_LIMIT;
let storageWarningShown = false;
const malformedWarnings = {
    watchlist: false,
    history: false
};

const memoryState = {
    watchlist: [],
    history: [],
    preferences: null
};

const memoryOnly = {
    watchlist: false,
    history: false,
    preferences: false
};

function copyRecords(records) {
    return records.map(record => ({ ...record }));
}

function identityFor(movie) {
    return `${movie.mediaType}:${movie.id}`;
}

function normalizeMediaType(value) {
    const type = String(value || "").trim().toLowerCase();
    return type === "movie" || type === "tv" ? type : "";
}

function normalizePath(value) {
    if (typeof value !== "string") {
        return null;
    }

    const path = value.trim();

    if (!/^\/(?!\/)(?!.*\.\.)[a-z0-9/_-]+\.[a-z0-9]+$/i.test(path)) {
        return null;
    }

    return path;
}

function normalizeDate(value) {
    if (typeof value !== "string") {
        return "";
    }

    const date = value.trim().slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return "";
    }

    const [year, month, day] = date.split("-").map(Number);
    const validDate = new Date(Date.UTC(year, month - 1, day));

    return validDate.getUTCFullYear() === year &&
        validDate.getUTCMonth() === month - 1 &&
        validDate.getUTCDate() === day
        ? date
        : "";
}

export function normalizeMovie(candidate) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
        return null;
    }

    const id = Number(candidate.id);
    const mediaType = normalizeMediaType(
        candidate.mediaType ?? candidate.media_type ?? candidate.type
    );
    const title = String(candidate.title || candidate.name || "").trim().slice(0, 240);

    if (!Number.isSafeInteger(id) || id <= 0 || !mediaType || !title) {
        return null;
    }

    const rawRating = Number(candidate.voteAverage ?? candidate.vote_average);
    const voteAverage = Number.isFinite(rawRating)
        ? Math.min(10, Math.max(0, rawRating))
        : 0;

    return {
        id,
        mediaType,
        title,
        posterPath: normalizePath(candidate.posterPath ?? candidate.poster_path),
        backdropPath: normalizePath(candidate.backdropPath ?? candidate.backdrop_path),
        releaseDate: normalizeDate(
            candidate.releaseDate ?? candidate.release_date ?? candidate.first_air_date
        ),
        voteAverage,
        overview: String(candidate.overview || "").trim().slice(0, 5000)
    };
}

function normalizeHistoryRecord(candidate) {
    const movie = normalizeMovie(candidate);

    if (!movie) {
        return null;
    }

    const viewedAt = typeof candidate.viewedAt === "string" &&
        Number.isFinite(Date.parse(candidate.viewedAt))
        ? new Date(candidate.viewedAt).toISOString()
        : "";

    return { ...movie, viewedAt };
}

function normalizeCollection(collection, items) {
    const records = [];
    const identities = new Set();

    for (const candidate of items) {
        const record = collection === "history"
            ? normalizeHistoryRecord(candidate)
            : normalizeMovie(candidate);

        if (!record) {
            continue;
        }

        const identity = identityFor(record);

        if (identities.has(identity)) {
            continue;
        }

        identities.add(identity);
        records.push(record);
    }

    if (collection === "history") {
        records.sort((left, right) => {
            const leftTime = Date.parse(left.viewedAt);
            const rightTime = Date.parse(right.viewedAt);
            const leftValid = Number.isFinite(leftTime);
            const rightValid = Number.isFinite(rightTime);

            if (leftValid && rightValid) {
                return rightTime - leftTime;
            }

            if (leftValid) {
                return -1;
            }

            if (rightValid) {
                return 1;
            }

            return 0;
        });

        return records.slice(0, historyLimit);
    }

    return records;
}

function warnStorageUnavailable(error) {
    if (storageWarningShown) {
        return;
    }

    storageWarningShown = true;
    console.warn("Bastet browser storage is unavailable; changes are kept for this tab session.", error);
}

function readCollection(collection) {
    if (memoryOnly[collection]) {
        return copyRecords(memoryState[collection]);
    }

    let raw;

    try {
        raw = window.localStorage.getItem(STORAGE_KEYS[collection]);
    } catch (error) {
        memoryOnly[collection] = true;
        warnStorageUnavailable(error);
        return copyRecords(memoryState[collection]);
    }

    if (!raw) {
        memoryState[collection] = [];
        malformedWarnings[collection] = false;
        return [];
    }

    let parsed;

    try {
        parsed = JSON.parse(raw);
    } catch (error) {
        if (!malformedWarnings[collection]) {
            malformedWarnings[collection] = true;
            console.warn(`Bastet ignored malformed ${collection} storage data.`, error);
        }
        memoryState[collection] = [];
        return [];
    }

    if (
        !parsed ||
        parsed.version !== STORAGE_VERSION ||
        !Array.isArray(parsed.items)
    ) {
        memoryState[collection] = [];
        return [];
    }

    const records = normalizeCollection(collection, parsed.items);
    malformedWarnings[collection] = false;
    memoryState[collection] = copyRecords(records);
    return records;
}

function emitChange(collection, records, persisted, source = "local") {
    const items = collection === "preferences"
        ? (records ? JSON.parse(JSON.stringify(records)) : null)
        : copyRecords(records);

    window.dispatchEvent(new CustomEvent(STORAGE_CHANGE_EVENT, {
        detail: {
            collection,
            items,
            persisted,
            source
        }
    }));
}

function writeCollection(collection, items) {
    const records = normalizeCollection(collection, items);
    memoryState[collection] = copyRecords(records);

    let persisted = false;

    try {
        window.localStorage.setItem(
            STORAGE_KEYS[collection],
            JSON.stringify({ version: STORAGE_VERSION, items: records })
        );
        memoryOnly[collection] = false;
        persisted = true;
    } catch (error) {
        memoryOnly[collection] = true;
        warnStorageUnavailable(error);
    }

    emitChange(collection, records, persisted);

    return {
        ok: true,
        persisted,
        items: copyRecords(records)
    };
}

function unchangedResult(collection) {
    return {
        ok: true,
        persisted: !memoryOnly[collection],
        items: readCollection(collection)
    };
}

export function getWatchlist() {
    return readCollection("watchlist");
}

export function addToWatchlist(candidate) {
    const movie = normalizeMovie(candidate);

    if (!movie) {
        return { ok: false, persisted: false, items: getWatchlist() };
    }

    const current = getWatchlist();
    const identity = identityFor(movie);

    if (current.some(item => identityFor(item) === identity)) {
        return unchangedResult("watchlist");
    }

    return writeCollection("watchlist", [movie, ...current]);
}

export function removeFromWatchlist(candidate) {
    const movie = normalizeMovie(candidate);

    if (!movie) {
        return { ok: false, persisted: false, items: getWatchlist() };
    }

    const current = getWatchlist();
    const identity = identityFor(movie);
    const next = current.filter(item => identityFor(item) !== identity);

    if (next.length === current.length) {
        return unchangedResult("watchlist");
    }

    return writeCollection("watchlist", next);
}

export function isInWatchlist(candidate) {
    const movie = normalizeMovie(candidate);

    if (!movie) {
        return false;
    }

    const identity = identityFor(movie);
    return getWatchlist().some(item => identityFor(item) === identity);
}

export function getHistory() {
    return readCollection("history");
}

export function recordView(candidate) {
    const movie = normalizeMovie(candidate);

    if (!movie) {
        return { ok: false, persisted: false, items: getHistory() };
    }

    const current = getHistory();
    const identity = identityFor(movie);
    const viewed = { ...movie, viewedAt: new Date().toISOString() };
    const next = [
        viewed,
        ...current.filter(item => identityFor(item) !== identity)
    ].slice(0, historyLimit);

    return writeCollection("history", next);
}

export function clearHistory() {
    return writeCollection("history", []);
}

export function configureHistoryLimit(limit) {
    const nextLimit = Math.floor(Number(limit));

    if (!Number.isFinite(nextLimit) || nextLimit < 1) {
        return false;
    }

    historyLimit = nextLimit;
    const current = getHistory();

    if (current.length > historyLimit) {
        writeCollection("history", current.slice(0, historyLimit));
    }

    return true;
}

export function getPreferences() {
    if (memoryOnly.preferences) {
        return memoryState.preferences
            ? JSON.parse(JSON.stringify(memoryState.preferences))
            : null;
    }

    let raw;

    try {
        raw = window.localStorage.getItem(STORAGE_KEYS.preferences);
    } catch (error) {
        memoryOnly.preferences = true;
        warnStorageUnavailable(error);
        return memoryState.preferences
            ? JSON.parse(JSON.stringify(memoryState.preferences))
            : null;
    }

    if (!raw) {
        memoryState.preferences = null;
        return null;
    }

    let parsed;

    try {
        parsed = JSON.parse(raw);
    } catch (error) {
        console.warn("Bastet ignored malformed preferences storage data.", error);
        memoryState.preferences = null;
        return null;
    }

    if (
        !parsed ||
        parsed.version !== STORAGE_VERSION ||
        !parsed.preferences ||
        typeof parsed.preferences !== "object" ||
        Array.isArray(parsed.preferences)
    ) {
        memoryState.preferences = null;
        return null;
    }

    memoryState.preferences = JSON.parse(JSON.stringify(parsed.preferences));
    return JSON.parse(JSON.stringify(parsed.preferences));
}

export function setPreferences(preferences) {
    if (!preferences || typeof preferences !== "object" || Array.isArray(preferences)) {
        return { ok: false, persisted: false, preferences: getPreferences() };
    }

    const nextPreferences = JSON.parse(JSON.stringify(preferences));
    memoryState.preferences = JSON.parse(JSON.stringify(nextPreferences));

    let persisted = false;

    try {
        window.localStorage.setItem(
            STORAGE_KEYS.preferences,
            JSON.stringify({
                version: STORAGE_VERSION,
                preferences: nextPreferences
            })
        );
        memoryOnly.preferences = false;
        persisted = true;
    } catch (error) {
        memoryOnly.preferences = true;
        warnStorageUnavailable(error);
    }

    emitChange("preferences", nextPreferences, persisted);

    return {
        ok: true,
        persisted,
        preferences: JSON.parse(JSON.stringify(nextPreferences))
    };
}

function handleStorageEvent(event) {
    const changedCollections = event.key === null
        ? Object.keys(STORAGE_KEYS)
        : Object.entries(STORAGE_KEYS)
            .filter(([, key]) => key === event.key)
            .map(([collection]) => collection);

    for (const collection of changedCollections) {
        memoryOnly[collection] = false;

        if (event.key === null) {
            memoryState[collection] = [];
        }

        if (collection === "preferences") {
            memoryState.preferences = null;
            const preferences = getPreferences();
            emitChange(
                "preferences",
                preferences,
                !memoryOnly.preferences,
                "storage"
            );
            continue;
        }

        const records = readCollection(collection);
        emitChange(collection, records, !memoryOnly[collection], "storage");
    }
}

window.addEventListener("storage", handleStorageEvent);
