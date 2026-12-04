import { setLanguage, t } from "./i18n.js";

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
const DEFAULT_RECENT_THEMES = [
    "#ef4444",
    "#f97316",
    "#fbbf24",
    "#10b981",
    "#22d3ee",
    "#3b82f6",
    "#9466ff",
    "#ec4899",
    "#ffffff"
];
const MAX_RECENT_THEMES = DEFAULT_RECENT_THEMES.length;

const settingsForm = document.querySelector("#sp-settings-form");
const settingsFeedback = document.querySelector("#sp-feedback");
const profileFeedback = document.querySelector("#sp-profile-feedback");
const customThemeInput = settingsForm?.elements.customTheme || null;
const customThemeChoice = settingsForm?.querySelector('.sp-theme-choice[data-swatch="custom"]') || null;
const themeDialog = document.querySelector("#sp-theme-dialog");
const themeDialogSave = document.querySelector("#sp-theme-save");
const themePreviewBar = document.querySelector("#sp-theme-preview-bar");
const themePreviewButton = document.querySelector("#sp-theme-preview-button");
const themePreviewNote = document.querySelector("#sp-theme-preview-note");
const recentThemeList = document.querySelector("#sp-theme-swatches");
const hueSlider = document.querySelector("#sp-theme-hue");
const saturationSlider = document.querySelector("#sp-theme-saturation");
const brightnessSlider = document.querySelector("#sp-theme-brightness");
const hueValue = document.querySelector("#sp-theme-hue-value");
const saturationValue = document.querySelector("#sp-theme-saturation-value");
const brightnessValue = document.querySelector("#sp-theme-brightness-value");
const hexInput = document.querySelector("#sp-theme-hex-input");
const hexError = document.querySelector("#sp-theme-hex-error");

let recentThemeColors = [...DEFAULT_RECENT_THEMES];
let draftColor = DEFAULT_CUSTOM_THEME;
let previousTheme = DEFAULT_THEME;
let savedThemePreferences = {
    theme: DEFAULT_THEME,
    customTheme: DEFAULT_CUSTOM_THEME
};
let wasOnSettingsRoute = window.location.hash === "#settings";
let themeDialogOpened = false;
let bodyOverflowBeforeDialog = "";
let bodyPaddingBeforeDialog = "";

function normalizeThemeColor(value) {
    return typeof value === "string" && HEX_COLOR.test(value)
        ? value.toLowerCase()
        : null;
}

