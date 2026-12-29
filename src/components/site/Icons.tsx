import { withBase } from "@/lib/paths";
import type { Trace } from "@/lib/schema";

/**
 * The design's arrow, drawn from its own SVG asset as a mask so it takes the
 * theme's text color. Each size uses the asset exported at that size.
 */
const ARROWS = {
  lg: { src: "/design/arrow-up-right-lg.svg", size: 20 },
  md: { src: "/design/arrow-up-right.svg", size: 18 },
  link: { src: "/design/arrow-up-right-link.svg", size: 17 },
} as const;

export function ArrowUpRight({ size = "md" }: { size?: keyof typeof ARROWS }) {
  const a = ARROWS[size];
  const mask = `url(${withBase(a.src)})`;
  return (
    <span
      aria-hidden="true"
      className="icon-arrow"
      style={{ width: a.size, height: a.size, maskImage: mask, WebkitMaskImage: mask }}
    />
  );
}

/**
 * The faint line drawings in the corner of experience cards. Each one sits in
 * a 230 × 140 box at the inset the design gives it.
 */
const TRACE_LAYOUT: Record<Exclude<Trace, "none">, { inset: string; width: number; height: number }> = {
  "trace-1": { inset: "-0.43% 0", width: 230, height: 141.2 },
  "trace-2": { inset: "25.48% 8.7% 0 13.04%", width: 180, height: 104.333 },
  "trace-3": { inset: "0 33.33% 0 0", width: 153.333, height: 140 },
  "trace-4": { inset: "37.5% 28.26% 16.67% 47.83%", width: 55, height: 64.1667 },
};

export function OrganizationTrace({ trace }: { trace: Trace }) {
  if (trace === "none") return null;
  const t = TRACE_LAYOUT[trace];
  return (
    <div className="chapter__trace" aria-hidden="true">
      <div style={{ position: "absolute", inset: t.inset }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={withBase(`/design/${trace}.svg`)} alt="" width={t.width} height={t.height} />
      </div>
    </div>
  );
}

export function AtmosphericForeground() {
  return (
    <div className="stage__foreground" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBase("/design/atmospheric-foreground.svg")} alt="" width={820} height={300} />
    </div>
  );
}
