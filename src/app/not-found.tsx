import Link from "next/link";
import { ThemedPage } from "@/components/site/ThemedPage";
import { readContent } from "@/lib/store";

export default async function NotFound() {
  const doc = await readContent();
  return (
    <ThemedPage theme={doc.theme} className="site--detail">
      <main className="wrap not-found">
        <p className="annotation">404</p>
        <h1 className="section-heading__title">Nothing here.</h1>
        <Link href="/" className="contact-link">
          Back to the start
        </Link>
      </main>
    </ThemedPage>
  );
}