// The hex field accepts shorthand as a convenience, but stored colors and
// the custom theme tokens always use six digits.
function parseHexColor(value) {
    if (typeof value !== "string") {
        return null;
    }

    const raw = value.trim().replace(/^#/, "");

    if (/^[0-9a-f]{3}$/i.test(raw)) {
        return `#${raw.split("").map(character => character + character).join("").toLowerCase()}`;
    }

    return /^[0-9a-f]{6}$/i.test(raw) ? `#${raw.toLowerCase()}` : null;
}

// Capture the markup defaults before any stored preference is applied.
// Reset restores this snapshot, so the HTML stays the single source of truth.
function readFormPreferences() {
    if (!settingsForm) {
        return null;
    }

    const preferences = {
        theme: settingsForm.elements.theme?.value || DEFAULT_THEME,
        customTheme: normalizeThemeColor(customThemeInput?.value) || DEFAULT_CUSTOM_THEME,
        recentCustomThemes: [...recentThemeColors]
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

    if (Array.isArray(candidate.recentCustomThemes)) {
        const recentCustomThemes = candidate.recentCustomThemes
            .map(normalizeThemeColor)
            .filter(Boolean)
            .filter((color, index, colors) => colors.indexOf(color) === index)
            .slice(0, MAX_RECENT_THEMES);

        if (recentCustomThemes.length) {
            preferences.recentCustomThemes = recentCustomThemes;
        }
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

    recentThemeColors = Array.isArray(preferences.recentCustomThemes)
        ? [...preferences.recentCustomThemes]
        : [...DEFAULT_RECENT_THEMES];
    draftColor = normalizeThemeColor(preferences.customTheme) || DEFAULT_CUSTOM_THEME;
    previousTheme = THEME_VALUES.includes(preferences.theme) ? preferences.theme : DEFAULT_THEME;
    renderRecentThemeColors();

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

function hexToHsb(hex) {
    const { r, g, b } = hexToRgb(hex);
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const delta = max - min;

    let hue = 0;

    if (delta !== 0) {
        if (max === red) {
            hue = ((green - blue) / delta) % 6;
        } else if (max === green) {
            hue = (blue - red) / delta + 2;
        } else {
            hue = (red - green) / delta + 4;
        }

        hue *= 60;

        if (hue < 0) {
            hue += 360;
        }
    }

    return {
        h: Math.round(hue) % 360,
        s: Math.round(max === 0 ? 0 : (delta / max) * 100),
        b: Math.round(max * 100)
    };
}

function hsbToHex(hue, saturation, brightness) {
    const normalizedHue = ((hue % 360) + 360) % 360;
    const normalizedSaturation = Math.min(100, Math.max(0, saturation)) / 100;
    const normalizedBrightness = Math.min(100, Math.max(0, brightness)) / 100;
    const chroma = normalizedBrightness * normalizedSaturation;
    const intermediate = chroma * (1 - Math.abs(((normalizedHue / 60) % 2) - 1));
    const match = normalizedBrightness - chroma;

    let channels;

    if (normalizedHue < 60) {
        channels = [chroma, intermediate, 0];
    } else if (normalizedHue < 120) {
        channels = [intermediate, chroma, 0];
    } else if (normalizedHue < 180) {
        channels = [0, chroma, intermediate];
    } else if (normalizedHue < 240) {
        channels = [0, intermediate, chroma];
    } else if (normalizedHue < 300) {
        channels = [intermediate, 0, chroma];
    } else {
        channels = [chroma, 0, intermediate];
    }

    return `#${channels
        .map(channel => Math.round((channel + match) * 255).toString(16).padStart(2, "0"))
        .join("")}`;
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

// Theme choices preview immediately, but only Save changes persists them.
// Restore the last saved appearance when leaving Settings so an abandoned
// preview does not follow the user to Home or another route.
function restoreSavedTheme() {
    const theme = THEME_VALUES.includes(savedThemePreferences.theme)
        ? savedThemePreferences.theme
        : DEFAULT_THEME;
    const customTheme =
        normalizeThemeColor(savedThemePreferences.customTheme) || DEFAULT_CUSTOM_THEME;
    const themeInput = settingsForm?.querySelector(
        `input[name="theme"][value="${theme}"]`
    );

    if (themeInput) {
        themeInput.checked = true;
    }

    previousTheme = theme;
    draftColor = customTheme;
    applyCustomTheme(customTheme);
    applyTheme(theme);
}

function updateSliderLabels(hsb) {
    if (hueValue) {
        hueValue.textContent = `${hsb.h}°`;
    }

    if (saturationValue) {
        saturationValue.textContent = `${hsb.s}%`;
    }

    if (brightnessValue) {
        brightnessValue.textContent = `${hsb.b}%`;
    }
}

function updateSliderTracks(hsb) {
    // HSB and HSL describe lightness differently; the track gradients only
    // need the matching HSL lightness for the current pick.
    const lightness = Math.round((hsb.b / 100) * (1 - (hsb.s / 100) / 2) * 100);

    if (hueSlider) {
        hueSlider.style.setProperty(
            "--range-track",
            "linear-gradient(90deg, #ff0000, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000)"
        );
    }

    if (saturationSlider) {
        saturationSlider.style.setProperty(
            "--range-track",
            `linear-gradient(90deg, hsl(${hsb.h}, 0%, ${lightness}%), hsl(${hsb.h}, 100%, ${lightness}%))`
        );
    }

    if (brightnessSlider) {
        brightnessSlider.style.setProperty(
            "--range-track",
            `linear-gradient(90deg, #000000, hsl(${hsb.h}, ${hsb.s}%, 50%))`
        );
    }
}

function updatePreview(color) {
    const accent = ensureAccentVisibility(color);
    const { ink } = deriveAccentTokens(accent);
    const adjusted = accent !== color;

    themePreviewBar?.style.setProperty("--preview-color", color);
    themePreviewButton?.style.setProperty("--preview-accent", accent);
    themePreviewButton?.style.setProperty("--preview-ink", ink);

    if (themePreviewNote) {
        themePreviewNote.hidden = !adjusted;
        themePreviewNote.textContent = adjusted
            ? t("Lightened to {color} so it stays readable on dark surfaces.", {
                color: accent.toUpperCase()
            })
            : "";
    }
}

function syncRecentThemeSelection() {
    recentThemeList?.querySelectorAll(".sp-theme-swatch-option").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.color === draftColor));
    });
}

function renderRecentThemeColors() {
    if (!recentThemeList) {
        return;
    }

    recentThemeList.replaceChildren(
        ...recentThemeColors.map(color => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "sp-theme-swatch-option";
            button.dataset.color = color;
            button.style.setProperty("--option-color", color);
            button.setAttribute("aria-label", t("Use {color}", { color: color.toUpperCase() }));
            button.setAttribute("aria-pressed", String(color === draftColor));
            button.addEventListener("click", () => setDraftColor(color));

            return button;
        })
    );
}

