import type { CSSProperties } from "react";
import { DEFAULT_FOREGROUND } from "./defaults";
import { withBase } from "./paths";
import type { Theme } from "./schema";

function cssUrl(path: string): string {
  return path ? `url("${withBase(path).replace(/["\\\n]/g, "")}")` : "none";
}

function fontStack(name: string, fallback: string): string {
  return `"${name.replace(/["\\]/g, "")}", ${fallback}`;
}

/** The theme as CSS custom properties. Every site style reads these. */
export function themeVars(theme: Theme): CSSProperties {
  const c = theme.colors;
  const { line } = theme.foreground ?? DEFAULT_FOREGROUND;
  return {
    "--bg": c.background,
    "--text": c.text,
    "--muted": c.muted,
    "--border": c.border,
    "--nav-surface": c.navSurface,
    "--card-surface": c.cardSurface,
    "--sheet-surface": c.sheetSurface,
    "--chapter-from": c.chapterFrom,
    "--chapter-to": c.chapterTo,
    "--tint-edge": c.tintEdge,
    "--tint-middle": c.tintMiddle,
    "--shadow": c.shadow,
    "--font-display": fontStack(theme.fonts.display, "Georgia, serif"),
    "--font-body": fontStack(theme.fonts.body, "system-ui, sans-serif"),
    "--font-mono": fontStack(theme.fonts.mono, "ui-monospace, monospace"),
    "--bg-image": cssUrl(theme.backgroundImage),
    "--bg-image-mobile": cssUrl(theme.backgroundImageMobile || theme.backgroundImage),
    "--tint-angle": `${theme.tintAngle}deg`,
    "--radius": `${theme.radius}px`,
    "--tilt": `${theme.tilt}deg`,
    "--display-scale": String(theme.displayScale),
    "--line-opacity": String(line.enabled ? line.opacity / 100 : 0),
  } as CSSProperties;
}

/** A Google Fonts stylesheet URL for the theme's three families. */
export function googleFontsHref(theme: Theme): string {
  const families = Array.from(new Set([theme.fonts.display, theme.fonts.body, theme.fonts.mono]));
  const specs = families.map((f) => {
    const name = encodeURIComponent(f.trim()).replace(/%20/g, "+");
    // Display faces need italics for the headings; ask for both styles.
    return f === theme.fonts.display
      ? `family=${name}:ital,wght@0,400;0,500;1,400;1,500`
      : `family=${name}:wght@400;500`;
  });
  return `https://fonts.googleapis.com/css2?${specs.join("&")}&display=swap`;
}

export const FONT_SUGGESTIONS = {
  display: ["Cormorant Garamond", "Playfair Display", "Fraunces", "EB Garamond", "Instrument Serif", "DM Serif Display"],
  body: ["Inter", "DM Sans", "Manrope", "Work Sans", "IBM Plex Sans", "Source Sans 3"],
  mono: ["IBM Plex Mono", "JetBrains Mono", "Space Mono", "DM Mono", "Fira Code"],
};
