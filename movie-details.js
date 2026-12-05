import { TMDB_LANGUAGE, WATCH_REGION } from "./config.js";
import {
    addToWatchlist,
    getPreferences,
    getWatchlist,
    removeFromWatchlist,
    STORAGE_CHANGE_EVENT
} from "./storage.js";
import { getLanguage, t } from "./localization.js";
import {
    filterReleasedTitles,
    hasTitleBeenReleased,
    imageUrl,
    isTitleReleased,
    tmdb
} from "./tmdb.js";
import { applyStoredPreferences } from "./page-preferences.js";
import { initializeSidebarNavigation } from "./sidebar-navigation.js";
import { enableMouseDragScroll } from "./horizontal-drag.js";
import { enhanceFilterSelect } from "./filter-select.js";

const params = new URLSearchParams(window.location.search);
const mediaId = Number(params.get("id"));
const mediaType = params.get("type");
const validRequest = Number.isSafeInteger(mediaId) &&
    mediaId > 0 &&
    ["movie", "tv"].includes(mediaType);
const MAX_PAGE_SCROLL_BLUR_PX = 18;
const HERO_TRAILER_DELAY_MS = 3000;
const HERO_TRAILER_START_TIMEOUT_MS = 8000;
const HERO_TRAILER_READY_TIMEOUT_MS = 10000;
const YOUTUBE_IFRAME_API_TIMEOUT_MS = 15000;
const MOBILE_TRAILER_BREAKPOINT = "(max-width: 768px)";
const MOBILE_TRAILER_PLAY_GAP_PX = 4;
// Crops letterboxing commonly baked into cinematic trailers without distorting the frame.
const MOBILE_TRAILER_CINEMATIC_OVERSCAN = 1.34;
const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

const elements = {
    back: document.querySelector(".md-page-content > .md-back"),
    error: document.querySelector("#md-error"),
    errorMessage: document.querySelector("#md-error-message"),
    retry: document.querySelector("#md-retry"),
    detail: document.querySelector("#md-detail"),
    hero: document.querySelector(".md-hero"),
    backdrop: document.querySelector("#md-backdrop-blur"),
    backdropScrim: document.querySelector(".md-backdrop-scrim"),
    heroVisual: document.querySelector(".md-hero-visual"),
    heroTrailer: document.querySelector(".md-hero-trailer"),
    heroCopy: document.querySelector(".md-hero-copy"),
    heroTrailerPlayerTarget: document.querySelector("#md-hero-trailer-player"),
    playButton: document.querySelector(".md-play"),
    playButtonLabel: document.querySelector("#md-play-label"),
    heroTrailerSound: document.querySelector("#md-hero-sound"),
    heroTrailerSoundIcon: document.querySelector("#md-hero-sound .material-symbols-rounded"),
    title: document.querySelector("#md-title"),
    titleLogo: document.querySelector("#md-title-logo"),
    year: document.querySelector("#md-year"),
    runtimeWrap: document.querySelector("#md-runtime-wrap"),
    runtime: document.querySelector("#md-runtime"),
    certificationWrap: document.querySelector("#md-certification-wrap"),
    certification: document.querySelector("#md-certification"),
    ratingWrap: document.querySelector("#md-rating-wrap"),
    rating: document.querySelector("#md-rating"),
    genresWrap: document.querySelector("#md-genres-wrap"),
    genres: document.querySelector("#md-genres"),
    director: document.querySelector("#md-director"),
    overview: document.querySelector("#md-overview"),
    overviewToggle: document.querySelector("#md-overview-toggle"),
    watchlist: document.querySelector("#md-watchlist"),
    watchlistLabel: document.querySelector("#md-watchlist-label"),
    watchlistStatus: document.querySelector("#md-watchlist-status"),
    productionSection: document.querySelector("#md-production-section"),
    production: document.querySelector("#md-production"),
    cast: document.querySelector("#md-cast"),
    castEmpty: document.querySelector("#md-cast-empty"),
    videoFilterWrap: document.querySelector("#md-video-filter-wrap"),
    videoFilter: document.querySelector("#md-video-filter"),
    trailers: document.querySelector("#md-trailers"),
    trailersEmpty: document.querySelector("#md-trailers-empty"),
    factsKind: document.querySelector("#md-facts-kind"),
    facts: document.querySelector("#md-facts"),
    recommendations: document.querySelector("#md-recommendations"),
    recommendationsEmpty: document.querySelector("#md-recommendations-empty"),
    trailerDialog: document.querySelector("#md-trailer-dialog"),
    trailerTitle: document.querySelector("#md-trailer-title"),
    trailerFrame: document.querySelector("#md-trailer-frame"),
    trailerClose: document.querySelector("#md-trailer-close")
};

const syncVideoFilter = enhanceFilterSelect(elements.videoFilter);

