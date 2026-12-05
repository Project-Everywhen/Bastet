import { TMDB_LANGUAGE } from "./config.js";
import { getLanguage, t } from "./localization.js";
import { getPreferences, STORAGE_CHANGE_EVENT } from "./storage.js";
import { applyStoredPreferences } from "./page-preferences.js";
import { filterReleasedTitles, imageUrl, tmdb } from "./tmdb.js";

const params = new URLSearchParams(window.location.search);
const personId = Number(params.get("id"));
const validRequest = Number.isSafeInteger(personId) && personId > 0;

const elements = {
    back: document.querySelector("#person-back"),
    content: document.querySelector(".person-page-content"),
    loading: document.querySelector("#person-loading"),
    error: document.querySelector("#person-error"),
    errorMessage: document.querySelector("#person-error-message"),
    retry: document.querySelector("#person-retry"),
    detail: document.querySelector("#person-detail"),
    photo: document.querySelector("#person-photo"),
    photoFallback: document.querySelector("#person-photo-fallback"),
    name: document.querySelector("#person-name"),
    bornRow: document.querySelector("#person-born-row"),
    born: document.querySelector("#person-born"),
    placeRow: document.querySelector("#person-place-row"),
    place: document.querySelector("#person-place"),
    creditsCount: document.querySelector("#person-credits-count"),
    biography: document.querySelector("#person-biography"),
    popular: document.querySelector("#person-popular"),
    popularEmpty: document.querySelector("#person-popular-empty"),
    latest: document.querySelector("#person-latest"),
    latestEmpty: document.querySelector("#person-latest-empty")
};

let person = null;
let showUnreleasedContent = getPreferences()?.showUnreleasedContent !== false;

applyStoredPreferences();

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
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        return null;
    }

    return date;
}

function formatDate(value) {
    const date = parseDate(value);
    return date
        ? new Intl.DateTimeFormat(getLanguage(), {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC"
        }).format(date)
        : "";
}

function personAge(birthday, endDate) {
    const birthDate = parseDate(birthday);
    if (!birthDate) {
        return null;
    }

    const end = parseDate(endDate) || new Date();
    let age = end.getUTCFullYear() - birthDate.getUTCFullYear();
    const hasHadBirthday = end.getUTCMonth() > birthDate.getUTCMonth() ||
        (end.getUTCMonth() === birthDate.getUTCMonth() &&
            end.getUTCDate() >= birthDate.getUTCDate());

    if (!hasHadBirthday) {
        age -= 1;
    }

    return age >= 0 ? age : null;
}

function creditDate(credit) {
    return credit.release_date || credit.first_air_date || "";
}

function creditTimestamp(credit) {
    return parseDate(creditDate(credit))?.getTime() || 0;
}

function collectCredits(personDetails) {
    const castCredits = Array.isArray(personDetails.combined_credits?.cast)
        ? personDetails.combined_credits.cast
        : [];
    const crewCredits = Array.isArray(personDetails.combined_credits?.crew)
        ? personDetails.combined_credits.crew
        : [];
    const credits = [
        ...castCredits,
        ...crewCredits
    ];
    const uniqueCredits = new Map();

    for (const credit of credits) {
        const id = Number(credit?.id);
        const title = credit?.title || credit?.name;

        if (
            !Number.isSafeInteger(id) ||
            id <= 0 ||
            !["movie", "tv"].includes(credit.media_type) ||
            !title
        ) {
            continue;
        }

        const key = `${credit.media_type}:${id}`;
        const existing = uniqueCredits.get(key);

        if (!existing || (!existing.poster_path && credit.poster_path)) {
            uniqueCredits.set(key, { ...credit, id });
        }
    }

    return filterReleasedTitles([...uniqueCredits.values()]);
}

function creditUrl(credit) {
    const url = new URL("movie.html", window.location.href);
    url.searchParams.set("id", String(credit.id));
    url.searchParams.set("type", credit.media_type);
    return url.href;
}

