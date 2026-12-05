import { TMDB_LANGUAGE } from "./config.js";
import { getLanguage, t } from "./localization.js";
import { getPreferences, STORAGE_CHANGE_EVENT } from "./storage.js";
import { applyStoredPreferences } from "./page-preferences.js";
import { filterReleasedTitles, imageUrl, tmdb } from "./tmdb.js";
import { initializeSidebarNavigation } from "./sidebar-navigation.js";
import { enableMouseDragScroll } from "./horizontal-drag.js";

const params = new URLSearchParams(window.location.search);
const companyId = Number(params.get("id"));
const validRequest = Number.isSafeInteger(companyId) && companyId > 0;

const elements = {
    back: document.querySelector("#production-back"),
    content: document.querySelector(".production-page-content"),
    loading: document.querySelector("#production-loading"),
    error: document.querySelector("#production-error"),
    errorMessage: document.querySelector("#production-error-message"),
    retry: document.querySelector("#production-retry"),
    detail: document.querySelector("#production-detail"),
    logo: document.querySelector("#production-logo"),
    logoFallback: document.querySelector("#production-logo-fallback"),
    name: document.querySelector("#production-name"),
    location: document.querySelector("#production-location"),
    countryRow: document.querySelector("#production-country-row"),
    country: document.querySelector("#production-country"),
    catalogueRow: document.querySelector("#production-catalogue-row"),
    catalogue: document.querySelector("#production-catalogue"),
    popular: document.querySelector("#production-popular"),
    popularEmpty: document.querySelector("#production-popular-empty"),
    topRated: document.querySelector("#production-top-rated"),
    topRatedEmpty: document.querySelector("#production-top-rated-empty"),
    recent: document.querySelector("#production-recent"),
    recentEmpty: document.querySelector("#production-recent-empty")
};

let company = null;
let showUnreleasedContent = getPreferences()?.showUnreleasedContent !== false;

applyStoredPreferences();
initializeSidebarNavigation();
document
    .querySelectorAll(".production-carousel")
    .forEach(row => enableMouseDragScroll(row));

const returnId = Number(params.get("fromId"));
const returnType = params.get("fromType");

if (Number.isSafeInteger(returnId) && returnId > 0 && ["movie", "tv"].includes(returnType)) {
    const returnUrl = new URL("movie.html", window.location.href);
    returnUrl.searchParams.set("id", String(returnId));
    returnUrl.searchParams.set("type", returnType);
    elements.back.href = returnUrl.href;
}

function parseDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
        ? date
        : null;
}

function movieUrl(movie) {
    const id = Number(movie?.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return "";
    }

    const url = new URL("movie.html", window.location.href);
    url.searchParams.set("id", String(id));
    url.searchParams.set("type", "movie");
    return url.href;
}

function createMovieCard(movie) {
    const article = document.createElement("article");
    article.className = "production-card";

    const title = movie.title || movie.name || t("Untitled");
    const href = movieUrl(movie);
    const posterLink = document.createElement("a");
    posterLink.className = "production-poster-link";
    posterLink.href = href || "index.html#home";
    posterLink.setAttribute("aria-label", t("View details for {title}", { title }));

    const poster = document.createElement("span");
    poster.className = "production-poster";
    const fallback = document.createElement("span");
    fallback.className = "material-symbols-rounded";
    fallback.setAttribute("aria-hidden", "true");
    fallback.textContent = "movie";

    if (movie.poster_path) {
        const image = document.createElement("img");
        image.src = imageUrl(movie.poster_path, "w342");
        image.alt = t("{title} poster", { title });
        image.loading = "lazy";
        image.decoding = "async";
        fallback.hidden = true;
        image.onerror = () => {
            image.hidden = true;
            fallback.hidden = false;
        };
        poster.append(image, fallback);
    } else {
        poster.append(fallback);
    }

    const cardTitle = document.createElement("span");
    cardTitle.className = "production-card-title";
    cardTitle.textContent = title;
    posterLink.append(poster, cardTitle);

    const year = document.createElement("p");
    year.className = "production-card-year";
    year.textContent = parseDate(movie.release_date)?.getUTCFullYear().toString() || "—";

    article.append(posterLink, year);
    return article;
}