let movie = null;
let videos = [];
let pageBlurFrame = 0;
let overviewResizeFrame = 0;
let showUnreleasedContent = getPreferences()?.showUnreleasedContent !== false;
let heroTrailerVideo = null;
let heroTrailerPlayer = null;
let heroTrailerApiPromise = null;
let heroTrailerDelayTimer = 0;
let heroTrailerPlaybackTimeout = 0;
let heroTrailerReadinessTimeout = 0;
let heroTrailerStartRequestId = 0;
let heroTrailerDelayElapsed = false;
let heroTrailerStartPending = false;
let heroTrailerAttempted = false;
let heroTrailerPlayerReady = false;
let heroTrailerFailed = false;
let heroTrailerIsPlaying = false;
let heroTrailerPlaybackRequested = false;
let heroTrailerUserPaused = false;
let heroTrailerMuted = true;
let heroTrailerAutoplaySuppressed = false;
let heroTrailerPageLeaving = false;

applyStoredPreferences();
initializeSidebarNavigation();
document
    .querySelectorAll(".md-production, .md-cast, .md-trailers, .md-recommendations")
    .forEach(row => enableMouseDragScroll(row));

function updatePageScrollBlur() {
    if (pageBlurFrame) {
        return;
    }

    pageBlurFrame = window.requestAnimationFrame(() => {
        pageBlurFrame = 0;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            elements.backdropScrim.style.setProperty("--md-page-scroll-blur", "0px");
            return;
        }

        const bounds = elements.hero?.getBoundingClientRect();
        if (!bounds?.height) {
            elements.backdropScrim.style.setProperty("--md-page-scroll-blur", "0px");
            return;
        }

        const progress = Math.min(Math.max(-bounds.top / bounds.height, 0), 1);
        const blur = progress * MAX_PAGE_SCROLL_BLUR_PX;
        elements.backdropScrim.style.setProperty("--md-page-scroll-blur", `${blur.toFixed(2)}px`);
    });
}

function updateOverviewToggle() {
    if (!elements.overview || !elements.overviewToggle) {
        return;
    }

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    elements.overview.classList.remove("is-expanded");
    elements.overviewToggle.setAttribute("aria-expanded", "false");
    elements.overviewToggle.textContent = t("Show more");

    if (!isMobile) {
        elements.overviewToggle.hidden = true;
        return;
    }

    elements.overviewToggle.hidden =
        elements.overview.scrollHeight <= elements.overview.clientHeight + 1;
}

function scheduleOverviewToggleUpdate() {
    if (overviewResizeFrame) {
        return;
    }

    overviewResizeFrame = window.requestAnimationFrame(() => {
        overviewResizeFrame = 0;
        updateOverviewToggle();
    });
}

function mediaTitle(item) {
    return item?.title || item?.name || t("Untitled");
}

function personDetailsUrl(personId) {
    const id = Number(personId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return "";
    }

    const url = new URL("person.html", window.location.href);
    url.searchParams.set("id", String(id));

    if (validRequest) {
        url.searchParams.set("fromId", String(mediaId));
        url.searchParams.set("fromType", mediaType);
    }

    return url.href;
}

function productionDetailsUrl(companyId) {
    const id = Number(companyId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return "";
    }

    const url = new URL("production.html", window.location.href);
    url.searchParams.set("id", String(id));
    url.searchParams.set("fromId", String(mediaId));
    url.searchParams.set("fromType", mediaType);
    return url.href;
}

function displayDate(value, options = {}) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return "";
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return "";
    }

    return new Intl.DateTimeFormat(getLanguage(), options).format(date);
}

function formatRuntime(minutes) {
    if (!Number.isFinite(minutes) || minutes <= 0) {
        return "";
    }

    const total = Math.round(minutes);
    const hours = Math.floor(total / 60);
    const remaining = total % 60;

    if (!hours) {
        return `${remaining} min`;
    }

    return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
}

function languageName(code) {
    if (!code) {
        return "";
    }

    try {
        return new Intl.DisplayNames([getLanguage()], { type: "language" }).of(code) || code.toUpperCase();
    } catch (error) {
        console.warn("Could not format the original language:", error);
        return code.toUpperCase();
    }
}

function certificationFor(details) {
    if (mediaType === "movie") {
        const releases = details.release_dates?.results || [];
        const region = releases.find(item => item.iso_3166_1 === WATCH_REGION) ||
            releases.find(item => item.iso_3166_1 === "US") ||
            releases.find(item => item.release_dates?.some(release => release.certification));
        const release = region?.release_dates?.find(item => item.certification);
        return release?.certification?.trim() || "";
    }

    const ratings = details.content_ratings?.results || [];
    return ratings.find(item => item.iso_3166_1 === WATCH_REGION)?.rating ||
        ratings.find(item => item.iso_3166_1 === "US")?.rating ||
        "";
}

function showError(message, canRetry = true) {
    elements.detail.hidden = true;
    elements.error.hidden = false;
    elements.errorMessage.textContent = message;
    elements.retry.hidden = !canRetry;
}

function setBackdrop(path) {
    if (!path) {
        elements.backdrop.hidden = true;
        return;
    }

    const url = imageUrl(path, window.matchMedia("(max-width: 640px)").matches ? "w1280" : "original");
    elements.backdrop.src = url;
    elements.backdrop.hidden = false;
    elements.backdrop.onerror = () => {
        elements.backdrop.hidden = true;
    };
}

