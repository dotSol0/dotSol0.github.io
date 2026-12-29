"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { logout } from "@/app/admin/actions";
import { FeaturedCard, Intro } from "@/components/site/Intro";
import { ItemDetail } from "@/components/site/ItemDetail";
import {
  ExperienceCard,
  InquiryLink,
  ProjectTile,
  SectionView,
  sectionNumbers,
} from "@/components/site/Sections";
import { blankItem, blankSection, hasDetailPages, SECTION_KIND_INFO } from "@/lib/defaults";
import { newId, uniqueSlug } from "@/lib/format";
import type { Content, Item, Section, SectionKind } from "@/lib/schema";
import { NewCardDialog, NewSectionDialog } from "./Creator";
import { ItemEditor } from "./ItemEditor";
import { DeviceSwitch, ScaledPreview, type Device } from "./Preview";
import { ForegroundEditor, SectionEditor, SiteEditor, ThemeEditor } from "./SettingsEditors";

type Selection =
  | { type: "site" }
  | { type: "theme" }
  | { type: "foreground" }
  | { type: "section"; index: number }
  | { type: "item"; index: number; itemId: string };

type SaveState =
  | { status: "idle" }
  | { status: "saving" }
  | { status: "saved"; at: string }
  | { status: "error"; message: string; issues?: { path: string; message: string }[] };

