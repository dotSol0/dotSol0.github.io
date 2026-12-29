import Link from "next/link";
import { withBase } from "@/lib/paths";
import type { Item, Section, Site } from "@/lib/schema";
import { Artwork } from "./Artwork";
import { ArrowUpRight, AtmosphericForeground } from "./Icons";

export function SiteNav({ site, sections }: { site: Site; sections: Section[] }) {
  const links = sections.filter((s) => s.showInNav && s.navLabel.trim());
  return (
    <nav className="nav" aria-label="Sections">
      <Link href="/" className="nav__monogram" aria-label={`${site.fullName || site.nickname}, home`}>
        {site.monogram}
      </Link>
      {links.length > 0 && (
        <div className="nav__links">
          {links.map((s) => (
            <a key={s.id} href={withBase(`/#${s.id}`)}>
              {s.navLabel}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}

export function FeaturedCard({
  section,
  item,
  label,
}: {
  section: Section;
  item: Item;
  label: string;
}) {
  return (
    <Link href={`/${section.id}/${item.slug}`} className="featured">
      <Artwork src={item.image} alt={item.title} className="featured__art" />
      <span className="featured__caption">
        <span className="featured__identity">
          {label && <span className="annotation annotation--as-typed">{label}</span>}
          <span className="featured__title">{item.title}</span>
        </span>
        <ArrowUpRight size="lg" />
      </span>
    </Link>
  );
}

export function AboutBox({ text }: { text: string }) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <section className="about" aria-label="About me">
      <p className="annotation annotation--as-typed about__label">Hello!</p>
      {paragraphs.map((p, i) => (
        <p key={i} className="about__text">
          {p}
        </p>
      ))}
    </section>
  );
}

export function Intro({
  site,
  sections,
  featured,
}: {
  site: Site;
  sections: Section[];
  featured: { section: Section; item: Item } | null;
}) {
  return (
    <header className="intro wrap">
      <SiteNav site={site} sections={sections} />

      <div className="intro__body">
        <AtmosphericForeground />

        <div className="intro__lead">
          <div className="intro__name">
            {site.fullName && <p className="annotation intro__fullname">{site.fullName}</p>}
            <h1 className="intro__nickname">{site.nickname || site.fullName}</h1>
            {site.identity.length > 0 && (
              <div className="intro__identity">
                {site.identity.map((line, i) => (
                  <p key={i} className="annotation">
                    {line}
                  </p>
                ))}
              </div>
            )}
          </div>
          {site.about.trim() && <AboutBox text={site.about} />}
        </div>

        {featured && (
          <div className="stage">
            <div className="stage__sheet" aria-hidden="true" />
            <FeaturedCard section={featured.section} item={featured.item} label={site.featured.label} />
          </div>
        )}
      </div>

      {site.scrollHint && (
        <div className="scroll-marker" aria-hidden="true">
          <span className="scroll-marker__line" />
          <span className="annotation">{site.scrollHint}</span>
        </div>
      )}
    </header>
  );
}
