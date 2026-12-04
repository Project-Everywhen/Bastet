let sidebar = null;
let compactRaf = 0;
let lastScrollY = window.scrollY;
let navTravel = 0;
let navLastDir = 0;
let initialized = false;

// Directional travel thresholds keep scroll jitter from toggling the pill.
function updateSidebarCompact() {
    compactRaf = 0;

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

function scheduleSidebarUpdate() {
    if (!compactRaf) {
        compactRaf = window.requestAnimationFrame(updateSidebarCompact);
    }
}

export function initializeSidebarNavigation() {
    if (initialized) {
        return;
    }

    sidebar = document.querySelector(".sidebar");

    if (!sidebar) {
        return;
    }

    initialized = true;
    lastScrollY = window.scrollY;
    window.addEventListener("scroll", scheduleSidebarUpdate, { passive: true });
}

export function resetSidebarNavigation() {
    if (!sidebar) {
        return;
    }

    sidebar.classList.remove("is-compact");
    lastScrollY = window.scrollY;
    navTravel = 0;
    navLastDir = 0;
}
