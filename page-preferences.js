import { getPreferences } from "./storage.js";
import { setLanguage } from "./localization.js";

const THEMES = new Set([
    "white",
    "crimson",
    "ocean",
    "violet",
    "emerald",
    "amber",
    "rose",
    "custom"
]);

export function applyStoredPreferences() {
    const preferences = getPreferences();

    if (!preferences) {
        return;
    }

    if (THEMES.has(preferences.theme)) {
        document.documentElement.dataset.theme = preferences.theme;
    }

    const customAccent = typeof preferences.customTheme === "string" &&
        /^#[\da-f]{6}$/i.test(preferences.customTheme)
        ? preferences.customTheme
        : "";

    if (customAccent) {
        const channels = customAccent.slice(1).match(/.{2}/g).map(value =>
            Number.parseInt(value, 16) / 255
        );
        const luminance = channels
            .map(channel => channel <= 0.04045
                ? channel / 12.92
                : ((channel + 0.055) / 1.055) ** 2.4)
            .reduce((sum, channel, index) =>
                sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
        const darkInkContrast = (luminance + 0.05) / 0.05;
        const lightInkContrast = 1.05 / (luminance + 0.05);
        const ink = darkInkContrast >= lightInkContrast ? "#111111" : "#ffffff";
        const hoverMix = ink === "#111111" ? "#000000" : "#ffffff";
        const root = document.documentElement;

        root.style.setProperty("--custom-accent", customAccent);
        root.style.setProperty("--custom-accent-ink", ink);
        root.style.setProperty(
            "--custom-accent-hover",
            `color-mix(in srgb, ${customAccent} 84%, ${hoverMix})`
        );
        root.style.setProperty("--custom-active-icon-accent", customAccent);
    }

    setLanguage(preferences.language);
}