function selectTitleLogo(logos) {
    const candidates = Array.isArray(logos)
        ? logos.filter(logo =>
            logo &&
            typeof logo.file_path === "string" &&
            logo.file_path.startsWith("/")
        )
        : [];

    const languageRank = language => {
        if (language === getLanguage()) {
            return 0;
        }
        if (language === "en") {
            return 1;
        }
        return language === null ? 2 : 3;
    };

    return candidates.sort((left, right) => {
        const rankDifference = languageRank(left.iso_639_1) - languageRank(right.iso_639_1);
        if (rankDifference) {
            return rankDifference;
        }

        const ratingDifference = (right.vote_average || 0) - (left.vote_average || 0);
        return ratingDifference || (right.vote_count || 0) - (left.vote_count || 0);
    })[0] || null;
}

function renderHeroTitle(details, title) {
    elements.title.setAttribute("aria-label", title);
    elements.titleLogo.hidden = true;
    elements.titleLogo.removeAttribute("src");
    elements.titleLogo.alt = "";

    const logo = selectTitleLogo(details.images?.logos);
    const logoUrl = logo && imageUrl(logo.file_path, "w500");

    if (!logoUrl) {
        return;
    }

    elements.titleLogo.onload = () => {
        elements.titleLogo.hidden = false;
    };
    elements.titleLogo.onerror = () => {
        elements.titleLogo.hidden = true;
    };
    elements.titleLogo.src = logoUrl;
}

function setWatchlistState() {
    const saved = getWatchlist().some(item =>
        item.id === movie.id && item.mediaType === mediaType
    );

    elements.watchlist.setAttribute("aria-pressed", String(saved));
    elements.watchlistLabel.textContent = saved ? t("In Watchlist") : t("Watchlist");
    elements.watchlist.setAttribute(
        "aria-label",
        t(saved ? "Remove {title} from watchlist" : "Add {title} to watchlist", {
            title: mediaTitle(movie)
        })
    );
}

function renderProduction(companies) {
    elements.production.replaceChildren();
    const availableCompanies = (companies || []).filter(company =>
        company?.name && (company.logo_path || company.name)
    );

    elements.productionSection.hidden = availableCompanies.length === 0;

    availableCompanies.forEach(company => {
        const item = document.createElement("li");
        item.className = "md-production-item";
        const companyUrl = productionDetailsUrl(company.id);
        const logoContent = document.createDocumentFragment();
        const fallback = document.createElement("span");
        fallback.className = "md-production-name";
        fallback.textContent = company.name;
        fallback.hidden = Boolean(company.logo_path);

        if (company.logo_path) {
            const logo = document.createElement("img");
            logo.src = imageUrl(company.logo_path, "w185");
            logo.alt = company.name;
            logo.loading = "lazy";
            logo.decoding = "async";
            logo.onerror = () => {
                logo.hidden = true;
                fallback.hidden = false;
            };
            logoContent.append(logo);
        }
        logoContent.append(fallback);

        if (companyUrl) {
            const link = document.createElement("a");
            link.className = "md-production-link";
            link.href = companyUrl;
            link.setAttribute(
                "aria-label",
                t("View production company {title}", { title: company.name })
            );
            link.append(logoContent);
            item.append(link);
        } else {
            item.append(logoContent);
        }

        elements.production.append(item);
    });
}

function renderCast(credits) {
    elements.cast.replaceChildren();
    const crew = credits?.crew || [];
    const director = crew.find(person => person.job === "Director");
    const people = director ? [{ ...director, character: t("Director") }] : [];
    const seen = new Set(director ? [director.id] : []);

    for (const person of credits?.cast || []) {
        if (people.length >= 16) {
            break;
        }
        if (!person?.id || seen.has(person.id)) {
            continue;
        }
        seen.add(person.id);
        people.push(person);
    }

    elements.castEmpty.hidden = people.length > 0;

    people.forEach(person => {
        const item = document.createElement("li");
        item.className = "md-person";
        const art = document.createElement("span");
        art.className = "md-person-art";

        if (person.profile_path) {
            const image = document.createElement("img");
            image.src = imageUrl(person.profile_path, "w185");
            image.alt = "";
            image.loading = "lazy";
            image.decoding = "async";
            image.onerror = () => {
                image.remove();
                const icon = document.createElement("span");
                icon.className = "material-symbols-rounded";
                icon.setAttribute("aria-hidden", "true");
                icon.textContent = "person";
                art.append(icon);
            };
            art.append(image);
        } else {
            const icon = document.createElement("span");
            icon.className = "material-symbols-rounded";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = "person";
            art.append(icon);
        }

        const name = document.createElement("span");
        name.className = "md-person-name";
        name.textContent = person.name || t("Unknown");
        const role = document.createElement("span");
        role.className = "md-person-role";
        role.textContent = person.character || person.job || person.department || "";
        const personUrl = personDetailsUrl(person.id);

        if (personUrl) {
            const link = document.createElement("a");
            link.className = "md-person-link";
            link.href = personUrl;
            link.setAttribute(
                "aria-label",
                t("View details for {title}", { title: person.name || t("Unknown") })
            );
            link.append(art, name, role);
            item.append(link);
        } else {
            item.append(art, name, role);
        }

        elements.cast.append(item);
    });
}

