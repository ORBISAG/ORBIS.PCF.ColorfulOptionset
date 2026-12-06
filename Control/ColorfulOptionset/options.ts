/** Pure helpers for the choice list, unit tested in tests/options.test.ts. */

export interface OptionConfig {
    icon?: string;
    color?: string;
}

export interface IconConfig {
    /** Icon for options with no icon of their own. */
    defaultIcon: string;
    /** Per-option overrides, keyed by option value. */
    perOption: Record<string, OptionConfig>;
    /** True when the property looked like JSON but couldn't be read. */
    invalid?: boolean;
}

export const DEFAULT_ICON = "circle";

/**
 * Icon names this control knows. Fluent UI v9 icons are separate SVGs, so only this set is bundled.
 * Each entry lists the Fluent UI v8 icon-font names used with the original control that map to it.
 */
export const ICON_ALIASES: Record<string, string[]> = {
    circle: ["circleshapesolid", "circlefill", "statuscirclesolid", "dot", "circleshape", "statuscircleinner"],
    square: ["squareshapesolid", "checkboxfill", "squareshape"],
    diamond: ["diamondsolid", "diamond"],
    triangle: ["triangleshapesolid", "trianglesolid", "triangleshape"],
    star: ["favoritestarfill", "favoritestar", "favorite"],
    heart: ["heartfill"],
    flag: ["flag", "flagfill", "ringer"],
    check: ["completedsolid", "completed", "checkmark", "accept", "skypecirclecheck", "statuscirclecheckmark"],
    dismiss: ["statuserrorfull", "errorbadge", "cancel", "skypecirclex", "statuscircleerrorx", "blocked"],
    warning: ["warningsolid", "warning", "alert", "important"],
    error: ["error", "statuscircleexclamation"],
    info: ["infosolid", "info"],
    question: ["statuscirclequestionmark", "unknown", "help", "unknownsolid"],
    clock: ["clock", "clocksolid", "recent", "timer"],
    happy: ["emoji2", "emoji", "smile"],
    neutral: ["emojineutral"],
    sad: ["sad", "emojidisappointed", "sadsolid"],
    like: ["like", "likesolid"],
    dislike: ["dislike", "dislikesolid"],
    up: ["up", "arrowup", "sortup", "chevronup"],
    down: ["down", "arrowdown", "sortdown", "chevrondown"],
    right: ["forward", "arrowright", "chevronright"],
    lock: ["lock", "locksolid"],
    person: ["contact", "person", "contactsolid"],
    fire: ["fire", "flame"],
    sparkle: ["sparkle", "lightbulb", "highlight"],
    pause: ["pause", "circlepause", "circlepausesolid"],
    play: ["play", "playsolid", "circleplay"],
    half: ["circlehalffull", "halfcircle", "contrast"],
};

const LOOKUP: Record<string, string> = (() => {
    const m: Record<string, string> = {};
    for (const [name, aliases] of Object.entries(ICON_ALIASES)) {
        m[name] = name;
        for (const a of aliases) m[a] ??= name;
    }
    return m;
})();

/** Maps a typed icon name (new or Fluent v8) to a known icon, or undefined if unknown. "none" hides the icon. */
export function resolveIcon(name: string | null | undefined): string | undefined {
    const key = (name ?? "").trim().toLowerCase().replace(/[\s_-]/g, "");
    if (!key) return undefined;
    if (key === "none") return "none";
    return LOOKUP[key];
}

/**
 * Reads the Icon property, which works as in the original control:
 *   "Star"                                            one icon for every option
 *   {"1": {"icon": "Sad", "color": "#ff0000"}, ...}   per option, keyed by option value
 */
export function parseIconConfig(raw: string | null | undefined): IconConfig {
    const s = (raw ?? "").trim();
    if (!s) return { defaultIcon: DEFAULT_ICON, perOption: {} };
    if (!s.startsWith("{")) return { defaultIcon: resolveIcon(s) ?? DEFAULT_ICON, perOption: {} };
    try {
        const json = JSON.parse(s) as Record<string, unknown>;
        const perOption: Record<string, OptionConfig> = {};
        let defaultIcon = DEFAULT_ICON;
        for (const [k, v] of Object.entries(json)) {
            if (!v || typeof v !== "object") continue;
            const o = v as Record<string, unknown>;
            const entry: OptionConfig = {
                icon: typeof o.icon === "string" ? resolveIcon(o.icon) : undefined,
                color: typeof o.color === "string" ? o.color.trim() || undefined : undefined,
            };
            if (k === "default") defaultIcon = entry.icon ?? defaultIcon;
            else perOption[k.trim()] = entry;
        }
        return { defaultIcon, perOption };
    } catch {
        return { defaultIcon: DEFAULT_ICON, perOption: {}, invalid: true };
    }
}

export interface RawOption {
    Value: number;
    Label: string;
    Color?: string | null;
}

export interface ChoiceOption {
    value: number;
    label: string;
    /** Colour to use, or undefined for the theme's neutral colour. */
    color?: string;
    icon: string;
}

/** Dataverse stores white or an empty value for options with no colour picked. */
export function usableColor(c: string | null | undefined): string | undefined {
    const s = (c ?? "").trim();
    if (!s || /^#?(fff|ffffff|ffffffff)$/i.test(s) || s.toLowerCase() === "transparent") return undefined;
    return s;
}

export function buildOptions(raw: RawOption[] | undefined, sortBy: "VALUE" | "TEXT", config: IconConfig, locale?: string): ChoiceOption[] {
    const list = (raw ?? []).map((o) => {
        const own = config.perOption[String(o.Value)] ?? {};
        return {
            value: o.Value,
            label: o.Label ?? String(o.Value),
            color: usableColor(own.color) ?? usableColor(o.Color),
            icon: own.icon ?? config.defaultIcon,
        };
    });
    // VALUE keeps the order from the column definition, as the original did.
    return sortBy === "TEXT" ? list.sort((a, b) => a.label.localeCompare(b.label, locale)) : list;
}

/**
 * Black or white text for a coloured background, by WCAG relative luminance.
 * Accepts #rgb or #rrggbb; anything else gets undefined (use the theme's text colour).
 */
export function readableTextOn(color: string | undefined): "#000000" | "#ffffff" | undefined {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((color ?? "").trim());
    if (!m) return undefined;
    const hex = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
    const [r, g, b] = [0, 2, 4].map((i) => {
        const v = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    // Pick whichever gives more contrast: (1.05)/(L+0.05) for white vs (L+0.05)/0.05 for black.
    return 1.05 / (L + 0.05) > (L + 0.05) / 0.05 ? "#ffffff" : "#000000";
}
