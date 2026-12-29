import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/site/Intro";
import { ItemDetail } from "@/components/site/ItemDetail";
import { InquiriesSection } from "@/components/site/Sections";
import { ThemedPage } from "@/components/site/ThemedPage";
import { hasDetailPages } from "@/lib/defaults";
import { findItem, readContent, visibleSections } from "@/lib/store";

type Params = Promise<{ section: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { section, slug } = await params;
  const found = findItem(await readContent(), section, slug);
  if (!found) return {};
  return { title: found.item.title, description: found.item.summary || found.item.subtitle };
}

export default async function ItemPage({ params }: { params: Params }) {
  const { section, slug } = await params;
  const doc = await readContent();
  const found = findItem(doc, section, slug);
  if (!found || !hasDetailPages(found.section.kind)) notFound();

  const sections = visibleSections(doc);
  const contact = sections.find((s) => s.kind === "inquiries");

  return (
    <ThemedPage theme={doc.theme} className="site--detail">
      <div className="wrap detail__nav">
        <SiteNav site={doc.site} sections={sections} />
      </div>
      <main>
        <ItemDetail section={found.section} item={found.item} />
      </main>
      {contact && <InquiriesSection section={contact} site={doc.site} />}
    </ThemedPage>
  );
}