function availableVideos() {
    return (movie?.videos?.results || []).filter(video =>
        video.site === "YouTube" &&
        typeof video.key === "string" &&
        /^[A-Za-z0-9_-]{11}$/.test(video.key)
    );
}

function cancelHeroTrailerDelay() {
    window.clearTimeout(heroTrailerDelayTimer);
    heroTrailerDelayTimer = 0;
}

function scheduleHeroTrailerAutoplay() {
    if (
        heroTrailerDelayTimer ||
        heroTrailerDelayElapsed ||
        !validRequest ||
        document.hidden ||
        reducedMotionPreference.matches ||
        heroTrailerAutoplaySuppressed ||
        heroTrailerPageLeaving
    ) {
        return;
    }

    heroTrailerDelayTimer = window.setTimeout(() => {
        heroTrailerDelayTimer = 0;
        heroTrailerDelayElapsed = true;
        startHeroTrailerIfReady();
    }, HERO_TRAILER_DELAY_MS);
}

function loadYouTubeIframeApi() {
    if (window.YT?.Player) {
        return Promise.resolve(window.YT);
    }

    if (heroTrailerApiPromise) {
        return heroTrailerApiPromise;
    }

    heroTrailerApiPromise = new Promise((resolve, reject) => {
        let settled = false;
        let timeoutId = 0;

        const settle = error => {
            if (settled) {
                return;
            }

            settled = true;
            window.clearTimeout(timeoutId);

            if (error) {
                reject(error);
                return;
            }

            resolve(window.YT);
        };

        window.onYouTubeIframeAPIReady = () => {
            if (window.YT?.Player) {
                settle();
            } else {
                settle(new Error("YouTube player API did not initialize."));
            }
        };

        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        script.onerror = () => settle(new Error("YouTube player API failed to load."));
        timeoutId = window.setTimeout(
            () => settle(new Error("YouTube player API timed out.")),
            YOUTUBE_IFRAME_API_TIMEOUT_MS
        );
        document.head.append(script);
    });

    return heroTrailerApiPromise;
}

function isHeroTrailerPlaybackAllowed() {
    return !document.hidden &&
        !reducedMotionPreference.matches &&
        !heroTrailerAutoplaySuppressed &&
        !heroTrailerUserPaused &&
        !heroTrailerPageLeaving &&
        !heroTrailerFailed;
}

function resizeHeroTrailerFrame() {
    if (!heroTrailerPlayer) {
        return;
    }

    const frame = heroTrailerPlayer.getIframe();
    const isMobile = window.matchMedia(MOBILE_TRAILER_BREAKPOINT).matches;

    if (isMobile) {
        const heroBounds = elements.hero.getBoundingClientRect();
        const playBounds = elements.playButton.getBoundingClientRect();
        const trailerHeight = Math.max(
            0,
            playBounds.top - heroBounds.top - MOBILE_TRAILER_PLAY_GAP_PX
        );
        elements.heroTrailer.style.setProperty(
            "--md-mobile-trailer-height",
            `${trailerHeight}px`
        );
    } else {
        elements.heroTrailer.style.removeProperty("--md-mobile-trailer-height");
    }
    const bounds = elements.heroTrailer.getBoundingClientRect();

    if (!frame || !bounds.width || !bounds.height) {
        return;
    }

    const coverWidth = Math.max(bounds.width, bounds.height * (16 / 9));
    const width = coverWidth * (
        isMobile ? MOBILE_TRAILER_CINEMATIC_OVERSCAN : 1
    );
    const height = width * (9 / 16);
    frame.style.width = `${Math.ceil(width)}px`;
    frame.style.height = `${Math.ceil(height)}px`;
}

function setHeroTrailerVisualState(isPlaying) {
    heroTrailerIsPlaying = isPlaying;
    elements.heroTrailerSound.hidden = !isPlaying;
    elements.heroVisual.classList.toggle("is-trailer-playing", isPlaying);
    elements.hero.classList.toggle("is-trailer-playing", isPlaying);
}

function clearHeroTrailerReadinessTimeout() {
    window.clearTimeout(heroTrailerReadinessTimeout);
    heroTrailerReadinessTimeout = 0;
}

function destroyHeroTrailerPlayer() {
    const player = heroTrailerPlayer;
    heroTrailerPlayer = null;
    heroTrailerPlayerReady = false;

    if (!player) {
        return;
    }

    try {
        player.destroy();
    } catch (error) {
        console.error("Could not destroy the hero trailer player:", error);
    }
}

function updateHeroTrailerSoundButton() {
    const label = t(heroTrailerMuted ? "Unmute trailer" : "Mute trailer");
    elements.heroTrailerSound.setAttribute("aria-label", label);
    elements.heroTrailerSound.title = label;
    elements.heroTrailerSoundIcon.textContent = heroTrailerMuted
        ? "volume_off"
        : "volume_up";
}

function toggleHeroTrailerSound() {
    if (!heroTrailerPlayerReady || !heroTrailerIsPlaying) {
        return;
    }

    try {
        if (heroTrailerMuted) {
            heroTrailerPlayer.unMute();
        } else {
            heroTrailerPlayer.mute();
        }
        heroTrailerMuted = !heroTrailerMuted;
        updateHeroTrailerSoundButton();
    } catch (error) {
        console.error("Could not change trailer audio:", error);
    }
}

