"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SECTION_KIND_INFO } from "@/lib/defaults";
import { SECTION_KINDS, type Content, type SectionKind } from "@/lib/schema";

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onCancel={onClose}>
      <header className="dialog__head">
        <h2>{title}</h2>
        <button type="button" className="dialog__close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}

/** Small drawings of each layout, so the choice is visual. */
function KindSketch({ kind }: { kind: SectionKind }) {
  switch (kind) {
    case "experience":
      return (
        <svg viewBox="0 0 120 72" aria-hidden="true">
          <rect x="4" y="6" width="76" height="16" rx="1" />
          <rect x="40" y="28" width="76" height="16" rx="1" />
          <rect x="4" y="50" width="76" height="16" rx="1" />
        </svg>
      );
    case "projects":
      return (
        <svg viewBox="0 0 120 72" aria-hidden="true">
          <rect x="6" y="8" width="32" height="22" rx="1" transform="rotate(-3 22 19)" />
          <rect x="44" y="14" width="32" height="22" rx="1" transform="rotate(3 60 25)" />
          <rect x="82" y="8" width="32" height="22" rx="1" transform="rotate(-3 98 19)" />
          <rect x="6" y="42" width="32" height="22" rx="1" transform="rotate(3 22 53)" />
          <rect x="44" y="48" width="32" height="20" rx="1" transform="rotate(-3 60 58)" />
          <rect x="82" y="42" width="32" height="22" rx="1" transform="rotate(3 98 53)" />
        </svg>
      );
    case "inquiries":
      return (
        <svg viewBox="0 0 120 72" aria-hidden="true">
          <line x1="4" y1="10" x2="116" y2="10" />
          <text x="4" y="46" fontSize="22" fontStyle="italic" fontFamily="serif">
            Hello
          </text>
          <line x1="78" y1="40" x2="94" y2="40" />
          <line x1="100" y1="40" x2="116" y2="40" />
        </svg>
      );
    case "play":
      return (
        <svg viewBox="0 0 120 72" aria-hidden="true">
          <rect x="4" y="6" width="112" height="60" rx="2" />
          <text x="12" y="26" fontSize="14" fontStyle="italic" fontFamily="serif">
            Play
          </text>
          <text x="10" y="62" fontSize="8">
            +
          </text>
          <text x="105" y="62" fontSize="8">
            +
          </text>
        </svg>
      );
  }
}

export function NewSectionDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (kind: SectionKind, title: string) => void;
}) {
  const [kind, setKind] = useState<SectionKind>("projects");
  const [title, setTitle] = useState("");
  return (
    <Dialog title="New section" onClose={onClose}>
      <form
        className="dialog__body"
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) onCreate(kind, title.trim());
        }}
      >
        <p className="field__hint">A section is a category on the page. Pick how its cards are laid out.</p>
        <div className="kinds">
          {SECTION_KINDS.map((k) => (
            <button key={k} type="button" className="kind" aria-pressed={kind === k} onClick={() => setKind(k)}>
              <KindSketch kind={k} />
              <span className="kind__label">{SECTION_KIND_INFO[k].label}</span>
              <span className="field__hint">{SECTION_KIND_INFO[k].description}</span>
            </button>
          ))}
        </div>
        <label className="field field--wide">
          <span className="field__label">Heading</span>
          <input
            className="input"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={kind === "projects" ? "Research" : kind === "experience" ? "Leadership" : "Elsewhere"}
          />
        </label>
        <footer className="dialog__foot">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={!title.trim()}>
            Create section
          </button>
        </footer>
      </form>
    </Dialog>
  );
}

export function NewCardDialog({
  doc,
  initialSectionIndex,
  onClose,
  onCreate,
}: {
  doc: Content;
  initialSectionIndex: number;
  onClose: () => void;
  onCreate: (sectionIndex: number, title: string, copyFromId: string | null) => void;
}) {
  const [sectionIndex, setSectionIndex] = useState(Math.max(0, initialSectionIndex));
  const [title, setTitle] = useState("");
  const [copyFrom, setCopyFrom] = useState("");
  const section = doc.sections[sectionIndex];
  const info = section ? SECTION_KIND_INFO[section.kind] : null;

  if (!section || !info) {
    return (
      <Dialog title="New card" onClose={onClose}>
        <div className="dialog__body">
          <p>Create a section first: cards live inside sections.</p>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title={`New ${info.cardNoun}`} onClose={onClose}>
      <form
        className="dialog__body"
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) onCreate(sectionIndex, title.trim(), copyFrom || null);
        }}
      >
        <div className="field field--wide">
          <span className="field__label">Category</span>
          <div className="category-pick">
            {doc.sections.map((s, i) => (
              <button
                key={`${s.id}-${i}`}
                type="button"
                className="category"
                aria-pressed={i === sectionIndex}
                onClick={() => {
                  setSectionIndex(i);
                  setCopyFrom("");
                }}
              >
                <KindSketch kind={s.kind} />
                <span className="kind__label">{s.title}</span>
                <span className="field__hint">{s.items.length} cards</span>
              </button>
            ))}
          </div>
        </div>
        <label className="field field--wide">
          <span className="field__label">
            {section.kind === "experience" ? "Organization" : section.kind === "inquiries" ? "Link label" : "Name"}
          </span>
          <input
            className="input"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={section.kind === "experience" ? "Company or team" : section.kind === "inquiries" ? "LinkedIn" : "Project name"}
          />
        </label>
        {section.items.length > 0 && (
          <label className="field field--wide">
            <span className="field__label">Start from</span>
            <select className="input" value={copyFrom} onChange={(e) => setCopyFrom(e.target.value)}>
              <option value="">A blank card</option>
              {section.items.map((i) => (
                <option key={i.id} value={i.id}>
                  A copy of {i.title}
                </option>
              ))}
            </select>
          </label>
        )}
        <footer className="dialog__foot">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={!title.trim()}>
            Create {info.cardNoun}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
