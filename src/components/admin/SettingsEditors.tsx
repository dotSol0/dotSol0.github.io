"use client";

import { DEFAULT_FOREGROUND, DEFAULT_THEME, SECTION_KIND_INFO } from "@/lib/defaults";
import { slugify } from "@/lib/format";
import { RESERVED_SECTION_IDS, SECTION_KINDS, type Content, type Foreground, type Section, type Site, type Theme } from "@/lib/schema";
import { FONT_SUGGESTIONS } from "@/lib/theme";
import { EditorHeader } from "./ItemEditor";
import { ColorInput, ImageInput, LinesInput, Panel, Select, Slider, TextArea, TextInput, Toggle } from "./fields";

/* ---------- Site ---------- */

export function SiteEditor({ doc, onChange }: { doc: Content; onChange: (patch: Partial<Site>) => void }) {
  const site = doc.site;
  const featurable = doc.sections
    .filter((s) => s.kind === "projects" || s.kind === "experience")
    .flatMap((s) => s.items.map((i) => ({ value: `${s.id}/${i.id}`, label: `${s.title} · ${i.title}` })));

  return (
    <div className="editor">
      <EditorHeader eyebrow="Site" title="Name and intro" />
      <Panel title="Identity">
        <div className="grid">
          <TextInput label="Display name" value={site.nickname} onChange={(nickname) => onChange({ nickname })} hint="The big italic name." />
          <TextInput label="Full name" value={site.fullName} onChange={(fullName) => onChange({ fullName })} hint="Shown in small caps on mobile and in the footer." />
          <TextInput label="Monogram" value={site.monogram} onChange={(monogram) => onChange({ monogram })} />
          <TextInput label="Scroll hint" value={site.scrollHint} onChange={(scrollHint) => onChange({ scrollHint })} hint="Leave empty to hide." />
          <LinesInput
            label="Identity lines"
            value={site.identity}
            onChange={(identity) => onChange({ identity })}
            hint="One per line, e.g. school and major."
          />
          <TextArea
            label="Introduction"
            value={site.about}
            onChange={(about) => onChange({ about })}
            rows={6}
            hint="Shown in a box below your name. Leave a blank line between paragraphs; leave empty to hide."
          />
        </div>
      </Panel>
      <Panel title="Featured card">
        <div className="grid">
          <Select
            label="Card"
            value={site.featured.ref}
            onChange={(ref) => onChange({ featured: { ...site.featured, ref } })}
            options={[{ value: "", label: "None" }, ...featurable]}
          />
          <TextInput
            label="Label"
            value={site.featured.label}
            onChange={(label) => onChange({ featured: { ...site.featured, label } })}
            placeholder="Latest"
          />
        </div>
      </Panel>
      <Panel title="Search and sharing" defaultOpen={false}>
        <TextInput label="Page title" value={site.metaTitle} onChange={(metaTitle) => onChange({ metaTitle })} wide />
        <TextArea label="Description" value={site.metaDescription} onChange={(metaDescription) => onChange({ metaDescription })} rows={3} />
      </Panel>
    </div>
  );
}

/* ---------- Theme colors and presets ---------- */

const COLOR_FIELDS: { key: keyof Theme["colors"]; label: string; hint: string }[] = [
  { key: "background", label: "Background", hint: "Behind everything" },
  { key: "text", label: "Text", hint: "Headings and body" },
  { key: "muted", label: "Muted text", hint: "Small caps annotations" },
  { key: "border", label: "Hairlines", hint: "Borders and rules" },
  { key: "navSurface", label: "Navigation pill", hint: "Desktop nav background" },
  { key: "cardSurface", label: "Featured card", hint: "Caption background" },
  { key: "sheetSurface", label: "Receding sheet", hint: "Behind the featured card" },
  { key: "chapterFrom", label: "Experience card (dark end)", hint: "Gradient start" },
  { key: "chapterTo", label: "Experience card (light end)", hint: "Gradient end" },
  { key: "tintEdge", label: "Storm tint (edges)", hint: "Over the background photo" },
  { key: "tintMiddle", label: "Storm tint (middle)", hint: "The band of color" },
  { key: "shadow", label: "Shadow", hint: "Under tilted cards" },
];