export function AdminApp({ initial }: { initial: Content }) {
  const [doc, setDoc] = useState<Content>(initial);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initial));
  const [selection, setSelection] = useState<Selection>({ type: "site" });
  const [save, setSave] = useState<SaveState>({ status: "idle" });
  const [dialog, setDialog] = useState<null | { type: "card"; index: number } | { type: "section" }>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [previewMode, setPreviewMode] = useState<"card" | "page" | "home">("card");
  const [expanded, setExpanded] = useState<Record<number, boolean>>({ 0: true, 1: true });

  const dirty = useMemo(() => JSON.stringify(doc) !== savedJson, [doc, savedJson]);

  /* ---------- Saving ---------- */

  const persist = useCallback(async () => {
    setSave({ status: "saving" });
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doc),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSave({ status: "error", message: data.error || `Save failed (${res.status})`, issues: data.issues });
        return;
      }
      setSavedJson(JSON.stringify(doc));
      setSave({ status: "saved", at: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) });
    } catch {
      setSave({ status: "error", message: "Couldn't reach the server. Your changes are still here; try again." });
    }
  }, [doc]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty) persist();
      }
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [dirty, persist]);

  /* ---------- Editing helpers ---------- */

  const updateSection = (index: number, patch: Partial<Section>) =>
    setDoc((d) => {
      const old = d.sections[index];
      const sections = d.sections.map((s, i) => (i === index ? { ...s, ...patch } : s));
      let site = d.site;
      // Keep the featured card pointing at this section if its address changes.
      if (patch.id && patch.id !== old.id && site.featured.ref.startsWith(`${old.id}/`)) {
        site = { ...site, featured: { ...site.featured, ref: `${patch.id}/${site.featured.ref.split("/")[1]}` } };
      }
      return { ...d, sections, site };
    });

  const updateItem = (index: number, itemId: string, patch: Partial<Item>) =>
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((s, i) =>
        i === index ? { ...s, items: s.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)) } : s,
      ),
    }));

  const moveSection = (index: number, delta: -1 | 1) => {
    const j = index + delta;
    if (j < 0 || j >= doc.sections.length) return;
    setDoc((d) => {
      const sections = [...d.sections];
      [sections[index], sections[j]] = [sections[j], sections[index]];
      return { ...d, sections };
    });
    setExpanded((e) => ({ ...e, [index]: e[j], [j]: e[index] }));
    setSelection((sel) =>
      sel.type === "section" || sel.type === "item"
        ? { ...sel, index: sel.index === index ? j : sel.index === j ? index : sel.index }
        : sel,
    );
  };

  const moveItem = (index: number, itemId: string, delta: -1 | 1) =>
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((s, i) => {
        if (i !== index) return s;
        const k = s.items.findIndex((it) => it.id === itemId);
        const j = k + delta;
        if (k < 0 || j < 0 || j >= s.items.length) return s;
        const items = [...s.items];
        [items[k], items[j]] = [items[j], items[k]];
        return { ...s, items };
      }),
    }));

  const deleteSection = (index: number) => {
    const s = doc.sections[index];
    if (!confirm(`Delete the "${s.title}" section and its ${s.items.length} cards? This happens when you save.`)) return;
    setDoc((d) => ({
      ...d,
      sections: d.sections.filter((_, i) => i !== index),
      site: d.site.featured.ref.startsWith(`${s.id}/`) ? { ...d.site, featured: { ...d.site.featured, ref: "" } } : d.site,
    }));
    setSelection({ type: "site" });
  };

  const deleteItem = (index: number, itemId: string) => {
    const s = doc.sections[index];
    const item = s.items.find((i) => i.id === itemId);
    if (!item || !confirm(`Delete "${item.title}"? This happens when you save.`)) return;
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((x, i) => (i === index ? { ...x, items: x.items.filter((it) => it.id !== itemId) } : x)),
      site: d.site.featured.ref === `${s.id}/${itemId}` ? { ...d.site, featured: { ...d.site.featured, ref: "" } } : d.site,
    }));
    setSelection({ type: "section", index });
  };

  const createItem = (index: number, title: string, copyFromId: string | null) => {
    const s = doc.sections[index];
    const taken = s.items.map((i) => i.slug);
    const source = copyFromId ? s.items.find((i) => i.id === copyFromId) : null;
    const base = blankItem(title, taken, s.kind);
    const item: Item = source
      ? {
          ...structuredClone(source),
          id: base.id,
          slug: base.slug,
          title,
          // A copy keeps the structure, not the history.
          updates: [],
          features: source.features.map((f) => ({ ...f, id: newId() })),
          timeline: source.timeline.map((m) => ({ ...m, id: newId() })),
          links: source.links.map((l) => ({ ...l, id: newId() })),
        }
      : base;
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((x, i) => (i === index ? { ...x, items: [...x.items, item] } : x)),
    }));
    setExpanded((e) => ({ ...e, [index]: true }));
    setSelection({ type: "item", index, itemId: item.id });
    setPreviewMode("card");
    setDialog(null);
  };

  const duplicateItem = (index: number, itemId: string) => {
    const s = doc.sections[index];
    const source = s.items.find((i) => i.id === itemId);
    if (!source) return;
    const copy: Item = {
      ...structuredClone(source),
      id: newId(),
      title: `${source.title} (copy)`,
      slug: uniqueSlug(`${source.slug}-copy`, s.items.map((i) => i.slug)),
    };
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((x, i) => {
        if (i !== index) return x;
        const k = x.items.findIndex((it) => it.id === itemId);
        const items = [...x.items];
        items.splice(k + 1, 0, copy);
        return { ...x, items };
      }),
    }));
    setSelection({ type: "item", index, itemId: copy.id });
  };

  const createSection = (kind: SectionKind, title: string) => {
    const section = blankSection(kind, title, doc.sections.map((s) => s.id));
    // New sections go just above the contact section, if there is one.
    const contactIndex = doc.sections.findIndex((s) => s.kind === "inquiries");
    const at = contactIndex === -1 ? doc.sections.length : contactIndex;
    setDoc((d) => {
      const sections = [...d.sections];
      sections.splice(at, 0, section);
      return { ...d, sections };
    });
    setExpanded((e) => {
      const next: Record<number, boolean> = {};
      for (const [k, v] of Object.entries(e)) next[Number(k) >= at ? Number(k) + 1 : Number(k)] = v;
      next[at] = true;
      return next;
    });
    setSelection({ type: "section", index: at });
    setDialog(null);
  };

  /* ---------- Current selection ---------- */

  const section = selection.type === "section" || selection.type === "item" ? doc.sections[selection.index] : undefined;
  const item = selection.type === "item" ? section?.items.find((i) => i.id === selection.itemId) : undefined;

  // If a selection disappears (deleted, moved), fall back to the site settings.
  useEffect(() => {
    if ((selection.type === "section" && !section) || (selection.type === "item" && !item)) setSelection({ type: "site" });
  }, [selection, section, item]);

  const visible = doc.sections.filter((s) => s.visible);
  const numbers = sectionNumbers(visible);
  const featured = (() => {
    const [sid, iid] = doc.site.featured.ref.split("/");
    const s = doc.sections.find((x) => x.id === sid);
    const it = s?.items.find((x) => x.id === iid);
    return s && it ? { section: s, item: it } : null;
  })();

  /* ---------- Preview ---------- */

  const preview = (() => {
    if (item && section && previewMode !== "home") {
      if (previewMode === "page" && hasDetailPages(section.kind)) {
        return <ItemDetail section={section} item={item} />;
      }
      const index = section.items.filter((i) => !i.hideFromList).findIndex((i) => i.id === item.id);
      return (
        <div className="preview-stage">
          {section.kind === "experience" && <ExperienceCard section={section} item={item} side="start" />}
          {section.kind === "projects" && (
            <div className="projects__grid preview-stage__tiles">
              <ProjectTile section={section} item={item} index={Math.max(0, index)} />
            </div>
          )}
          {section.kind === "inquiries" && (
            <div className="inquiries__links">
              <InquiryLink item={item} />
            </div>
          )}
          {section.kind === "play" && <SectionView section={{ ...section, items: [item] }} site={doc.site} />}
          {doc.site.featured.ref === `${section.id}/${item.id}` && (
            <div className="preview-stage__featured">
              <p className="annotation">As the featured card</p>
              <FeaturedCard section={section} item={item} label={doc.site.featured.label} />
            </div>
          )}
        </div>
      );
    }
    if (section && selection.type === "section" && previewMode !== "home") {
      return <SectionView section={section} number={numbers.get(section.id)} site={doc.site} />;
    }
    return (
      <>
        <Intro site={doc.site} sections={visible} featured={featured} />
        {visible.map((s) => (
          <SectionView key={`${s.id}`} section={s} number={numbers.get(s.id)} site={doc.site} />
        ))}
      </>
    );
  })();

  const previewTabs: { key: typeof previewMode; label: string }[] =
    item && section
      ? [
          { key: "card", label: "Card" },
          ...(hasDetailPages(section.kind) ? [{ key: "page" as const, label: "Page" }] : []),
          { key: "home", label: "Whole site" },
        ]
      : section
        ? [
            { key: "card", label: "Section" },
            { key: "home", label: "Whole site" },
          ]
        : [];

  /* ---------- Render ---------- */

  return (
    <div className="admin">
      <header className="topbar">
        <div className="topbar__brand">
          <span className="topbar__mono">{doc.site.monogram}</span>
          <span>Site editor</span>
        </div>
        <div className="topbar__status" aria-live="polite">
          {save.status === "saving" && "Saving…"}
          {save.status === "error" && <span className="field__error">{save.message}</span>}
          {save.status !== "saving" && save.status !== "error" && (dirty ? "Unsaved changes" : save.status === "saved" ? `Saved at ${save.at}` : "All changes saved")}
        </div>
        <div className="topbar__actions">
          <a className="btn btn--ghost" href="/" target="_blank" rel="noreferrer">
            View site ↗
          </a>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={!dirty}
            onClick={() => confirm("Throw away all unsaved changes?") && setDoc(JSON.parse(savedJson))}
          >
            Discard
          </button>
          <button type="button" className="btn btn--primary" disabled={!dirty || save.status === "saving"} onClick={persist}>
            Save <kbd>⌘S</kbd>
          </button>
          <form
            action={logout}
            onSubmit={(e) => {
              if (dirty && !confirm("Sign out and lose your unsaved changes?")) e.preventDefault();
            }}
          >
            <button type="submit" className="btn btn--ghost">
              Sign out
            </button>
          </form>
        </div>
      </header>

      {save.status === "error" && save.issues && save.issues.length > 0 && (
        <div className="issues">
          {save.issues.map((i, k) => (
            <p key={k}>
              <code>{i.path}</code> {i.message}
            </p>
          ))}
        </div>
      )}

      <div className="workspace">
        <nav className="sidebar" aria-label="Editor">
          <div className="sidebar__group">
            <button type="button" className="nav-item" aria-current={selection.type === "site"} onClick={() => setSelection({ type: "site" })}>
              Name and intro
            </button>
            <button type="button" className="nav-item" aria-current={selection.type === "theme"} onClick={() => setSelection({ type: "theme" })}>
              Theme
            </button>
            <button type="button" className="nav-item" aria-current={selection.type === "foreground"} onClick={() => setSelection({ type: "foreground" })}>
              Foreground layers
            </button>
          </div>

          <div className="sidebar__group">
            <div className="sidebar__label">
              <span>Sections</span>
              <button type="button" className="link-btn" onClick={() => setDialog({ type: "section" })}>
                + Section
              </button>
            </div>
            {doc.sections.map((s, si) => {
              const open = expanded[si] ?? false;
              return (
                <div key={`${s.id}-${si}`} className={`tree ${s.visible ? "" : "tree--hidden"}`}>
                  <div className="tree__row">
                    <button type="button" className="tree__caret" onClick={() => setExpanded((e) => ({ ...e, [si]: !open }))} aria-label={open ? "Collapse" : "Expand"}>
                      {open ? "▾" : "▸"}
                    </button>
                    <button
                      type="button"
                      className="nav-item nav-item--section"
                      aria-current={selection.type === "section" && selection.index === si}
                      onClick={() => {
                        setSelection({ type: "section", index: si });
                        setExpanded((e) => ({ ...e, [si]: true }));
                        setPreviewMode("card");
                      }}
                    >
                      {s.title}
                      <span className="nav-item__meta">{SECTION_KIND_INFO[s.kind].label.split(" ")[0].toLowerCase()}</span>
                    </button>
                  </div>
                  {open && (
                    <div className="tree__children">
                      {s.items.map((it, ii) => (
                        <div key={it.id} className="tree__item">
                          <button
                            type="button"
                            className={`nav-item nav-item--card ${it.visible ? "" : "nav-item--muted"}`}
                            aria-current={selection.type === "item" && selection.itemId === it.id}
                            onClick={() => {
                              setSelection({ type: "item", index: si, itemId: it.id });
                              if (previewMode === "home") setPreviewMode("card");
                            }}
                          >
                            {it.title}
                            {!it.visible && <span className="nav-item__meta">hidden</span>}
                            {it.visible && it.hideFromList && <span className="nav-item__meta">off list</span>}
                          </button>
                          <span className="tree__tools">
                            <button type="button" onClick={() => moveItem(si, it.id, -1)} disabled={ii === 0} aria-label={`Move ${it.title} up`}>
                              ↑
                            </button>
                            <button type="button" onClick={() => moveItem(si, it.id, 1)} disabled={ii === s.items.length - 1} aria-label={`Move ${it.title} down`}>
                              ↓
                            </button>
                          </span>
                        </div>
                      ))}
                      <button type="button" className="link-btn tree__add" onClick={() => setDialog({ type: "card", index: si })}>
                        + New {SECTION_KIND_INFO[s.kind].cardNoun}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="btn btn--primary sidebar__create"
            onClick={() => setDialog({ type: "card", index: selection.type === "section" || selection.type === "item" ? selection.index : 0 })}
          >
            + New card
          </button>
        </nav>

        <main className="main">
          {selection.type === "site" && <SiteEditor doc={doc} onChange={(patch) => setDoc((d) => ({ ...d, site: { ...d.site, ...patch } }))} />}
          {selection.type === "foreground" && (
            <ForegroundEditor
              foreground={doc.theme.foreground}
              onChange={(foreground) => setDoc((d) => ({ ...d, theme: { ...d.theme, foreground } }))}
            />
          )}
          {selection.type === "theme" && <ThemeEditor theme={doc.theme} onChange={(theme) => setDoc((d) => ({ ...d, theme }))} />}
          {selection.type === "section" && section && (
            <SectionEditor
              doc={doc}
              section={section}
              onChange={(patch) => updateSection(selection.index, patch)}
              onDelete={() => deleteSection(selection.index)}
              onMove={(d) => moveSection(selection.index, d)}
              onAddCard={() => setDialog({ type: "card", index: selection.index })}
            />
          )}
          {selection.type === "item" && section && item && (
            <ItemEditor
              key={item.id}
              section={section}
              item={item}
              onChange={(patch) => updateItem(selection.index, item.id, patch)}
              onDelete={() => deleteItem(selection.index, item.id)}
              onDuplicate={() => duplicateItem(selection.index, item.id)}
              isFeatured={doc.site.featured.ref === `${section.id}/${item.id}`}
              onFeature={() => setDoc((d) => ({ ...d, site: { ...d.site, featured: { ...d.site.featured, ref: `${section.id}/${item.id}` } } }))}
            />
          )}
        </main>

        <aside className="preview" aria-label="Live preview">
          <div className="preview__bar">
            <span className="sidebar__label">Live preview</span>
            {previewTabs.length > 0 && (
              <div className="segmented" role="group" aria-label="What to preview">
                {previewTabs.map((t) => (
                  <button key={t.key} type="button" aria-pressed={previewMode === t.key} onClick={() => setPreviewMode(t.key)}>
                    {t.label}
                  </button>
                ))}
              </div>
            )}
            <DeviceSwitch device={device} onChange={setDevice} />
          </div>
          <div className="preview__viewport">
            <ScaledPreview theme={doc.theme} device={device}>
              {preview}
            </ScaledPreview>
          </div>
        </aside>
      </div>

      {dialog?.type === "section" && <NewSectionDialog onClose={() => setDialog(null)} onCreate={createSection} />}
      {dialog?.type === "card" && (
        <NewCardDialog doc={doc} initialSectionIndex={dialog.index} onClose={() => setDialog(null)} onCreate={createItem} />
      )}
    </div>
  );
}