function toggleHeroTrailerPlayback() {
    if (
        !window.matchMedia(MOBILE_TRAILER_BREAKPOINT).matches ||
        !heroTrailerVideo
    ) {
        return;
    }

    const playbackStarting = heroTrailerStartPending && !heroTrailerUserPaused;
    if (heroTrailerIsPlaying || heroTrailerPlaybackRequested || playbackStarting) {
        heroTrailerUserPaused = true;
        pauseHeroTrailer();
        return;
    }

    heroTrailerUserPaused = false;
    heroTrailerAutoplaySuppressed = false;

    if (heroTrailerPlayerReady && heroTrailerPlayer) {
        heroTrailerFailed = false;
        playHeroTrailer();
        return;
    }

    if (heroTrailerAttempted || heroTrailerFailed) {
        return;
    }

    cancelHeroTrailerDelay();
    heroTrailerDelayElapsed = true;
    startHeroTrailerIfReady();
}

function handleHeroTrailerClick(event) {
    if (!window.matchMedia(MOBILE_TRAILER_BREAKPOINT).matches) {
        return;
    }

    const target = event.target;
    if (
        !(target instanceof Element) ||
        target.closest("button, a, input, select, textarea, [role='button']")
    ) {
        return;
    }

    toggleHeroTrailerPlayback();
}

function pauseHeroTrailer() {
    window.clearTimeout(heroTrailerPlaybackTimeout);
    heroTrailerPlaybackTimeout = 0;
    heroTrailerPlaybackRequested = false;

    if (heroTrailerPlayerReady && heroTrailerPlayer) {
        try {
            heroTrailerPlayer.pauseVideo();
        } catch (error) {
            console.error("Could not pause the hero trailer:", error);
        }
    }

    setHeroTrailerVisualState(false);
}

function failHeroTrailer(error) {
    if (heroTrailerFailed) {
        return;
    }

    heroTrailerFailed = true;
    clearHeroTrailerReadinessTimeout();
    pauseHeroTrailer();
    destroyHeroTrailerPlayer();

    console.warn("Could not autoplay the hero trailer:", error);
}

function playHeroTrailer() {
    if (
        !heroTrailerPlayer ||
        !heroTrailerPlayerReady ||
        !isHeroTrailerPlaybackAllowed() ||
        heroTrailerIsPlaying ||
        heroTrailerPlaybackRequested
    ) {
        return;
    }

    heroTrailerPlaybackRequested = true;
    resizeHeroTrailerFrame();
    heroTrailerPlaybackTimeout = window.setTimeout(
        () => failHeroTrailer(new Error("YouTube autoplay was blocked.")),
        HERO_TRAILER_START_TIMEOUT_MS
    );

    try {
        heroTrailerPlayer.mute();
        heroTrailerMuted = true;
        updateHeroTrailerSoundButton();
        heroTrailerPlayer.playVideo();
    } catch (error) {
        failHeroTrailer(error);
    }
}

