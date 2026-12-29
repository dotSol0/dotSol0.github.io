"use client";

import { SECTION_KIND_INFO } from "@/lib/defaults";
import { formatRange, newId, slugify } from "@/lib/format";
import type { Item, Link, Milestone, Section, Trace, Update, Feature } from "@/lib/schema";
import {
  DateInput,
  ImageInput,
  ListEditor,
  MonthInput,
  Panel,
  Select,
  TagsInput,
  TextArea,
  TextInput,
  Toggle,
} from "./fields";

const TRACE_OPTIONS: { value: Trace; label: string }[] = [
  { value: "none", label: "None" },
  { value: "trace-1", label: "Route lines" },
  { value: "trace-2", label: "Bar chart" },
  { value: "trace-3", label: "House" },
  { value: "trace-4", label: "Beam" },
];

function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function ItemEditor({
  section,
  item,
  onChange,
  onDelete,
  onDuplicate,
  isFeatured,
  onFeature,
}: {
  section: Section;
  item: Item;
  onChange: (patch: Partial<Item>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  isFeatured: boolean;
  onFeature: () => void;
}) {
  const kind = section.kind;
  const noun = SECTION_KIND_INFO[kind].cardNoun;
  const takenSlugs = section.items.filter((i) => i.id !== item.id).map((i) => i.slug);
  const slugClash = takenSlugs.includes(item.slug);

  // Keep the slug following the title until it has been set by hand.
  const setTitle = (title: string) => {
    const autoSlug = item.slug === slugify(item.title);
    onChange(autoSlug ? { title, slug: slugify(title) } : { title });
  };

  if (kind === "inquiries") {
    return (
      <div className="editor">
        <EditorHeader
          eyebrow={`${section.title} · link`}
          title={item.title}
          onDelete={onDelete}
          onDuplicate={onDuplicate}
        />
        <Panel title="Link">
          <div className="grid">
            <TextInput label="Label" value={item.title} onChange={setTitle} placeholder="GitHub" />
            <TextInput
              label="URL"
              value={item.url}
              onChange={(url) => onChange({ url })}
              placeholder="https://… or mailto:you@example.com"
              mono
              hint="Leave empty to show the link dimmed until it's ready."
            />
            <Toggle label="Visible" checked={item.visible} onChange={(visible) => onChange({ visible })} />
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="editor">
      <EditorHeader
        eyebrow={`${section.title} · ${noun}`}
        title={item.title}
        onDelete={onDelete}
        onDuplicate={onDuplicate}
        href={item.visible ? `/${section.id}/${item.slug}` : undefined}
      />

      <Panel title="Card">
        <div className="grid">
          <TextInput
            label={kind === "experience" ? "Organization" : "Name"}
            value={item.title}
            onChange={setTitle}
          />
          <TextInput
            label={kind === "experience" ? "Role" : "Tag line"}
            value={item.subtitle}
            onChange={(subtitle) => onChange({ subtitle })}
            placeholder={kind === "experience" ? "Software Engineering Intern" : "Computer vision"}
            hint={kind === "projects" ? "The small caps line under the title." : undefined}
          />
          <TextInput
            label="Page address"
            value={item.slug}
            onChange={(slug) => onChange({ slug: slugify(slug) })}
            mono
            hint={
              slugClash ? (
                <span className="field__error">Another card in this section already uses this address.</span>
              ) : (
                `/${section.id}/${item.slug}`
              )
            }
          />
          {kind === "experience" && (
            <Select
              label="Corner drawing"
              value={item.trace}
              onChange={(trace) => onChange({ trace })}
              options={TRACE_OPTIONS}
            />
          )}
          <Toggle
            label="Visible"
            checked={item.visible}
            onChange={(visible) => onChange({ visible })}
            hint="Hidden cards stay here but don't appear on the site."
          />
          <Toggle
            label="Keep off the list"
            checked={item.hideFromList}
            onChange={(hideFromList) => onChange({ hideFromList })}
            hint="Still has its own page and can be the featured card."
          />
          {kind !== "play" && (
            <div className="field">
              <span className="field__label">Featured on the intro</span>
              {isFeatured ? (
                <span className="field__hint">This is the featured card.</span>
              ) : (
                <button type="button" className="btn" onClick={onFeature}>
                  Make this the featured card
                </button>
              )}
            </div>
          )}
        </div>
      </Panel>

      <Panel title="Photo">
        <ImageInput
          label={kind === "projects" ? "Card photo" : "Photo"}
          value={item.image}
          onChange={(image) => onChange({ image })}
          hint={
            kind === "experience"
              ? "Shown at the top of this card's page. Experience cards on the home page stay text-only, as in the design."
              : "Cropped to fill the tilted frame (about 16:10)."
          }
        />
      </Panel>

      <Panel title="Years">
        <div className="grid">
          <MonthInput label="Start" value={item.startDate} onChange={(startDate) => onChange({ startDate })} />
          <MonthInput
            label="End"
            value={item.current ? "" : item.endDate}
            disabled={item.current}
            onChange={(endDate) => onChange({ endDate })}
          />
          <Toggle label="Ongoing" checked={item.current} onChange={(current) => onChange({ current })} hint="Shows “– PRESENT”." />
          <TextInput
            label="Custom date text"
            value={item.dateLabel}
            onChange={(dateLabel) => onChange({ dateLabel })}
            placeholder="MHacks 2026"
            hint={`Shown as: ${formatRange(item) || "nothing"}`}
          />
        </div>
      </Panel>

      <Panel title="Story">
        <TextArea
          label="Summary"
          value={item.summary}
          onChange={(summary) => onChange({ summary })}
          rows={2}
          placeholder="One or two sentences at the top of the page."
        />
        <TextArea
          label="Description"
          value={item.description}
          onChange={(description) => onChange({ description })}
          rows={8}
          hint="Leave a blank line between paragraphs."
        />
        <TagsInput label="Tags" value={item.tags} onChange={(tags) => onChange({ tags })} hint="Tools, languages, themes." />
      </Panel>

      <Panel title={`Features (${item.features.length})`} defaultOpen={item.features.length > 0}>
        <ListEditor<Feature>
          items={item.features}
          onChange={(features) => onChange({ features })}
          create={() => ({ id: newId(), title: "New feature", detail: "" })}
          title={(f) => f.title || "Untitled feature"}
          addLabel="Add a feature"
          empty="List what it does or what you built."
          render={(f, update) => (
            <>
              <TextInput label="Feature" value={f.title} onChange={(title) => update({ title })} wide />
              <TextArea label="Detail" value={f.detail} onChange={(detail) => update({ detail })} rows={3} />
            </>
          )}
        />
      </Panel>

      <Panel title={`Timeline (${item.timeline.length})`} defaultOpen={item.timeline.length > 0}>
        <ListEditor<Milestone>
          items={item.timeline}
          onChange={(timeline) => onChange({ timeline })}
          create={() => ({ id: newId(), date: today().slice(0, 7), title: "New milestone", detail: "" })}
          title={(m) => m.title || "Untitled milestone"}
          summary={(m) => m.date}
          addLabel="Add a milestone"
          empty="Key moments, in order. The page sorts them by date."
          render={(m, update) => (
            <div className="grid">
              <MonthInput label="When" value={m.date} onChange={(date) => update({ date })} />
              <TextInput label="Milestone" value={m.title} onChange={(title) => update({ title })} />
              <TextArea label="Detail" value={m.detail} onChange={(detail) => update({ detail })} rows={2} />
            </div>
          )}
        />
      </Panel>

      <Panel title={`Updates (${item.updates.length})`} defaultOpen>
        <ListEditor<Update>
          items={item.updates}
          onChange={(updates) => onChange({ updates })}
          create={() => ({ id: newId(), date: today(), title: "New update", body: "", image: "" })}
          title={(u) => u.title || "Untitled update"}
          summary={(u) => u.date}
          addLabel="Post an update"
          empty="A running log for this card. Newest shows first on the page."
          render={(u, update) => (
            <>
              <div className="grid">
                <DateInput label="Date" value={u.date} onChange={(date) => update({ date })} />
                <TextInput label="Title" value={u.title} onChange={(title) => update({ title })} />
              </div>
              <TextArea label="Post" value={u.body} onChange={(body) => update({ body })} rows={6} hint="Leave a blank line between paragraphs." />
              <ImageInput label="Photo (optional)" value={u.image} onChange={(image) => update({ image })} />
            </>
          )}
        />
      </Panel>

      <Panel title={`Links (${item.links.length + (item.url ? 1 : 0)})`} defaultOpen={false}>
        <TextInput
          label="Main link"
          value={item.url}
          onChange={(url) => onChange({ url })}
          placeholder="https://…"
          mono
          wide
          hint="Shown as “Visit” on the page."
        />
        <ListEditor<Link>
          items={item.links}
          onChange={(links) => onChange({ links })}
          create={() => ({ id: newId(), label: "Repository", url: "" })}
          title={(l) => l.label || l.url || "Untitled link"}
          addLabel="Add a link"
          empty="Repos, demos, write-ups, slides."
          render={(l, update) => (
            <div className="grid">
              <TextInput label="Label" value={l.label} onChange={(label) => update({ label })} />
              <TextInput label="URL" value={l.url} onChange={(url) => update({ url })} mono />
            </div>
          )}
        />
      </Panel>
    </div>
  );
}

export function EditorHeader({
  eyebrow,
  title,
  onDelete,
  onDuplicate,
  href,
}: {
  eyebrow: string;
  title: string;
  onDelete?: () => void;
  onDuplicate?: () => void;
  href?: string;
}) {
  return (
    <header className="editor__head">
      <div>
        <p className="editor__eyebrow">{eyebrow}</p>
        <h1 className="editor__title">{title || "Untitled"}</h1>
      </div>
      <div className="editor__actions">
        {href && (
          <a className="btn btn--ghost" href={href} target="_blank" rel="noreferrer">
            Open page ↗
          </a>
        )}
        {onDuplicate && (
          <button type="button" className="btn btn--ghost" onClick={onDuplicate}>
            Duplicate
          </button>
        )}
        {onDelete && (
          <button type="button" className="btn btn--danger" onClick={onDelete}>
            Delete
          </button>
        )}
      </div>
    </header>
  );
}