function addRecentThemeColor(color) {
    const normalized = normalizeThemeColor(color);

    if (!normalized) {
        return;
    }

    recentThemeColors = [
        normalized,
        ...recentThemeColors.filter(item => item !== normalized)
    ].slice(0, MAX_RECENT_THEMES);
    renderRecentThemeColors();
}

function updateDraftPresentation(color, hsb, { syncHexInput = true } = {}) {
    draftColor = color;
    updateSliderLabels(hsb);
    updateSliderTracks(hsb);
    updatePreview(color);
    clearHexError();

    if (syncHexInput && hexInput) {
        hexInput.value = color.toUpperCase();
    }

    syncRecentThemeSelection();
}

function setDraftColor(color, { syncHexInput = true } = {}) {
    const normalized = normalizeThemeColor(color);

    if (!normalized) {
        return;
    }

    const hsb = hexToHsb(normalized);

    if (hueSlider) {
        hueSlider.value = String(hsb.h);
    }

    if (saturationSlider) {
        saturationSlider.value = String(hsb.s);
    }

    if (brightnessSlider) {
        brightnessSlider.value = String(hsb.b);
    }

    updateDraftPresentation(normalized, hsb, { syncHexInput });
}

function handleSliderInput() {
    if (!hueSlider || !saturationSlider || !brightnessSlider) {
        return;
    }

    const hsb = {
        h: Number(hueSlider.value),
        s: Number(saturationSlider.value),
        b: Number(brightnessSlider.value)
    };

    updateDraftPresentation(hsbToHex(hsb.h, hsb.s, hsb.b), hsb);
}

function setHexError() {
    hexInput?.setAttribute("aria-invalid", "true");

    if (hexError) {
        hexError.hidden = false;
    }
}

function clearHexError() {
    hexInput?.removeAttribute("aria-invalid");

    if (hexError) {
        hexError.hidden = true;
    }
}

function openThemeDialog() {
    if (!themeDialog || themeDialog.open) {
        return;
    }

    const initialColor = normalizeThemeColor(customThemeInput?.value) || DEFAULT_CUSTOM_THEME;

    setDraftColor(initialColor);
    renderRecentThemeColors();
    themeDialog.showModal();
    themeDialogOpened = true;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    bodyOverflowBeforeDialog = document.body.style.overflow;
    bodyPaddingBeforeDialog = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
}

// Restore scrolling as soon as the dialog closes instead of waiting for the
// close event, which some browsers dispatch a few frames later.
function restorePageScroll() {
    if (!themeDialogOpened || themeDialog?.open) {
        return;
    }

    themeDialogOpened = false;
    document.body.style.overflow = bodyOverflowBeforeDialog;
    document.body.style.paddingRight = bodyPaddingBeforeDialog;
}

function closeThemeDialog() {
    if (themeDialog?.open) {
        themeDialog.close();
    }

    restorePageScroll();
}

// Leaving Settings discards an unsaved theme preview. Other unsaved form
// values keep their current in-page draft behaviour.
function handleThemeRouteChange() {
    closeThemeDialog();

    const onSettingsRoute = window.location.hash === "#settings";

    if (wasOnSettingsRoute && !onSettingsRoute) {
        restoreSavedTheme();
    }

    wasOnSettingsRoute = onSettingsRoute;
}

