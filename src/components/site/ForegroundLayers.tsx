"use client";

import { useEffect, useRef, type RefObject } from "react";
import { DEFAULT_FOREGROUND } from "@/lib/defaults";
import type { Foreground } from "@/lib/schema";

type Aurora = Foreground["aurora"];
type Snow = Foreground["snow"];
/** Draws one frame. `dt` is the seconds since the last one, 0 for a still. */
type Draw<S> = (ctx: CanvasRenderingContext2D, settings: S, dt: number) => void;

/**
 * Runs a canvas animation. It rests while the canvas is off screen, and shows
 * a single still frame to visitors who ask for reduced motion.
 */
function useCanvasLayer<S>(
  ref: RefObject<HTMLCanvasElement | null>,
  settings: S,
  fps: number,
  start: () => Draw<S>,
  /** The canvas moves down the page to follow the reader. */
  follows = false,
) {
  const latest = useRef(settings);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    latest.current = settings;
    redraw.current();
  }, [settings]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const draw = start();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let onScreen = true;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = (now - last) / 1000;
      if (dt < 0.9 / fps) return;
      last = now;
      // A long gap (a background tab) shouldn't make everything jump.
      draw(ctx, latest.current, Math.min(dt, 0.1));
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (still.matches) draw(ctx, latest.current, 0);
      else if (onScreen) frame = requestAnimationFrame(tick);
    };
    redraw.current = () => still.matches && draw(ctx, latest.current, 0);

    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    const resized = new ResizeObserver(() => draw(ctx, latest.current, 0));
    // A canvas that follows can be left behind by a jump, so watch its layer instead.
    const watched = follows ? canvas.parentElement! : canvas;
    seen.observe(watched);
    resized.observe(watched);
    // Animated layers catch up on their next frame; a still one needs a nudge.
    const onScroll = () => redraw.current();
    if (follows) window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    still.addEventListener("change", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      still.removeEventListener("change", update);
      window.removeEventListener("scroll", onScroll, { capture: true });
      redraw.current = () => {};
    };
    // `start`, `fps` and `follows` are constants of each layer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}

/* ---------- Aurora ---------- */

/** Drawn this small and stretched by CSS, which softens it and keeps it cheap. */
const AURORA_WIDTH = 240;
const AURORA_HEIGHT = 120;
const CURTAINS = [
  { base: 0.62, sway: 0.13, length: 0.56, phase: 0, strength: 0.6 },
  { base: 0.8, sway: 0.1, length: 0.66, phase: 2.4, strength: 0.85 },
  { base: 0.48, sway: 0.09, length: 0.42, phase: 4.9, strength: 0.45 },
];

function startAurora(): Draw<Aurora> {
  const strip = document.createElement("canvas");
  strip.width = 1;
  strip.height = 128;
  let colors = "";
  // Starting partway in gives the first frame some shape.
  let t = 20;

  return (ctx, s, dt) => {
    const { canvas } = ctx;
    if (canvas.width !== AURORA_WIDTH) {
      canvas.width = AURORA_WIDTH;
      canvas.height = AURORA_HEIGHT;
    }
    const key = s.colorTop + s.colorMiddle + s.colorBottom;
    if (key !== colors) {
      colors = key;
      const c = strip.getContext("2d")!;
      const g = c.createLinearGradient(0, 0, 0, strip.height);
      g.addColorStop(0, `${s.colorTop}00`);
      g.addColorStop(0.35, `${s.colorTop}66`);
      g.addColorStop(0.68, `${s.colorMiddle}b0`);
      g.addColorStop(0.88, `${s.colorBottom}ff`);
      g.addColorStop(1, `${s.colorBottom}00`);
      c.clearRect(0, 0, 1, strip.height);
      c.fillStyle = g;
      c.fillRect(0, 0, 1, strip.height);
    }

    t += dt * s.speed;
    ctx.clearRect(0, 0, AURORA_WIDTH, AURORA_HEIGHT);
    for (const { base, sway, length, phase, strength } of CURTAINS) {
      for (let x = 0; x < AURORA_WIDTH; x++) {
        const u = x / AURORA_WIDTH;
        const fold =
          Math.sin(u * 5.2 + phase + t * 0.16) * 0.6 +
          Math.sin(u * 11.5 - phase + t * 0.11) * 0.28 +
          Math.sin(u * 23 + phase * 2 - t * 0.2) * 0.12;
        const glow = 0.5 + 0.5 * Math.sin(u * 7.3 + phase * 1.7 - t * 0.21);
        const rays =
          0.66 + 0.2 * Math.sin(u * 61 + fold * 9 + t * 0.5) + 0.14 * Math.sin(u * 137 - fold * 14 - t * 0.7);
        const bottom = (base + fold * sway) * AURORA_HEIGHT;
        const tall = length * (0.7 + 0.3 * glow + 0.18 * (rays - 0.66)) * AURORA_HEIGHT;
        ctx.globalAlpha = strength * rays * (0.12 + 0.88 * glow);
        ctx.drawImage(strip, 0, 0, 1, strip.height, x, bottom - tall, 1, tall);
      }
    }
    ctx.globalAlpha = 1;
  };
}

