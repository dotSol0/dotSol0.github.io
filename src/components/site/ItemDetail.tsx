/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { formatDay, formatMonth, formatRange, pad2, paragraphs } from "@/lib/format";
import { withBase } from "@/lib/paths";
import type { Item, Section } from "@/lib/schema";
import { Artwork } from "./Artwork";
import { ArrowUpRight } from "./Icons";

function Prose({ text }: { text: string }) {
  return (
    <>
      {paragraphs(text).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </>
  );
}

/**
 * A card's own page: summary, photo, description, features, timeline and a
 * running log of updates. Parts with nothing in them are left out.
 */
export function ItemDetail({ section, item }: { section: Section; item: Item }) {
  const tenure = formatRange(item);
  const updates = [...item.updates].sort((a, b) => b.date.localeCompare(a.date));
  const timeline = [...item.timeline].sort((a, b) => a.date.localeCompare(b.date));
  const links = [...(item.url ? [{ id: "primary", label: "Visit", url: item.url }] : []), ...item.links].filter(
    (l) => l.url,
  );

  return (
    <article className="detail">
      <div className="detail__head wrap">
        <Link href={`/#${section.id}`} className="annotation detail__back">
          ← {section.title}
        </Link>
        <h1 className="detail__title">{item.title}</h1>
        <div className="detail__meta">
          {item.subtitle && <span className="detail__subtitle">{item.subtitle}</span>}
          {tenure && <span className="annotation">{tenure}</span>}
        </div>
        {item.tags.length > 0 && (
          <ul className="detail__tags">
            {item.tags.map((t) => (
              <li key={t} className="annotation">
                {t}
              </li>
            ))}
          </ul>
        )}
        {item.summary && <p className="detail__summary">{item.summary}</p>}
      </div>

      {(item.image || section.kind === "projects") && (
        <div className="detail__hero wrap">
          <div className="detail__plane">
            <Artwork src={item.image} alt={item.title} />
          </div>
        </div>
      )}

      <div className="detail__body wrap">
        <div className="detail__main">
          {item.description && (
            <section className="detail__block">
              <h2 className="detail__label annotation">Overview</h2>
              <div className="prose">
                <Prose text={item.description} />
              </div>
            </section>
          )}

          {item.features.length > 0 && (
            <section className="detail__block">
              <h2 className="detail__label annotation">Features</h2>
              <ol className="features">
                {item.features.map((f, i) => (
                  <li key={f.id} className="feature">
                    <span className="annotation">{pad2(i + 1)}</span>
                    <div>
                      <h3 className="feature__title">{f.title}</h3>
                      {f.detail && (
                        <div className="prose prose--small">
                          <Prose text={f.detail} />
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {updates.length > 0 && (
            <section className="detail__block">
              <h2 className="detail__label annotation">Updates</h2>
              <div className="updates">
                {updates.map((u) => (
                  <article key={u.id} className="update" id={`update-${u.id}`}>
                    <time className="annotation" dateTime={u.date}>
                      {formatDay(u.date)}
                    </time>
                    <h3 className="update__title">{u.title}</h3>
                    {u.image && <img className="update__image" src={withBase(u.image)} alt="" loading="lazy" />}
                    <div className="prose prose--small">
                      <Prose text={u.body} />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>

        {(timeline.length > 0 || links.length > 0) && (
          <aside className="detail__side">
            {timeline.length > 0 && (
              <section className="detail__block">
                <h2 className="detail__label annotation">Timeline</h2>
                <ol className="timeline">
                  {timeline.map((m) => (
                    <li key={m.id} className="timeline__entry">
                      <span className="annotation">{formatMonth(m.date)}</span>
                      <h3 className="timeline__title">{m.title}</h3>
                      {m.detail && <p className="timeline__detail">{m.detail}</p>}
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {links.length > 0 && (
              <section className="detail__block">
                <h2 className="detail__label annotation">Links</h2>
                <ul className="detail__links">
                  {links.map((l) => (
                    <li key={l.id}>
                      <a className="contact-link" href={withBase(l.url)} target="_blank" rel="noopener noreferrer">
                        {l.label || l.url}
                        <ArrowUpRight size="link" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        )}
      </div>
    </article>
  );
}
