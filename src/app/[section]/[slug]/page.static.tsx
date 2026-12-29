import { hasDetailPages } from "@/lib/defaults";
import { readContent, visibleSections } from "@/lib/store";

/** The version used by `npm run export`: one file per visible card. */
export { default, generateMetadata } from "./ItemPage";

export const dynamicParams = false;

export async function generateStaticParams() {
  return visibleSections(await readContent())
    .filter((s) => hasDetailPages(s.kind))
    .flatMap((s) => s.items.filter((i) => i.visible).map((i) => ({ section: s.id, slug: i.slug })));
}
