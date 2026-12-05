import { TMDB_ACCESS_TOKEN, TMDB_API_KEY } from "./config.js";
import { getPreferences } from "./storage.js";

const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/";
const THEATRICAL_AND_DIGITAL_RELEASE_TYPES = new Set([1, 2, 3, 4]);

function isValidDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
}

function titleHasReleased(title, today) {
    const dates = [
        title?.release_date,
        title?.first_air_date,
        title?.releaseDate
    ].filter(isValidDate);

    const regionalReleases = Array.isArray(title?.release_dates?.results)
        ? title.release_dates.results.flatMap(region =>
            Array.isArray(region.release_dates) ? region.release_dates : []
        )
        : [];

    regionalReleases.forEach(release => {
        const releaseDate = typeof release.release_date === "string"
            ? release.release_date.slice(0, 10)
            : "";

        if (
            THEATRICAL_AND_DIGITAL_RELEASE_TYPES.has(Number(release.type)) &&
            isValidDate(releaseDate)
        ) {
            dates.push(releaseDate);
        }
    });

    return dates.length === 0 || dates.some(date => date <= today);
}

export function hasTitleBeenReleased(title) {
    return titleHasReleased(title, new Date().toISOString().slice(0, 10));
}

export function isTitleReleased(title) {
    return getPreferences()?.showUnreleasedContent !== false ||
        hasTitleBeenReleased(title);
}

export function filterReleasedTitles(titles) {
    if (!Array.isArray(titles)) {
        return [];
    }

    if (getPreferences()?.showUnreleasedContent !== false) {
        return titles;
    }

    const today = new Date().toISOString().slice(0, 10);
    return titles.filter(title => titleHasReleased(title, today));
}

export async function tmdb(path, params = {}) {
    const url = new URL(`${API_BASE}${path}`);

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

export function imageUrl(path, size) {
    return path
        ? `${IMAGE_BASE}${size}${path}`
        : "";
}
