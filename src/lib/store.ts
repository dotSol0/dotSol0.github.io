import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { connection } from "next/server";
import { contentSchema, type Content, type Item, type Section } from "./schema";

/**
 * Content lives in data/content.json and uploaded photos in data/uploads/.
 * This is the only module that touches them, so moving to a database or a
 * blob store later means changing these functions and nothing else.
 */

const DATA_DIR = path.join(process.cwd(), "data");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

export async function readContent(): Promise<Content> {
  // With a server, read the file on every visit so saved edits show at once.
  // The static export has no visits, so it reads the file while building.
  if (process.env.STATIC_EXPORT !== "1") await connection();
  const raw = await fs.readFile(CONTENT_FILE, "utf8");
  return contentSchema.parse(JSON.parse(raw));
}

/** Writes through a temp file and a rename so a crash never leaves half a file. */
export async function writeContent(doc: Content): Promise<void> {
  const tmp = `${CONTENT_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(doc, null, 2) + "\n", "utf8");
  await fs.rename(tmp, CONTENT_FILE);
}

export function visibleSections(doc: Content): Section[] {
  return doc.sections.filter((s) => s.visible);
}

export function findItem(doc: Content, sectionId: string, slug: string): { section: Section; item: Item } | null {
  const section = doc.sections.find((s) => s.id === sectionId && s.visible);
  const item = section?.items.find((i) => i.slug === slug && i.visible);
  return section && item ? { section, item } : null;
}

export function featuredItem(doc: Content): { section: Section; item: Item } | null {
  const [sectionId, itemId] = doc.site.featured.ref.split("/");
  const section = doc.sections.find((s) => s.id === sectionId && s.visible);
  const item = section?.items.find((i) => i.id === itemId && i.visible);
  return section && item ? { section, item } : null;
}
