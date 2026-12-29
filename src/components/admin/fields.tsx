"use client";

/* eslint-disable @next/next/no-img-element */
import { useId, useRef, useState, type ReactNode } from "react";

export function Field({ label, hint, children, wide }: { label: string; hint?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`field ${wide ? "field--wide" : ""}`}>
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  hint,
  placeholder,
  wide,
  list,
  mono,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  placeholder?: string;
  wide?: boolean;
  list?: string[];
  mono?: boolean;
}) {
  const listId = useId();
  return (
    <Field label={label} hint={hint} wide={wide}>
      <input
        className={`input ${mono ? "input--mono" : ""}`}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        list={list ? listId : undefined}
      />
      {list && (
        <datalist id={listId}>
          {list.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      )}
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  hint,
  placeholder,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <Field label={label} hint={hint} wide>
      <textarea
        className="input input--area"
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle__track" aria-hidden="true" />
      <span className="toggle__text">
        <span>{label}</span>
        {hint && <span className="field__hint">{hint}</span>}
      </span>
    </label>
  );
}

export function Select<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  hint?: ReactNode;
}) {
  return (
    <Field label={label} hint={hint}>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function MonthInput({ label, value, onChange, disabled }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <Field label={label}>
      <input className="input" type="month" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function DateInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <input className="input" type="date" value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  unit,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  unit?: string;
}) {
  return (
    <Field label={label}>
      <span className="slider">
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
        <span className="slider__value">
          {Number.isInteger(step) ? value : value.toFixed(2)}
          {unit}
        </span>
      </span>
    </Field>
  );
}

/** #rrggbb or #rrggbbaa: a color picker plus an opacity slider, which `solid` leaves out. */
export function ColorInput({
  label,
  value,
  onChange,
  hint,
  solid,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  solid?: boolean;
}) {
  const rgb = value.slice(0, 7);
  const alpha = value.length === 9 ? parseInt(value.slice(7, 9), 16) : 255;
  const set = (nextRgb: string, nextAlpha: number) => {
    const a = Math.round(nextAlpha);
    onChange(a >= 255 ? nextRgb : nextRgb + a.toString(16).padStart(2, "0"));
  };
  return (
    <div className="color">
      <span className="color__swatch" style={{ background: value }}>
        <input type="color" value={rgb} onChange={(e) => set(e.target.value, alpha)} aria-label={`${label} color`} />
      </span>
      <span className="color__body">
        <span className="field__label">{label}</span>
        {hint && <span className="field__hint">{hint}</span>}
        <span className="color__controls">
          <input
            className="input input--mono color__hex"
            value={value}
            onChange={(e) => {
              const v = e.target.value.trim();
              if (/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v)) onChange(v.toLowerCase());
            }}
            aria-label={`${label} hex`}
          />
          {!solid && (
            <input
              type="range"
              min={0}
              max={255}
              value={alpha}
              onChange={(e) => set(rgb, Number(e.target.value))}
              aria-label={`${label} opacity`}
              title={`Opacity ${Math.round((alpha / 255) * 100)}%`}
            />
          )}
        </span>
      </span>
    </div>
  );
}

/** A small list of strings, one per line. */
export function LinesInput({ label, value, onChange, hint }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string }) {
  const [text, setText] = useState(value.join("\n"));
  return (
    <Field label={label} hint={hint} wide>
      <textarea
        className="input input--area"
        rows={Math.max(2, value.length + 1)}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(
            e.target.value
              .split("\n")
              .map((l) => l.trim())
              .filter(Boolean),
          );
        }}
      />
    </Field>
  );
}

