// Settings & Profile preference persistence.
// Preferences live only in this browser; no account or backend sync exists.
// This module owns the Settings form, appearance application and the
// prototype-only feedback messages used by the Profile placeholders.

const STORAGE_KEY = "bastet.preferences.v1";
const STORAGE_VERSION = 1;

const SWITCH_FIELDS = [
    "autoplay",
    "previews",
    "rememberPosition",
    "reduceMotion",
    "recommendations",
    "viewingHistory",
    "productUpdates",
    "emailRecommendations"
];

const SELECT_FIELDS = [
    "language",
    "audio",
    "subtitles",
    "captionStyle"
];

const APPEARANCE_VALUES = ["light", "dark", "system"];

const settingsForm = document.querySelector("#sp-settings-form");
const settingsFeedback = document.querySelector("#sp-feedback");
const profileFeedback = document.querySelector("#sp-profile-feedback");
const systemAppearanceMedia = window.matchMedia("(prefers-color-scheme: light)");

let activeAppearance = null;

// Capture the markup defaults before any stored preference is applied.
// Reset restores this snapshot, so the HTML stays the single source of truth.
function readFormPreferences() {
    if (!settingsForm) {
        return null;
    }

    const preferences = {
        appearance: settingsForm.elements.appearance?.value || "dark"
    };

    SWITCH_FIELDS.forEach(name => {
        preferences[name] = Boolean(settingsForm.elements[name]?.checked);
    });

    SELECT_FIELDS.forEach(name => {
        preferences[name] = settingsForm.elements[name]?.value || "";
    });

    return preferences;
}

const defaultPreferences = readFormPreferences();

function isValidSelectValue(name, value) {
    const control = settingsForm?.elements[name];

    return Boolean(
        control &&
        [...control.options].some(option => option.value === value)
    );
}

// Keep only known keys and values the current markup can represent.
function sanitizePreferences(candidate) {
    if (!defaultPreferences || !candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
        return null;
    }

    const preferences = { ...defaultPreferences };

    if (APPEARANCE_VALUES.includes(candidate.appearance)) {
        preferences.appearance = candidate.appearance;
    }

    SWITCH_FIELDS.forEach(name => {
        if (typeof candidate[name] === "boolean") {
            preferences[name] = candidate[name];
        }
    });

    SELECT_FIELDS.forEach(name => {
        if (typeof candidate[name] === "string" && isValidSelectValue(name, candidate[name])) {
            preferences[name] = candidate[name];
        }
    });

    return preferences;
}

function readStoredPreferences() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);

        if (!raw) {
            return null;
        }

        const parsed = JSON.parse(raw);

        if (!parsed || parsed.version !== STORAGE_VERSION) {
            return null;
        }

        return sanitizePreferences(parsed.preferences);
    } catch (error) {
        console.warn("Bastet preferences could not be read:", error);
        return null;
    }
}

function storePreferences(preferences) {
    try {
        window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                version: STORAGE_VERSION,
                preferences
            })
        );

        return true;
    } catch (error) {
        console.error("Bastet preferences could not be saved:", error);
        return false;
    }
}

function applyPreferencesToForm(preferences) {
    if (!settingsForm || !preferences) {
        return;
    }

    const appearanceInput = settingsForm.querySelector(
        `input[name="appearance"][value="${preferences.appearance}"]`
    );

    if (appearanceInput) {
        appearanceInput.checked = true;
    }

    SWITCH_FIELDS.forEach(name => {
        const control = settingsForm.elements[name];

        if (control) {
            control.checked = Boolean(preferences[name]);
        }
    });

    SELECT_FIELDS.forEach(name => {
        const control = settingsForm.elements[name];

        if (control && isValidSelectValue(name, preferences[name])) {
            control.value = preferences[name];
        }
    });
}

function resolveAppearance(preference) {
    if (preference === "system") {
        return systemAppearanceMedia.matches ? "light" : "dark";
    }

    return preference === "light" ? "light" : "dark";
}

// The current palette is dark-only. Expose the preference and the
// resolved choice on <html> so future theme CSS can respond without
// this module having to know about theme tokens.
function applyAppearance(preference) {
    const resolved = resolveAppearance(preference);
    const root = document.documentElement;

    activeAppearance = preference;
    root.dataset.appearance = preference;
    root.dataset.resolvedAppearance = resolved;

    root.dispatchEvent(new CustomEvent("bastet:appearancechange", {
        detail: { preference, resolved }
    }));
}

function announce(feedbackElement, message) {
    if (!feedbackElement) {
        return;
    }

    feedbackElement.textContent = message;
    feedbackElement.hidden = false;
}

function clearFeedback(feedbackElement) {
    if (!feedbackElement) {
        return;
    }

    feedbackElement.textContent = "";
    feedbackElement.hidden = true;
}

function savePreferences() {
    const preferences = readFormPreferences();

    if (!preferences) {
        return;
    }

    if (!storePreferences(preferences)) {
        announce(
            settingsFeedback,
            "Preferences could not be saved in this browser. Check that local storage is available."
        );
        return;
    }

    applyAppearance(preferences.appearance);

    const appearanceNote = preferences.appearance === "dark"
        ? ""
        : " This build still uses the dark palette; the preference is stored for future themes.";

    announce(
        settingsFeedback,
        `Preferences saved on this device.${appearanceNote}`
    );
}

function resetPreferences() {
    if (!defaultPreferences) {
        return;
    }

    applyPreferencesToForm(defaultPreferences);
    applyAppearance(defaultPreferences.appearance);
    announce(
        settingsFeedback,
        "Defaults restored. Select Save changes to keep them."
    );
}

if (settingsForm) {
    settingsForm.addEventListener("submit", event => {
        event.preventDefault();
        savePreferences();
    });

    settingsForm.addEventListener("reset", event => {
        event.preventDefault();
        resetPreferences();
    });

    settingsForm.addEventListener("change", event => {
        // A stale "saved" message would misrepresent the edited form.
        clearFeedback(settingsFeedback);

        if (event.target.matches('input[name="appearance"]')) {
            applyAppearance(event.target.value);
        }
    });
}

// Profile placeholders honestly report that they are prototype-only.
document.querySelectorAll("[data-demo-message]").forEach(button => {
    button.addEventListener("click", () => {
        const feedback = button.closest("#profile")
            ? profileFeedback
            : settingsFeedback;

        announce(feedback, button.dataset.demoMessage);
    });
});

// Keep System in step with OS appearance changes while the page is open.
systemAppearanceMedia.addEventListener("change", () => {
    if (activeAppearance === "system") {
        applyAppearance("system");
    }
});

// Restore saved preferences on load. With no saved value, the markup
// defaults stay in place and the default appearance is applied.
const storedPreferences = readStoredPreferences();

if (storedPreferences) {
    applyPreferencesToForm(storedPreferences);
    applyAppearance(storedPreferences.appearance);
} else if (defaultPreferences) {
    applyAppearance(defaultPreferences.appearance);
}