async function startHeroTrailerIfReady() {
    if (
        !heroTrailerDelayElapsed ||
        !heroTrailerVideo ||
        heroTrailerAttempted ||
        heroTrailerPlayer ||
        heroTrailerStartPending ||
        !isHeroTrailerPlaybackAllowed()
    ) {
        return;
    }

    const trailer = heroTrailerVideo;
    heroTrailerStartPending = true;
    const requestId = ++heroTrailerStartRequestId;

    try {
        const youtube = await loadYouTubeIframeApi();

        if (
            requestId !== heroTrailerStartRequestId ||
            heroTrailerVideo !== trailer ||
            !isHeroTrailerPlaybackAllowed()
        ) {
            return;
        }

        const embedUrl = new URL(
            `https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.key)}`
        );
        embedUrl.searchParams.set("enablejsapi", "1");
        embedUrl.searchParams.set("origin", window.location.origin);
        embedUrl.searchParams.set("controls", "0");
        embedUrl.searchParams.set("disablekb", "1");
        embedUrl.searchParams.set("fs", "0");
        embedUrl.searchParams.set("playsinline", "1");
        embedUrl.searchParams.set("rel", "0");
        embedUrl.searchParams.set("cc_load_policy", "0");
        embedUrl.searchParams.set("iv_load_policy", "3");

        const frame = document.createElement("iframe");
        frame.src = embedUrl.toString();
        frame.title = "Background trailer";
        frame.allow = "autoplay; encrypted-media";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.tabIndex = -1;
        frame.setAttribute("aria-hidden", "true");
        elements.heroTrailerPlayerTarget.replaceWith(frame);
        heroTrailerAttempted = true;

        heroTrailerPlayer = new youtube.Player(frame, {
            events: {
                onReady: event => {
                    if (
                        requestId !== heroTrailerStartRequestId ||
                        heroTrailerFailed ||
                        !heroTrailerPlayer
                    ) {
                        return;
                    }

                    clearHeroTrailerReadinessTimeout();
                    const playerFrame = event.target.getIframe();
                    playerFrame.title = "Background trailer";
                    playerFrame.tabIndex = -1;
                    playerFrame.setAttribute("aria-hidden", "true");
                    playerFrame.setAttribute("allow", "autoplay; encrypted-media");
                    heroTrailerPlayerReady = true;
                    resizeHeroTrailerFrame();
                    if (typeof event.target.unloadModule === "function") {
                        event.target.unloadModule("captions");
                    }
                    if (!heroTrailerPageLeaving) {
                        playHeroTrailer();
                    }
                },
                onStateChange: event => {
                    if (
                        requestId !== heroTrailerStartRequestId ||
                        heroTrailerFailed
                    ) {
                        return;
                    }

                    if (event.data === youtube.PlayerState.PLAYING) {
                        if (!isHeroTrailerPlaybackAllowed()) {
                            event.target.pauseVideo();
                            return;
                        }

                        window.clearTimeout(heroTrailerPlaybackTimeout);
                        heroTrailerPlaybackTimeout = 0;
                        heroTrailerPlaybackRequested = true;
                        updateHeroTrailerSoundButton();
                        setHeroTrailerVisualState(true);
                    } else if (event.data === youtube.PlayerState.BUFFERING) {
                        setHeroTrailerVisualState(false);
                    } else if (event.data === youtube.PlayerState.PAUSED) {
                        setHeroTrailerVisualState(false);
                        if (!heroTrailerPlaybackTimeout) {
                            heroTrailerPlaybackRequested = false;
                        }
                    } else if (event.data === youtube.PlayerState.ENDED) {
                        window.clearTimeout(heroTrailerPlaybackTimeout);
                        heroTrailerPlaybackTimeout = 0;
                        heroTrailerPlaybackRequested = false;
                        setHeroTrailerVisualState(false);
                    }
                },
                onAutoplayBlocked: () => {
                    failHeroTrailer(new Error("YouTube autoplay was blocked."));
                },
                onError: event => {
                    failHeroTrailer(new Error(`YouTube player error: ${event.data}`));
                }
            }
        });
        heroTrailerReadinessTimeout = window.setTimeout(
            () => failHeroTrailer(new Error("YouTube player did not become ready.")),
            HERO_TRAILER_READY_TIMEOUT_MS
        );
    } catch (error) {
        heroTrailerAttempted = true;
        failHeroTrailer(error);
    } finally {
        heroTrailerStartPending = false;
        if (!heroTrailerAttempted && heroTrailerVideo) {
            startHeroTrailerIfReady();
        }
    }
}

function renderVideos() {
    const selectedType = elements.videoFilter.value;
    const filtered = selectedType === "all"
        ? videos
        : videos.filter(video => video.type === selectedType);
    elements.trailers.replaceChildren();
    elements.trailersEmpty.hidden = filtered.length > 0;

    filtered.slice(0, 12).forEach(video => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "md-trailer-card";
        button.setAttribute("aria-label", t("Play trailer: {title}", {
            title: video.name || t("Untitled video")
        }));

        const thumbnail = document.createElement("span");
        thumbnail.className = "md-trailer-image";
        const image = document.createElement("img");
        image.src = `https://img.youtube.com/vi/${encodeURIComponent(video.key)}/hqdefault.jpg`;
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.onerror = () => {
            button.hidden = true;
        };
        const play = document.createElement("span");
        play.className = "md-trailer-play";
        play.setAttribute("aria-hidden", "true");
        const icon = document.createElement("span");
        icon.className = "material-symbols-rounded";
        icon.textContent = "play_arrow";
        play.append(icon);
        thumbnail.append(image, play);

        const title = document.createElement("span");
        title.className = "md-trailer-title";
        title.textContent = video.name || video.type || t("Video");
        const date = document.createElement("span");
        date.className = "md-trailer-date";
        date.textContent = displayDate(video.published_at, { year: "numeric" });
        button.append(thumbnail, title);
        if (date.textContent) {
            button.append(date);
        }
        button.addEventListener("click", () => openTrailer(video));
        elements.trailers.append(button);
    });
}