export function TagsInput({ label, value, onChange, hint }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const parts = draft
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t && !value.includes(t));
    if (parts.length) onChange([...value, ...parts]);
    setDraft("");
  };
  return (
    <Field label={label} hint={hint} wide>
      <span className="tags">
        {value.map((t) => (
          <span key={t} className="tag">
            {t}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Remove ${t}`}>
              ×
            </button>
          </span>
        ))}
        <input
          className="tags__input"
          value={draft}
          placeholder={value.length ? "" : "Type and press Enter"}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            } else if (e.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={add}
        />
      </span>
    </Field>
  );
}

async function uploadFile(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error || `Upload failed (${res.status})`);
  return data.url;
}

/** Upload, drop, or paste a URL. Empty means the placeholder is shown. */
export function ImageInput({
  label,
  value,
  onChange,
  hint,
  aspect = 1.6,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  aspect?: number;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  const handle = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await uploadFile(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="field field--wide">
      <span className="field__label">{label}</span>
      <div
        className={`image-input ${over ? "image-input--over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          handle(e.dataTransfer.files[0]);
        }}
      >
        <div className="image-input__preview" style={{ aspectRatio: String(aspect) }}>
          {value ? <img src={value} alt="" /> : <span>{busy ? "Uploading…" : "No photo: the placeholder shows"}</span>}
        </div>
        <div className="image-input__actions">
          <button type="button" className="btn" onClick={() => fileRef.current?.click()} disabled={busy}>
            {busy ? "Uploading…" : value ? "Replace photo" : "Upload photo"}
          </button>
          {value && (
            <button type="button" className="btn btn--ghost" onClick={() => onChange("")}>
              Remove
            </button>
          )}
          <span className="field__hint">or drop an image here · JPEG, PNG, WebP, GIF, AVIF · up to 10 MB</span>
          <input
            className="input input--mono"
            value={value}
            placeholder="…or paste an image URL"
            onChange={(e) => onChange(e.target.value.trim())}
          />
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          hidden
          onChange={(e) => {
            handle(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {hint && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}

/** A repeatable group of fields with add, remove and reorder. */
export function ListEditor<T extends { id: string }>({
  items,
  onChange,
  create,
  render,
  title,
  addLabel,
  empty,
  summary,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  render: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
  title: (item: T, index: number) => string;
  addLabel: string;
  empty: string;
  summary?: (item: T) => string;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="list-editor">
      {items.length === 0 && <p className="list-editor__empty">{empty}</p>}
      {items.map((item, i) => {
        const isOpen = open === item.id;
        return (
          <div key={item.id} className={`list-row ${isOpen ? "list-row--open" : ""}`}>
            <div className="list-row__head">
              <button type="button" className="list-row__toggle" onClick={() => setOpen(isOpen ? null : item.id)}>
                <span className="list-row__caret">{isOpen ? "▾" : "▸"}</span>
                <span className="list-row__title">{title(item, i)}</span>
                {summary && <span className="list-row__summary">{summary(item)}</span>}
              </button>
              <span className="list-row__tools">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                  ↑
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down">
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Remove "${title(item, i)}"?`)) onChange(items.filter((x) => x.id !== item.id));
                  }}
                  aria-label="Remove"
                >
                  ×
                </button>
              </span>
            </div>
            {isOpen && (
              <div className="list-row__body">
                {render(item, (patch) => onChange(items.map((x) => (x.id === item.id ? { ...x, ...patch } : x))))}
              </div>
            )}
          </div>
        );
      })}
      <button
        type="button"
        className="btn btn--dashed"
        onClick={() => {
          const created = create();
          onChange([...items, created]);
          setOpen(created.id);
        }}
      >
        + {addLabel}
      </button>
    </div>
  );
}

export function Panel({ title, children, actions, defaultOpen = true }: { title: string; children: ReactNode; actions?: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`panel ${open ? "" : "panel--closed"}`}>
      <header className="panel__head">
        <button type="button" className="panel__toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="list-row__caret">{open ? "▾" : "▸"}</span>
          {title}
        </button>
        {actions}
      </header>
      {open && <div className="panel__body">{children}</div>}
    </section>
  );
}