export const THEME_PRESETS: { name: string; theme: Theme }[] = [
  { name: "Winter storm", theme: DEFAULT_THEME },
  {
    name: "Ember",
    theme: {
      ...DEFAULT_THEME,
      colors: {
        background: "#1a1412",
        text: "#f8f1ea",
        muted: "#cdbfb2",
        border: "#ffffff2b",
        navSurface: "#2a1f1a70",
        cardSurface: "#2b201b99",
        sheetSurface: "#e0b39a0d",
        chapterFrom: "#2a201b99",
        chapterTo: "#8a5a4022",
        tintEdge: "#140e0cc0",
        tintMiddle: "#6a2e1a66",
        shadow: "#0a050370",
      },
    },
  },
  {
    name: "Paper",
    theme: {
      ...DEFAULT_THEME,
      colors: {
        background: "#f3efe6",
        text: "#1d1b22",
        muted: "#6d6676",
        border: "#1d1b2224",
        navSurface: "#ffffff80",
        cardSurface: "#ffffffcc",
        sheetSurface: "#1d1b220a",
        chapterFrom: "#ffffff99",
        chapterTo: "#ffffff33",
        tintEdge: "#f3efe6f0",
        tintMiddle: "#e8dccbb3",
        shadow: "#2a201826",
      },
      fonts: { display: "Instrument Serif", body: "DM Sans", mono: "DM Mono" },
    },
  },
];

/* ---------- Foreground layers ---------- */

export function ForegroundEditor({
  foreground = DEFAULT_FOREGROUND,
  onChange,
}: {
  foreground?: Foreground;
  onChange: (f: Foreground) => void;
}) {
  const { aurora, snow, line } = foreground;
  const setAurora = (patch: Partial<Foreground["aurora"]>) => onChange({ ...foreground, aurora: { ...aurora, ...patch } });
  const setSnow = (patch: Partial<Foreground["snow"]>) => onChange({ ...foreground, snow: { ...snow, ...patch } });
  const setLine = (patch: Partial<Foreground["line"]>) => onChange({ ...foreground, line: { ...line, ...patch } });
  // Layers have their own opacity slider, so their colors are solid.
  const solid = (v: string) => v.slice(0, 7);

  return (
    <div className="editor">
      <EditorHeader eyebrow="Theme" title="Foreground layers" />

      <Panel title="Aurora">
        <div className="grid">
          <Toggle label="Show the aurora" checked={aurora.enabled} onChange={(enabled) => setAurora({ enabled })} />
          <Toggle label="In front of the content" checked={aurora.inFront} onChange={(inFront) => setAurora({ inFront })} hint="Off keeps it behind text and cards." />
          <Slider label="Opacity" value={aurora.opacity} onChange={(opacity) => setAurora({ opacity })} min={0} max={100} step={5} unit="%" />
          <Slider label="Speed" value={aurora.speed} onChange={(speed) => setAurora({ speed })} min={0} max={4} step={0.1} unit="×" />
          <Slider label="Height (of the window)" value={aurora.height} onChange={(height) => setAurora({ height })} min={20} max={150} step={5} unit="%" />
        </div>
        <div className="colors">
          <ColorInput label="Top" hint="Where the light fades out" value={aurora.colorTop} onChange={(v) => setAurora({ colorTop: solid(v) })} solid />
          <ColorInput label="Middle" value={aurora.colorMiddle} onChange={(v) => setAurora({ colorMiddle: solid(v) })} solid />
          <ColorInput label="Bottom" hint="The bright lower edge" value={aurora.colorBottom} onChange={(v) => setAurora({ colorBottom: solid(v) })} solid />
        </div>
      </Panel>

      <Panel title="Snowfall">
        <div className="grid">
          <Toggle label="Show the snowfall" checked={snow.enabled} onChange={(enabled) => setSnow({ enabled })} />
          <Toggle label="In front of the content" checked={snow.inFront} onChange={(inFront) => setSnow({ inFront })} hint="Off keeps it behind text and cards." />
          <Slider label="Opacity" value={snow.opacity} onChange={(opacity) => setSnow({ opacity })} min={0} max={100} step={5} unit="%" />
          <Slider label="Speed" value={snow.speed} onChange={(speed) => setSnow({ speed })} min={0} max={4} step={0.1} unit="×" />
          <Slider label="Amount" value={snow.amount} onChange={(amount) => setSnow({ amount })} min={0} max={600} step={10} unit=" flakes" />
          <Slider label="Flake size" value={snow.size} onChange={(size) => setSnow({ size })} min={0.5} max={8} step={0.5} unit="px" />
          <Slider label="Wind (left to right)" value={snow.wind} onChange={(wind) => setSnow({ wind })} min={-100} max={100} step={5} />
        </div>
        <div className="colors">
          <ColorInput label="Snow color" value={snow.color} onChange={(v) => setSnow({ color: solid(v) })} solid />
        </div>
      </Panel>

      <Panel title="Curved line">
        <div className="grid">
          <Toggle label="Show the line" checked={line.enabled} onChange={(enabled) => setLine({ enabled })} hint="Runs behind the featured card on desktop." />
          <Slider label="Opacity" value={line.opacity} onChange={(opacity) => setLine({ opacity })} min={0} max={100} step={5} unit="%" />
        </div>
      </Panel>

      <button
        type="button"
        className="btn btn--ghost"
        onClick={() => confirm("Reset all foreground layers to their defaults?") && onChange(DEFAULT_FOREGROUND)}
      >
        Reset foreground layers
      </button>
    </div>
  );
}

