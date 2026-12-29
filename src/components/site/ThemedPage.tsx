import type { ReactNode } from "react";
import type { Theme } from "@/lib/schema";
import { googleFontsHref, themeVars } from "@/lib/theme";
import { ForegroundLayers } from "./ForegroundLayers";

/**
 * Applies a theme to everything inside: colors, fonts, background, tint
 * and foreground layers.
 *
 * On real pages the font stylesheet is hoisted into <head> (React waits for
 * it, so text never flashes in the wrong face). The editor's preview sets
 * `inlineFonts` instead: hoisted stylesheets suspend rendering, which would
 * freeze the preview while a font name is being typed.
 */
export function ThemedPage({
  theme,
  children,
  className,
  inlineFonts = false,
}: {
  theme: Theme;
  children: ReactNode;
  className?: string;
  inlineFonts?: boolean;
}) {
  const href = googleFontsHref(theme);
  return (
    <div className={`site ${className ?? ""}`} style={themeVars(theme)}>
      {inlineFonts ? <link rel="stylesheet" href={href} /> : <link rel="stylesheet" href={href} precedence="default" />}
      <div className="site__canvas">
        <ForegroundLayers foreground={theme.foreground} />
        {children}
      </div>
    </div>
  );
}
