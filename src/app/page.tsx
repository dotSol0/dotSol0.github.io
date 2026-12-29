import { Intro } from "@/components/site/Intro";
import { SectionView, sectionNumbers } from "@/components/site/Sections";
import { ThemedPage } from "@/components/site/ThemedPage";
import { featuredItem, readContent, visibleSections } from "@/lib/store";

export default async function Home() {
  const doc = await readContent();
  const sections = visibleSections(doc);
  const numbers = sectionNumbers(sections);

  return (
    <ThemedPage theme={doc.theme}>
      <Intro site={doc.site} sections={sections} featured={featuredItem(doc)} />
      <main>
        {sections.map((s) => (
          <SectionView key={s.id} section={s} number={numbers.get(s.id)} site={doc.site} />
        ))}
      </main>
    </ThemedPage>
  );
}
