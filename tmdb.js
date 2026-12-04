import { TMDB_ACCESS_TOKEN, TMDB_API_KEY } from "./config.js";

const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/";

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