function openTrailer(video) {
    cancelHeroTrailerDelay();
    heroTrailerAutoplaySuppressed = true;
    pauseHeroTrailer();
    elements.trailerTitle.textContent = video.name || t("Trailer");
    elements.trailerFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.key)}?autoplay=1&rel=0`;
    elements.trailerDialog.showModal();
}

function renderFacts(details, certification) {
    const releaseDate = details.release_date || details.first_air_date || "";
    const country = details.production_countries?.[0]?.name ||
        details.origin_country?.[0] ||
        "";
    const runtime = mediaType === "movie"
        ? formatRuntime(details.runtime)
        : formatRuntime(details.episode_run_time?.[0]);
    const facts = [
        [t("Status"), details.status],
        [t("Release date"), displayDate(releaseDate, { year: "numeric", month: "long", day: "numeric" })],
        [t("Runtime"), runtime],
        [t("Certification"), certification],
        [t("Origin country"), country],
        [t("Original language"), languageName(details.original_language)]
    ].filter(([, value]) => value);

    elements.facts.replaceChildren();
    facts.forEach(([label, value]) => {
        const row = document.createElement("div");
        row.className = "md-fact";
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = value;
        row.append(term, description);
        elements.facts.append(row);
    });
}

function createRecommendationCard(item) {
    const article = document.createElement("article");
    article.className = "media-card media-card--poster md-recommendation";
    const title = mediaTitle(item);
    const url = new URL("movie.html", window.location.href);
    url.searchParams.set("id", String(item.id));
    url.searchParams.set("type", mediaType);

    const art = document.createElement("div");
    art.className = "media-art";
    const link = document.createElement("a");
    link.className = "media-art-link md-poster-link";
    link.href = url.href;
    link.setAttribute("aria-label", t("View details for {title}", { title }));
    const posterPath = item.poster_path;

    if (posterPath) {
        const image = document.createElement("img");
        image.className = "media-image";
        image.src = imageUrl(posterPath, "w342");
        image.alt = t("{title} poster", { title });
        image.loading = "lazy";
        image.decoding = "async";
        link.append(image);
        art.append(link);
    }

    const details = document.createElement("div");
    details.className = "media-card-details";
    const heading = document.createElement("h3");
    const titleLink = document.createElement("a");
    titleLink.href = url.href;
    titleLink.textContent = title;
    heading.append(titleLink);
    const year = document.createElement("p");
    year.textContent = (item.release_date || item.first_air_date || "").slice(0, 4) || "—";
    details.append(heading, year);
    article.append(art, details);
    return article;
}

function renderRecommendations(items) {
    const seen = new Set([`${mediaType}:${mediaId}`]);
    const recommendations = filterReleasedTitles(items || []).filter(item => {
        if (!item?.id || !item.poster_path) {
            return false;
        }
        const key = `${mediaType}:${item.id}`;
        if (seen.has(key)) {
            return false;
        }
        seen.add(key);
        return true;
    });

    elements.recommendations.replaceChildren();
    recommendations.slice(0, 18).forEach(item => {
        elements.recommendations.append(createRecommendationCard(item));
    });
    elements.recommendationsEmpty.hidden = recommendations.length > 0;
}

function renderDetails(details) {
    movie = details;
    const title = mediaTitle(details);
    const releaseDate = details.release_date || details.first_air_date || "";
    elements.playButtonLabel.textContent = t(
        hasTitleBeenReleased(details) ? "Unavailable" : "Coming Soon"
    );
    const certification = certificationFor(details);
    const runtime = mediaType === "movie"
        ? formatRuntime(details.runtime)
        : formatRuntime(details.episode_run_time?.[0]);

    document.title = `${title} — Bastet`;
    renderHeroTitle(details, title);
    elements.year.textContent = releaseDate.slice(0, 4);
    elements.runtime.textContent = runtime;
    elements.runtimeWrap.hidden = !runtime;
    elements.certification.textContent = certification;
    elements.certificationWrap.hidden = !certification;

    const rating = Number(details.vote_average);
    elements.ratingWrap.hidden = !Number.isFinite(rating) || rating <= 0;
    elements.rating.textContent = Number.isFinite(rating) ? rating.toFixed(1) : "";

    elements.genres.textContent = (details.genres || [])
        .map(genre => genre.name)
        .filter(Boolean)
        .join(" · ");
    elements.genresWrap.hidden = !elements.genres.textContent;
    const director = details.credits?.crew?.find(person => person.job === "Director");
    elements.director.textContent = director?.name
        ? `${t("Director")}: ${director.name}`
        : "";
    elements.director.hidden = !director?.name;
    elements.overview.textContent = details.overview || t("No synopsis is available.");
    setBackdrop(details.backdrop_path || details.poster_path);
    renderProduction(details.production_companies);
    renderCast(details.credits);
    renderFacts(details, certification);
    renderRecommendations(details.recommendations?.results);
    elements.factsKind.textContent = mediaType === "tv" ? t("TV Show") : t("Movie");

    videos = availableVideos();
    heroTrailerVideo = videos.find(video =>
        video.type === "Trailer" && video.official
    ) || videos.find(video => video.type === "Trailer") || null;
    const videoTypes = [...new Set(videos.map(video => video.type).filter(Boolean))].sort();
    elements.videoFilter.replaceChildren();
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = t("All videos");
    elements.videoFilter.append(allOption);

    if (videoTypes.length > 1) {
        videoTypes.forEach(type => {
            const option = document.createElement("option");
            option.value = type;
            option.textContent = type;
            elements.videoFilter.append(option);
        });
        elements.videoFilterWrap.hidden = false;
    } else {
        elements.videoFilterWrap.hidden = true;
        elements.videoFilter.value = "all";
    }
    syncVideoFilter();
    renderVideos();
    setWatchlistState();
    elements.error.hidden = true;
    elements.detail.hidden = false;
    updateOverviewToggle();
    updatePageScrollBlur();
    startHeroTrailerIfReady();
}

async function loadDetails() {
    if (!validRequest) {
        showError(t("This title link is invalid or incomplete."), false);
        return;
    }

    pauseHeroTrailer();
    heroTrailerVideo = null;
    elements.error.hidden = true;
    elements.detail.hidden = true;

    try {
        const details = await tmdb(`/${mediaType}/${mediaId}`, {
            language: TMDB_LANGUAGE,
            append_to_response: "images,credits,videos,recommendations,release_dates,content_ratings",
            include_image_language: [...new Set([getLanguage(), "en", "null"])].join(",")
        });
        if (!details || Number(details.id) !== mediaId) {
            throw new Error(t("TMDB returned an invalid title response."));
        }
        if (!isTitleReleased(details)) {
            showError(t("This unreleased title is hidden by your account preferences."), false);
            return;
        }
        renderDetails(details);
    } catch (error) {
        console.error("Could not load title details:", error);
        showError(error instanceof Error ? error.message : t("Unable to load title details."));
    }
}

elements.back.addEventListener("click", event => {
    if (window.history.length <= 1) {
        return;
    }

    event.preventDefault();
    window.history.back();
});

elements.retry.addEventListener("click", loadDetails);
elements.videoFilter.addEventListener("change", renderVideos);
elements.heroTrailerSound.addEventListener("click", toggleHeroTrailerSound);
elements.hero.addEventListener("click", handleHeroTrailerClick);
elements.overviewToggle.addEventListener("click", () => {
    const expanded = elements.overview.classList.toggle("is-expanded");
    elements.overviewToggle.setAttribute("aria-expanded", String(expanded));
    elements.overviewToggle.textContent = t(expanded ? "Show less" : "Show more");
});
const heroTrailerLayoutObserver = new ResizeObserver(resizeHeroTrailerFrame);
heroTrailerLayoutObserver.observe(elements.heroCopy);
heroTrailerLayoutObserver.observe(elements.playButton);
window.addEventListener("resize", scheduleOverviewToggleUpdate, { passive: true });
window.addEventListener("resize", resizeHeroTrailerFrame);
window.addEventListener("scroll", updatePageScrollBlur, { passive: true });
window.addEventListener("resize", updatePageScrollBlur);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        cancelHeroTrailerDelay();
        pauseHeroTrailer();
        return;
    }

    scheduleHeroTrailerAutoplay();
    startHeroTrailerIfReady();
    playHeroTrailer();
});
reducedMotionPreference.addEventListener("change", event => {
    if (event.matches) {
        cancelHeroTrailerDelay();
        pauseHeroTrailer();
        return;
    }

    scheduleHeroTrailerAutoplay();
    startHeroTrailerIfReady();
    playHeroTrailer();
});
window.addEventListener("pagehide", event => {
    heroTrailerPageLeaving = true;
    cancelHeroTrailerDelay();
    pauseHeroTrailer();
    if (!event.persisted) {
        heroTrailerStartRequestId += 1;
        heroTrailerStartPending = false;
        clearHeroTrailerReadinessTimeout();
        destroyHeroTrailerPlayer();
    }
});
window.addEventListener("pageshow", () => {
    heroTrailerPageLeaving = false;
    scheduleHeroTrailerAutoplay();
    startHeroTrailerIfReady();
    playHeroTrailer();
});
elements.watchlist.addEventListener("click", () => {
    if (!movie) {
        return;
    }

    const saved = getWatchlist().some(item =>
        item.id === movie.id && item.mediaType === mediaType
    );
    const candidate = {
        id: movie.id,
        mediaType,
        title: mediaTitle(movie),
        posterPath: movie.poster_path,
        backdropPath: movie.backdrop_path,
        releaseDate: movie.release_date || movie.first_air_date,
        voteAverage: movie.vote_average,
        overview: movie.overview
    };
    const result = saved
        ? removeFromWatchlist(candidate)
        : addToWatchlist(candidate);

    if (!result.ok) {
        elements.watchlistStatus.textContent = t("This title could not be updated in your watchlist.");
        return;
    }

    setWatchlistState();
    elements.watchlistStatus.textContent = result.persisted
        ? t(saved ? "{title} removed from your watchlist." : "{title} added to your watchlist.", {
            title: mediaTitle(movie)
        })
        : t("{title} is updated for this tab only; browser storage is unavailable.", {
            title: mediaTitle(movie)
        });
});

window.addEventListener(STORAGE_CHANGE_EVENT, event => {
    if (event.detail?.collection === "watchlist" && movie) {
        setWatchlistState();
    }

    if (event.detail?.collection === "preferences" && event.detail.source === "storage") {
        const nextShowUnreleasedContent =
            event.detail.items?.showUnreleasedContent !== false;
        const changed = nextShowUnreleasedContent !== showUnreleasedContent;
        showUnreleasedContent = nextShowUnreleasedContent;
        applyStoredPreferences();

        if (changed) {
            loadDetails();
            return;
        }
        if (movie) {
            document.title = `${mediaTitle(movie)} — Bastet`;
        }
    }
});

elements.trailerClose.addEventListener("click", () => elements.trailerDialog.close());
elements.trailerDialog.addEventListener("close", () => {
    elements.trailerFrame.removeAttribute("src");
});
elements.trailerDialog.addEventListener("click", event => {
    if (event.target === elements.trailerDialog) {
        elements.trailerDialog.close();
    }
});

scheduleHeroTrailerAutoplay();
loadDetails();