// Saving the dialog only applies the accent to the form and the page.
// The main Save changes button still owns localStorage persistence.
function saveThemeFromDialog() {
    const parsed = parseHexColor(hexInput?.value || "");

    if (!parsed) {
        setHexError();
        hexInput?.focus();
        return;
    }

    const accent = applyCustomTheme(parsed);
    const customOption = settingsForm?.querySelector('input[name="theme"][value="custom"]');

    draftColor = accent;
    previousTheme = "custom";

    if (customOption) {
        customOption.checked = true;
    }

    applyTheme("custom");
    addRecentThemeColor(accent);
    clearFeedback(settingsFeedback);
    closeThemeDialog();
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
            t("Preferences could not be saved in this browser. Check that local storage is available.")
        );
        return;
    }

    savedThemePreferences = {
        theme: preferences.theme,
        customTheme: preferences.customTheme
    };

    setLanguage(preferences.language);
    applyCustomTheme(preferences.customTheme);
    applyTheme(preferences.theme);
    announce(settingsFeedback, t("Preferences saved on this device."));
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
        t("Defaults restored. Select Save changes to keep them.")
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

        if (!event.target.matches('input[name="theme"]')) {
            return;
        }

        // Custom is applied by the dialog's Save theme button. Keyboard
        // selection therefore reopens the picker instead of switching early.
        if (event.target.value === "custom") {
            const fallbackTheme = settingsForm.querySelector(
                `input[name="theme"][value="${previousTheme}"]`
            );

            if (fallbackTheme) {
                fallbackTheme.checked = true;
            }

            openThemeDialog();
            return;
        }

        previousTheme = event.target.value;
        applyTheme(event.target.value);
    });

    customThemeChoice?.addEventListener("click", event => {
        event.preventDefault();
        customThemeChoice.querySelector('input[name="theme"]')?.focus();
        openThemeDialog();
    });
}

[hueSlider, saturationSlider, brightnessSlider].forEach(slider => {
    slider?.addEventListener("input", handleSliderInput);
});

hexInput?.addEventListener("input", () => {
    const parsed = parseHexColor(hexInput.value);

    if (!parsed) {
        if (!hexInput.value.trim()) {
            clearHexError();
        }

        return;
    }

    setDraftColor(parsed, { syncHexInput: false });
});

hexInput?.addEventListener("blur", () => {
    const parsed = parseHexColor(hexInput.value);

    if (parsed) {
        setDraftColor(parsed);
    } else if (hexInput.value.trim()) {
        setHexError();
    }
});

hexInput?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        saveThemeFromDialog();
    }
});

if (themeDialog) {
    themeDialog.querySelectorAll("[data-theme-dialog-close]").forEach(button => {
        button.addEventListener("click", closeThemeDialog);
    });

    themeDialogSave?.addEventListener("click", saveThemeFromDialog);

    themeDialog.addEventListener("click", event => {
        if (event.target === themeDialog) {
            closeThemeDialog();
        }
    });

    themeDialog.addEventListener("cancel", event => {
        event.preventDefault();
        closeThemeDialog();
    });

    themeDialog.addEventListener("close", restorePageScroll);
}

window.addEventListener("hashchange", handleThemeRouteChange);

// Swatches and the preview note are built at runtime, so they are outside
// the static text bindings and need a fresh render after a language change.
document.addEventListener("bastet:languagechange", () => {
    // Feedback is plain runtime text, so clear stale copy instead of
    // leaving the previous language visible after the switch.
    clearFeedback(settingsFeedback);
    clearFeedback(profileFeedback);
    renderRecentThemeColors();

    if (themePreviewNote && !themePreviewNote.hidden) {
        updatePreview(draftColor);
    }
});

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
    savedThemePreferences = {
        theme: initialPreferences.theme,
        customTheme: initialPreferences.customTheme
    };

    setLanguage(initialPreferences.language);
    applyPreferencesToForm(initialPreferences);
    applyCustomTheme(initialPreferences.customTheme);
    applyTheme(initialPreferences.theme);
}
