import Link from "next/link";
import type { CSSProperties } from "react";
import { formatRange, pad2 } from "@/lib/format";
import { withBase } from "@/lib/paths";
import type { Item, Section, Site } from "@/lib/schema";
import { Artwork } from "./Artwork";
import { ArrowUpRight, OrganizationTrace } from "./Icons";

export function SectionHeading({ title, number, as: Tag = "h2" }: { title: string; number?: number; as?: "h2" | "h3" }) {
  return (
    <div className="section-heading">
      <Tag className="section-heading__title">{title}</Tag>
      {number !== undefined && <span className="annotation">{pad2(number)}</span>}
    </div>
  );
}

/* ---------- Experience ---------- */

export function ExperienceCard({ section, item, side }: { section: Section; item: Item; side: "start" | "end" }) {
  const tenure = formatRange(item);
  return (
    <div className={`chapter chapter--${side}`}>
      <Link href={`/${section.id}/${item.slug}`} className="chapter__plane">
        <OrganizationTrace trace={item.trace} />
        <h3 className="chapter__org">{item.title}</h3>
        <span className="chapter__role-group">
          {item.subtitle && <span className="chapter__role">{item.subtitle}</span>}
          {tenure && <span className="annotation">{tenure}</span>}
        </span>
      </Link>
    </div>
  );
}

function listed(section: Section): Item[] {
  return section.items.filter((i) => i.visible && !i.hideFromList);
}

export function ExperienceSection({ section, number }: { section: Section; number?: number }) {
  return (
    <section id={section.id} className="experience wrap" aria-labelledby={`${section.id}-title`}>
      <SectionHeading title={section.title} number={number} />
      <div className="experience__list">
        {listed(section).map((item, i) => (
          <ExperienceCard key={item.id} section={section} item={item} side={i % 2 === 0 ? "start" : "end"} />
        ))}
      </div>
    </section>
  );
}

/* ---------- Projects ---------- */

export function ProjectTile({ section, item, index }: { section: Section; item: Item; index: number }) {
  // Tiles lean alternately left and right, as in the design.
  const lean = { "--lean": index % 2 === 0 ? -1 : 1 } as CSSProperties;
  return (
    <Link href={`/${section.id}/${item.slug}`} className="tile" style={lean}>
      <span className="tile__frame">
        <span className="tile__plane">
          <Artwork src={item.image} alt={item.title} />
        </span>
      </span>
      <span className="tile__identity">
        <span className="tile__title-row">
          <span className="tile__title">{item.title}</span>
          <ArrowUpRight size="md" />
        </span>
        {(item.subtitle || item.dateLabel) && <span className="annotation">{item.subtitle || item.dateLabel}</span>}
      </span>
    </Link>
  );
}

export function ProjectsSection({ section, number }: { section: Section; number?: number }) {
  return (
    <section id={section.id} className="projects wrap">
      <SectionHeading title={section.title} number={number} />
      <div className="projects__grid">
        {listed(section).map((item, i) => (
          <ProjectTile key={item.id} section={section} item={item} index={i} />
        ))}
      </div>
    </section>
  );
}

/* ---------- Play ---------- */

export function PlaySection({ section, number }: { section: Section; number?: number }) {
  const pieces = listed(section);
  return (
    <section id={section.id} className="play wrap">
      <div className="play__surface">
        {section.image && <Artwork src={section.image} alt="" className="play__atmosphere" />}
        <SectionHeading title={section.title} number={number} />
        {pieces.length > 0 && (
          <ul className="play__pieces">
            {pieces.map((p) => (
              <li key={p.id}>
                <Link href={`/${section.id}/${p.slug}`}>
                  {p.title}
                  <ArrowUpRight size="link" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="play__registration" aria-hidden="true">
          <span>+</span>
          <span>+</span>
        </div>
      </div>
    </section>
  );
}

/* ---------- Inquiries ---------- */

export function InquiryLink({ item }: { item: Item }) {
  const external = /^https?:/.test(item.url);
  const body = (
    <>
      {item.title}
      <ArrowUpRight size="link" />
    </>
  );
  if (!item.url) return <span className="contact-link contact-link--pending">{body}</span>;
  return (
    <a className="contact-link" href={withBase(item.url)} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {body}
    </a>
  );
}

export function InquiriesSection({ section, site }: { section: Section; site: Site }) {
  return (
    <section id={section.id} className="inquiries wrap">
      <hr className="inquiries__rule" />
      <div className="inquiries__contact">
        <h2 className="inquiries__title">{section.title}</h2>
        <div className="inquiries__links">
          {listed(section).map((item) => (
            <InquiryLink key={item.id} item={item} />
          ))}
        </div>
      </div>
      <div className="signature">
        <span className="annotation">{site.fullName}</span>
        <span className="signature__monogram">{site.monogram}</span>
      </div>
    </section>
  );
}

/* ---------- Any section ---------- */

/** Numbers the sections 01, 02, … in page order; contact sections go unnumbered. */
export function sectionNumbers(sections: Section[]): Map<string, number> {
  const map = new Map<string, number>();
  let n = 0;
  for (const s of sections) if (s.kind !== "inquiries") map.set(s.id, ++n);
  return map;
}

export function SectionView({ section, number, site }: { section: Section; number?: number; site: Site }) {
  switch (section.kind) {
    case "experience":
      return <ExperienceSection section={section} number={number} />;
    case "projects":
      return <ProjectsSection section={section} number={number} />;
    case "play":
      return <PlaySection section={section} number={number} />;
    case "inquiries":
      return <InquiriesSection section={section} site={site} />;
  }
}