/* ---------- Theme ---------- */

export function ThemeEditor({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  const set = (patch: Partial<Theme>) => onChange({ ...theme, ...patch });
  const setColor = (key: keyof Theme["colors"], v: string) => set({ colors: { ...theme.colors, [key]: v } });
  const setFont = (key: keyof Theme["fonts"], v: string) => set({ fonts: { ...theme.fonts, [key]: v } });

  return (
    <div className="editor">
      <EditorHeader eyebrow="Theme" title="Look and feel" />

      <Panel title="Presets">
        <div className="presets">
          {THEME_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              className="preset"
              onClick={() => {
                if (confirm(`Apply the "${p.name}" colors and fonts? Your background photos and foreground layers stay.`)) {
                  onChange({
                    ...p.theme,
                    backgroundImage: theme.backgroundImage,
                    backgroundImageMobile: theme.backgroundImageMobile,
                    foreground: theme.foreground,
                  });
                }
              }}
            >
              <span className="preset__swatches">
                {(["background", "text", "muted", "tintMiddle"] as const).map((k) => (
                  <span key={k} style={{ background: p.theme.colors[k] }} />
                ))}
              </span>
              <span className="preset__name" style={{ fontFamily: `"${p.theme.fonts.display}", serif` }}>
                {p.name}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => confirm("Reset everything in the theme, foreground layers included, to the original design?") && onChange(DEFAULT_THEME)}
        >
          Reset to the original design
        </button>
      </Panel>

      <Panel title="Colors">
        <div className="colors">
          {COLOR_FIELDS.map((f) => (
            <ColorInput key={f.key} label={f.label} hint={f.hint} value={theme.colors[f.key]} onChange={(v) => setColor(f.key, v)} />
          ))}
        </div>
      </Panel>

      <Panel title="Type">
        <div className="grid">
          <TextInput label="Heading font" value={theme.fonts.display} onChange={(v) => setFont("display", v)} list={FONT_SUGGESTIONS.display} hint="Your name and section titles. Any Google Fonts family name." />
          <TextInput label="Body font" value={theme.fonts.body} onChange={(v) => setFont("body", v)} list={FONT_SUGGESTIONS.body} hint="Paragraphs and links." />
          <TextInput label="Subheading font" value={theme.fonts.mono} onChange={(v) => setFont("mono", v)} list={FONT_SUGGESTIONS.mono} hint="Card titles and small labels. A monospaced (code) font." />
          <Slider label="Display size" value={theme.displayScale} onChange={(displayScale) => set({ displayScale })} min={0.6} max={1.4} step={0.05} unit="×" />
        </div>
      </Panel>

      <Panel title="Shape and motion">
        <div className="grid">
          <Slider label="Corner radius" value={theme.radius} onChange={(radius) => set({ radius })} min={0} max={24} step={1} unit="px" />
          <Slider label="Tile tilt" value={theme.tilt} onChange={(tilt) => set({ tilt })} min={0} max={8} step={0.5} unit="°" />
          <Slider label="Tint angle" value={theme.tintAngle} onChange={(tintAngle) => set({ tintAngle })} min={0} max={180} step={1} unit="°" />
        </div>
      </Panel>

      <Panel title="Background">
        <ImageInput label="Desktop background" value={theme.backgroundImage} onChange={(backgroundImage) => set({ backgroundImage })} aspect={0.56} hint="Stretched behind the whole page, under the storm tint." />
        <ImageInput label="Mobile background" value={theme.backgroundImageMobile} onChange={(backgroundImageMobile) => set({ backgroundImageMobile })} aspect={0.56} hint="Leave empty to reuse the desktop one." />
      </Panel>
    </div>
  );
}

/* ---------- Section ---------- */

export function SectionEditor({
  doc,
  section,
  onChange,
  onDelete,
  onMove,
  onAddCard,
}: {
  doc: Content;
  section: Section;
  onChange: (patch: Partial<Section>) => void;
  onDelete: () => void;
  onMove: (d: -1 | 1) => void;
  onAddCard: () => void;
}) {
  const index = doc.sections.findIndex((s) => s.id === section.id);
  const idTaken = doc.sections.some((s) => s !== section && s.id === section.id);
  const info = SECTION_KIND_INFO[section.kind];

  return (
    <div className="editor">
      <EditorHeader eyebrow={`Section · ${info.label}`} title={section.title} onDelete={onDelete} />
      <Panel title="Section">
        <div className="grid">
          <TextInput label="Heading" value={section.title} onChange={(title) => onChange({ title })} />
          <TextInput label="Navigation label" value={section.navLabel} onChange={(navLabel) => onChange({ navLabel })} />
          <TextInput
            label="Address"
            value={section.id}
            onChange={(id) => onChange({ id: slugify(id) })}
            mono
            hint={
              idTaken || RESERVED_SECTION_IDS.includes(section.id) ? (
                <span className="field__error">Pick another address: this one is taken.</span>
              ) : (
                `/#${section.id} · card pages live at /${section.id}/…. Changing it changes those links.`
              )
            }
          />
          <Select
            label="Layout"
            value={section.kind}
            onChange={(kind) => onChange({ kind })}
            options={SECTION_KINDS.map((k) => ({ value: k, label: SECTION_KIND_INFO[k].label }))}
            hint={info.description}
          />
          <Toggle label="Visible" checked={section.visible} onChange={(visible) => onChange({ visible })} />
          <Toggle label="Show in navigation" checked={section.showInNav} onChange={(showInNav) => onChange({ showInNav })} />
        </div>
        <div className="row">
          <button type="button" className="btn btn--ghost" onClick={() => onMove(-1)} disabled={index === 0}>
            Move up the page
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => onMove(1)} disabled={index === doc.sections.length - 1}>
            Move down the page
          </button>
        </div>
      </Panel>
      {section.kind === "play" && (
        <Panel title="Surface">
          <ImageInput label="Atmosphere photo" value={section.image} onChange={(image) => onChange({ image })} aspect={2.36} />
        </Panel>
      )}
      <Panel title={`Cards (${section.items.length})`}>
        <p className="field__hint">Pick a card in the sidebar to edit it, or reorder them there.</p>
        <button type="button" className="btn" onClick={onAddCard}>
          + New {info.cardNoun}
        </button>
      </Panel>
    </div>
  );
}
