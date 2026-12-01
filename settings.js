// Settings & Profile preference persistence.
// Preferences live only in this browser; no account or backend sync exists.
// This module owns the Settings form, the accent theme picker and the
// prototype-only feedback messages used by the Profile placeholders.

const STORAGE_KEY = "bastet.preferences.v1";
const STORAGE_VERSION = 1;
const DEFAULT_THEME = "white";
const DEFAULT_CUSTOM_THEME = "#ff4d8d";
const THEME_VALUES = [
    "custom",
    "white",
    "crimson",
    "ocean",
    "violet",
    "emerald",
    "amber",
    "rose"
];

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

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const DARK_BACKGROUND = "#080909"; // Keep in sync with --bg in styles.css.
const MIN_ACCENT_CONTRAST = 4.5;

const settingsForm = document.querySelector("#sp-settings-form");
const settingsFeedback = document.querySelector("#sp-feedback");
const profileFeedback = document.querySelector("#sp-profile-feedback");
const customThemeInput = settingsForm?.elements.customTheme || null;

function normalizeThemeColor(value) {
    return typeof value === "string" && HEX_COLOR.test(value)
        ? value.toLowerCase()
        : null;
}

// Capture the markup defaults before any stored preference is applied.
// Reset restores this snapshot, so the HTML stays the single source of truth.
function readFormPreferences() {
    if (!settingsForm) {
        return null;
    }

    const preferences = {
        theme: settingsForm.elements.theme?.value || DEFAULT_THEME,
        customTheme: normalizeThemeColor(customThemeInput?.value) || DEFAULT_CUSTOM_THEME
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

    if (THEME_VALUES.includes(candidate.theme)) {
        preferences.theme = candidate.theme;
    }

    const customTheme = normalizeThemeColor(candidate.customTheme);

    if (customTheme) {
        preferences.customTheme = customTheme;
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

    const themeInput = settingsForm.querySelector(
        `input[name="theme"][value="${preferences.theme}"]`
    );

    if (themeInput) {
        themeInput.checked = true;
    }

    if (customThemeInput && preferences.customTheme) {
        customThemeInput.value = preferences.customTheme;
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

function hexToRgb(hex) {
    return {
        r: parseInt(hex.slice(1, 3), 16),
        g: parseInt(hex.slice(3, 5), 16),
        b: parseInt(hex.slice(5, 7), 16)
    };
}

function toLinearChannel(channel) {
    const value = channel / 255;

    return value <= 0.03928
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);

    return (
        0.2126 * toLinearChannel(r) +
        0.7152 * toLinearChannel(g) +
        0.0722 * toLinearChannel(b)
    );
}

function contrastRatio(first, second) {
    const lighter = Math.max(relativeLuminance(first), relativeLuminance(second));
    const darker = Math.min(relativeLuminance(first), relativeLuminance(second));

    return (lighter + 0.05) / (darker + 0.05);
}

function mixColors(hex, targetHex, weight) {
    const source = hexToRgb(hex);
    const target = hexToRgb(targetHex);

    const channels = ["r", "g", "b"].map(channel => {
        const value = Math.round(
            source[channel] + (target[channel] - source[channel]) * weight
        );

        return value.toString(16).padStart(2, "0");
    });

    return `#${channels.join("")}`;
}

// Very dark picks would vanish as a nav icon or progress fill on the dark
// canvas, so lift them toward white until they stay visible.
function ensureAccentVisibility(hex) {
    let visible = hex;

    for (let step = 0; step < 20 && contrastRatio(visible, DARK_BACKGROUND) < MIN_ACCENT_CONTRAST; step += 1) {
        visible = mixColors(visible, "#ffffff", 0.08);
    }

    return visible;
}

// Pick the readable ink for any custom accent, then nudge the hover shade
// away from the accent so the two states stay distinguishable.
function deriveAccentTokens(hex) {
    const darkInk = "#111111";
    const lightInk = "#ffffff";
    const darkRatio = contrastRatio(hex, darkInk);
    const lightRatio = contrastRatio(hex, lightInk);

    let ink = darkRatio >= lightRatio ? darkInk : lightInk;

    // Mid-tone colors can miss 4.5:1 against both off-black and white;
    // pure black or white is the guaranteed fallback.
    if (Math.max(darkRatio, lightRatio) < MIN_ACCENT_CONTRAST) {
        ink = contrastRatio(hex, "#000000") >= contrastRatio(hex, lightInk)
            ? "#000000"
            : lightInk;
    }

    const hover = ink === lightInk || relativeLuminance(hex) > 0.45
        ? mixColors(hex, "#000000", 0.16)
        : mixColors(hex, "#ffffff", 0.18);

    return { ink, hover };
}

function applyCustomTheme(color) {
    const normalized = normalizeThemeColor(color) || DEFAULT_CUSTOM_THEME;
    const accent = ensureAccentVisibility(normalized);
    const { ink, hover } = deriveAccentTokens(accent);
    const root = document.documentElement;

    root.style.setProperty("--custom-accent", accent);
    root.style.setProperty("--custom-accent-ink", ink);
    root.style.setProperty("--custom-accent-hover", hover);

    if (customThemeInput && customThemeInput.value !== accent) {
        customThemeInput.value = accent;
    }

    return accent;
}

function applyTheme(theme) {
    const nextTheme = THEME_VALUES.includes(theme) ? theme : DEFAULT_THEME;

    document.documentElement.dataset.theme = nextTheme;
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

    applyCustomTheme(preferences.customTheme);
    applyTheme(preferences.theme);
    announce(settingsFeedback, "Preferences saved on this device.");
}

function resetPreferences() {
    if (!defaultPreferences) {
        return;
    }

    applyPreferencesToForm(defaultPreferences);
    applyCustomTheme(defaultPreferences.customTheme);
    applyTheme(defaultPreferences.theme);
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

        if (event.target.matches('input[name="theme"]')) {
            applyTheme(event.target.value);
        }
    });

    settingsForm.addEventListener("input", event => {
        if (!event.target.matches('input[name="customTheme"]')) {
            return;
        }

        // Picking a custom color should immediately preview that accent.
        clearFeedback(settingsFeedback);
        applyCustomTheme(event.target.value);

        const customThemeOption = settingsForm.querySelector(
            'input[name="theme"][value="custom"]'
        );

        if (customThemeOption) {
            customThemeOption.checked = true;
        }

        applyTheme("custom");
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

// Restore saved preferences on load. With no saved value, the markup
// defaults stay in place; older appearance keys are ignored.
const storedPreferences = readStoredPreferences();
const initialPreferences = storedPreferences || defaultPreferences;

if (initialPreferences) {
    applyPreferencesToForm(initialPreferences);
    applyCustomTheme(initialPreferences.customTheme);
    applyTheme(initialPreferences.theme);
}