function AuroraLayer({ settings }: { settings: Aurora }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useCanvasLayer(ref, settings, 30, startAurora);
  return (
    <div className={`layer ${settings.inFront ? "layer--front" : ""}`} aria-hidden="true">
      <canvas
        ref={ref}
        className="layer__aurora"
        style={{ height: `${settings.height}vh`, opacity: settings.opacity / 100 }}
      />
    </div>
  );
}

/* ---------- Snowfall ---------- */

/** `amount` is the number of flakes on a screen of this many square pixels. */
const SNOW_AREA = 1440 * 900;
/** Hides flakes' wrap from one edge to the other just outside the canvas. */
const SNOW_MARGIN = 10;

/**
 * Flakes belong to the page, so they scroll with it. A page-tall canvas would
 * be huge, so this one is two windows tall and hops along when the reader
 * nears its edge; the browser scrolls it natively in between.
 * Returns the canvas's distance from the top of the page.
 */
function placeSnow(canvas: HTMLCanvasElement): number {
  const layer = canvas.parentElement!;
  const rect = layer.getBoundingClientRect();
  // The editor's preview is scaled down.
  const scale = rect.width / layer.offsetWidth || 1;
  const view = window.innerHeight / scale;
  const height = Math.round(Math.min(layer.offsetHeight, view * 2));
  if (canvas.offsetHeight !== height) canvas.style.height = `${height}px`;

  const lowest = layer.offsetHeight - height;
  const wanted = Math.round(Math.min(lowest, Math.max(0, -rect.top / scale - view / 2)));
  const top = canvas.offsetTop;
  if (top > lowest || Math.abs(wanted - top) > view / 4 || ((wanted === 0 || wanted === lowest) && wanted !== top)) {
    canvas.style.top = `${wanted}px`;
    return wanted;
  }
  return top;
}

function startSnow(): Draw<Snow> {
  // Positions are fractions of the canvas, so resizing keeps the flakes spread out.
  const flakes: { x: number; y: number; depth: number; phase: number }[] = [];
  let t = 0;

  return (ctx, s, dt) => {
    const { canvas } = ctx;
    const top = placeSnow(canvas);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // The pattern of flakes repeats down the page every `tile` pixels.
    const tile = h + SNOW_MARGIN * 2;
    const count = Math.min(1500, Math.round((s.amount * w * h) / SNOW_AREA));
    while (flakes.length < count) {
      // Squaring makes most flakes distant: small, slow and faint.
      flakes.push({ x: Math.random(), y: Math.random(), depth: Math.random() ** 2, phase: Math.random() * 6.28 });
    }
    flakes.length = count;

    t += dt * s.speed;
    ctx.fillStyle = s.color;
    for (const f of flakes) {
      const near = 0.35 + 0.65 * f.depth;
      const drift = s.wind * 0.9 + Math.sin(t * 0.7 + f.phase) * 12;
      f.y = (f.y + (75 * near * s.speed * dt) / tile) % 1;
      f.x += (drift * near * s.speed * dt) / w;
      if (f.x > 1.02) f.x -= 1.04;
      else if (f.x < -0.02) f.x += 1.04;
      ctx.globalAlpha = 0.3 + 0.7 * f.depth;
      ctx.beginPath();
      const y = (((f.y * tile - top) % tile) + tile) % tile;
      ctx.arc(f.x * w, y - SNOW_MARGIN, Math.max(0.5, s.size * near), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

function SnowLayer({ settings }: { settings: Snow }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useCanvasLayer(ref, settings, 60, startSnow, true);
  return (
    <div className={`layer ${settings.inFront ? "layer--front" : ""}`} aria-hidden="true">
      <canvas ref={ref} className="layer__snow" style={{ opacity: settings.opacity / 100 }} />
    </div>
  );
}

/* ---------- Both ---------- */

export function ForegroundLayers({ foreground = DEFAULT_FOREGROUND }: { foreground?: Foreground }) {
  const { aurora, snow } = foreground;
  return (
    <>
      {aurora.enabled && <AuroraLayer settings={aurora} />}
      {snow.enabled && <SnowLayer settings={snow} />}
    </>
  );
}
