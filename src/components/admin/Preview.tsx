"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ThemedPage } from "@/components/site/ThemedPage";
import type { Theme } from "@/lib/schema";

export type Device = "desktop" | "mobile";
const WIDTH: Record<Device, number> = { desktop: 1440, mobile: 390 };

/**
 * Renders site components at a real device width, scaled to fit the pane, so
 * the preview matches the live page. Clicks are swallowed so links don't
 * navigate away from the editor.
 */
export function ScaledPreview({ theme, device, children }: { theme: Theme; device: Device; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(0);
  const width = WIDTH[device];

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const s = Math.min(1, o.clientWidth / width);
      setScale(s);
      setHeight(i.scrollHeight * s);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={outer} className="scaled-preview" style={{ height }}>
      <div
        ref={inner}
        className="scaled-preview__inner"
        style={{ width, transform: `scale(${scale})` }}
        onClickCapture={(e) => {
          if ((e.target as HTMLElement).closest("a")) e.preventDefault();
        }}
      >
        <ThemedPage theme={theme} className="site--preview" inlineFonts>
          {children}
        </ThemedPage>
      </div>
    </div>
  );
}

export function DeviceSwitch({ device, onChange }: { device: Device; onChange: (d: Device) => void }) {
  return (
    <div className="segmented" role="group" aria-label="Preview width">
      {(["desktop", "mobile"] as const).map((d) => (
        <button key={d} type="button" aria-pressed={device === d} onClick={() => onChange(d)}>
          {d === "desktop" ? "Desktop" : "Mobile"}
        </button>
      ))}
    </div>
  );
}