function createCreditCard(credit) {
    const article = document.createElement("article");
    article.className = "person-credit";

    const title = credit.title || credit.name || t("Unknown");
    const posterLink = document.createElement("a");
    posterLink.className = "person-credit-poster-link";
    posterLink.href = creditUrl(credit);
    posterLink.setAttribute("aria-label", t("View details for {title}", { title }));

    const poster = document.createElement("span");
    poster.className = "person-credit-poster";
    const fallback = document.createElement("span");
    fallback.className = "material-symbols-rounded";
    fallback.setAttribute("aria-hidden", "true");
    fallback.textContent = "movie";

    if (credit.poster_path) {
        const image = document.createElement("img");
        image.src = imageUrl(credit.poster_path, "w342");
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

    posterLink.append(poster);

    const titleLink = document.createElement("a");
    titleLink.className = "person-credit-title";
    titleLink.href = posterLink.href;
    titleLink.textContent = title;

    const date = creditDate(credit);
    const year = document.createElement("p");
    year.className = "person-credit-year";
    year.textContent = parseDate(date)?.getUTCFullYear().toString() || "—";

    article.append(posterLink, titleLink, year);
    return article;
}

function renderCreditSection(target, emptyState, credits) {
    const visibleCredits = credits.slice(0, 20);
    target.replaceChildren(...visibleCredits.map(createCreditCard));
    emptyState.hidden = visibleCredits.length > 0;
}

function renderProfile(personDetails, credits) {
    const name = personDetails.name || t("Unknown person");
    person = personDetails;
    document.title = `${name} — Bastet`;
    elements.name.textContent = name;

    elements.photo.hidden = true;
    elements.photo.removeAttribute("src");
    elements.photoFallback.hidden = false;

    if (personDetails.profile_path) {
        elements.photo.onload = () => {
            elements.photo.hidden = false;
            elements.photoFallback.hidden = true;
        };
        elements.photo.onerror = () => {
            elements.photo.hidden = true;
            elements.photoFallback.hidden = false;
        };
        elements.photo.src = imageUrl(personDetails.profile_path, "w500");
        elements.photo.alt = name;
    } else {
        elements.photo.alt = "";
    }

    const birthday = formatDate(personDetails.birthday);
    const deathday = formatDate(personDetails.deathday);
    const age = personAge(personDetails.birthday, personDetails.deathday);
    elements.bornRow.hidden = !birthday;
    elements.born.textContent = birthday
        ? [
            birthday,
            deathday ? `${t("died")} ${deathday}` : "",
            age === null ? "" : `${age} ${t("years")}`
        ].filter(Boolean).join(" · ")
        : "";

    elements.place.textContent = personDetails.place_of_birth || "";
    elements.placeRow.hidden = !elements.place.textContent;

    const datedCredits = credits
        .map(credit => parseDate(creditDate(credit)))
        .filter(Boolean)
        .sort((left, right) => left - right);
    const sinceYear = datedCredits[0]?.getUTCFullYear();
    elements.creditsCount.textContent = sinceYear
        ? t("{count} titles · since {year}", { count: credits.length, year: sinceYear })
        : t("{count} titles", { count: credits.length });

    const biography = typeof personDetails.biography === "string"
        ? personDetails.biography.trim()
        : "";
    elements.biography.textContent = biography || t("No biography is available.");

    const popular = [...credits].sort((left, right) =>
        (Number(right.popularity) || 0) - (Number(left.popularity) || 0) ||
        creditTimestamp(right) - creditTimestamp(left)
    );
    const latest = credits
        .filter(credit => creditTimestamp(credit) > 0)
        .sort((left, right) => creditTimestamp(right) - creditTimestamp(left));

    renderCreditSection(elements.popular, elements.popularEmpty, popular);
    renderCreditSection(elements.latest, elements.latestEmpty, latest);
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

async function loadPerson() {
    if (!validRequest) {
        showError(t("This person link is invalid or incomplete."), false);
        return;
    }

    elements.error.hidden = true;
    elements.detail.hidden = true;
    elements.loading.hidden = false;
    elements.content.setAttribute("aria-busy", "true");

    try {
        const details = await tmdb(`/person/${personId}`, {
            language: TMDB_LANGUAGE,
            append_to_response: "combined_credits"
        });

        if (!details || Number(details.id) !== personId) {
            throw new Error(t("TMDB returned an invalid person response."));
        }

        renderProfile(details, collectCredits(details));
    } catch (error) {
        console.error("Could not load person details:", error);
        showError(error instanceof Error ? error.message : t("Unable to load person details."));
    }
}

elements.retry.addEventListener("click", loadPerson);

window.addEventListener(STORAGE_CHANGE_EVENT, event => {
    if (event.detail?.collection === "preferences" && event.detail.source === "storage") {
        const nextShowUnreleasedContent =
            event.detail.items?.showUnreleasedContent !== false;
        const changed = nextShowUnreleasedContent !== showUnreleasedContent;
        showUnreleasedContent = nextShowUnreleasedContent;
        applyStoredPreferences();

        if (changed) {
            loadPerson();
        }
    }
});

loadPerson();
