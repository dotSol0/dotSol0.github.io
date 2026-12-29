import { NextResponse } from "next/server";
import { canEdit, LOCKED_MESSAGE } from "@/lib/auth";
import { contentSchema } from "@/lib/schema";
import { readContent, writeContent } from "@/lib/store";

export const dynamic = "force-dynamic";

/** The full document, hidden cards included: for the editor only. */
export async function GET() {
  if (!(await canEdit())) return NextResponse.json({ error: LOCKED_MESSAGE }, { status: 401 });
  return NextResponse.json(await readContent());
}

export async function PUT(request: Request) {
  if (!(await canEdit())) return NextResponse.json({ error: LOCKED_MESSAGE }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The request body isn't valid JSON." }, { status: 400 });
  }

  const parsed = contentSchema.safeParse(body);
  if (!parsed.success) {
    const issues = parsed.error.issues.slice(0, 8).map((i) => ({ path: i.path.join("."), message: i.message }));
    return NextResponse.json({ error: "Some fields need fixing before saving.", issues }, { status: 422 });
  }

  await writeContent(parsed.data);
  return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
}