function renderMovieRow(target, emptyState, data, emptyMessage) {
    const movies = Array.isArray(data?.results)
        ? filterReleasedTitles(data.results)
            .filter(movie => Number.isSafeInteger(Number(movie?.id)) && Number(movie.id) > 0)
        : [];

    target.replaceChildren(...movies.slice(0, 20).map(createMovieCard));
    emptyState.textContent = emptyMessage;
    emptyState.hidden = movies.length > 0;
}

function renderCompany(details, popular, topRated, recent) {
    company = details;
    const name = details.name || t("Unknown company");
    document.title = `${name} — Bastet`;
    elements.name.textContent = name;

    elements.logo.hidden = true;
    elements.logo.removeAttribute("src");
    elements.logoFallback.hidden = false;
    elements.logoFallback.textContent = name;
    elements.logo.alt = "";

    if (details.logo_path) {
        elements.logo.onload = () => {
            elements.logo.hidden = false;
            elements.logoFallback.hidden = true;
        };
        elements.logo.onerror = () => {
            elements.logo.hidden = true;
            elements.logoFallback.hidden = false;
        };
        elements.logo.src = imageUrl(details.logo_path, "w500");
        elements.logo.alt = t("{title} logo", { title: name });
    }

    const headquarters = typeof details.headquarters === "string"
        ? details.headquarters.trim()
        : "";
    const country = typeof details.origin_country === "string"
        ? details.origin_country.trim()
        : "";
    elements.location.textContent = [headquarters, country].filter(Boolean).join(" · ");
    elements.location.hidden = !elements.location.textContent;
    elements.country.textContent = country;
    elements.countryRow.hidden = !country;

    const total = Number(popular.total_results);
    elements.catalogueRow.hidden = !Number.isSafeInteger(total) || total < 0;
    elements.catalogue.textContent = elements.catalogueRow.hidden
        ? ""
        : t("{count} titles", { count: new Intl.NumberFormat(getLanguage()).format(total) });

    renderMovieRow(elements.popular, elements.popularEmpty, popular, t("No popular movies are available."));
    renderMovieRow(elements.topRated, elements.topRatedEmpty, topRated, t("No top-rated movies are available."));
    renderMovieRow(elements.recent, elements.recentEmpty, recent, t("No recent movies are available."));

    elements.loading.hidden = true;
    elements.error.hidden = true;
    elements.detail.hidden = false;
    elements.content.removeAttribute("aria-busy");
}

function showError(message, canRetry = true) {
    elements.loading.hidden = true;
    elements.detail.hidden = true;
    elements.error.hidden = false;
    elements.errorMessage.textContent = message;
    elements.retry.hidden = !canRetry;
    elements.content.removeAttribute("aria-busy");
}

async function loadProduction() {
    if (!validRequest) {
        showError(t("This production company link is invalid or incomplete."), false);
        return;
    }

    elements.error.hidden = true;
    elements.detail.hidden = true;
    elements.loading.hidden = false;
    elements.content.setAttribute("aria-busy", "true");

    const discoverParams = {
        language: TMDB_LANGUAGE,
        with_companies: String(companyId),
        include_adult: "false",
        page: 1
    };
    const today = new Date().toISOString().slice(0, 10);

    try {
        const [details, popular, topRated, recent] = await Promise.all([
            tmdb(`/company/${companyId}`),
            tmdb("/discover/movie", {
                ...discoverParams,
                sort_by: "popularity.desc"
            }),
            tmdb("/discover/movie", {
                ...discoverParams,
                sort_by: "vote_average.desc",
                "vote_count.gte": 50
            }),
            tmdb("/discover/movie", {
                ...discoverParams,
                sort_by: "primary_release_date.desc",
                "primary_release_date.lte": today
            })
        ]);

        if (!details || Number(details.id) !== companyId) {
            throw new Error(t("TMDB returned an invalid production company response."));
        }

        renderCompany(details, popular, topRated, recent);
    } catch (error) {
        console.error("Could not load production company:", error);
        showError(error instanceof Error ? error.message : t("Unable to load production company."));
    }
}

elements.retry.addEventListener("click", loadProduction);

window.addEventListener(STORAGE_CHANGE_EVENT, event => {
    if (event.detail?.collection === "preferences" && event.detail.source === "storage") {
        const nextShowUnreleasedContent =
            event.detail.items?.showUnreleasedContent !== false;
        const changed = nextShowUnreleasedContent !== showUnreleasedContent;
        showUnreleasedContent = nextShowUnreleasedContent;
        applyStoredPreferences();

        if (changed) {
            loadProduction();
        }
    }
});

loadProduction();
