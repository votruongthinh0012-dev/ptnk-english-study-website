import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { vocabNotes } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || "all";
    const mastery = searchParams.get("mastery") || "all";
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const all = await db
      .select()
      .from(vocabNotes)
      .orderBy(desc(vocabNotes.createdAt), desc(vocabNotes.id));

    const filtered = all.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (mastery !== "all" && item.mastery !== Number(mastery)) return false;
      if (search) {
        const hay = [
          item.term,
          item.meaningVi,
          item.meaningEn || "",
          item.example,
          item.sourceTag,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return NextResponse.json({ vocab: filtered });
  } catch (err) {
    console.error("GET /api/vocab error:", err);
    return NextResponse.json(
      { error: "Failed to load vocabulary notes" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const {
      term,
      category = "Idiom",
      meaningVi,
      meaningEn = "",
      example,
      sourceTag = "Tự thêm",
      questionId = null,
    } = body;

    if (!term || !meaningVi || !example) {
      return NextResponse.json(
        { error: "Vui lòng điền từ/cụm từ, nghĩa tiếng Việt và câu ví dụ." },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(vocabNotes)
      .values({
        term: term.trim(),
        category,
        meaningVi: meaningVi.trim(),
        meaningEn: meaningEn ? meaningEn.trim() : null,
        example: example.trim(),
        sourceTag: sourceTag.trim() || "Tự thêm",
        mastery: 0,
        questionId: questionId ? Number(questionId) : null,
      })
      .returning();

    return NextResponse.json({ vocab: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/vocab error:", err);
    return NextResponse.json(
      { error: "Failed to add vocabulary note" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, mastery, meaningVi, example, term, category, sourceTag } = body;
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const updateFields: Record<string, unknown> = {};
    if (typeof mastery === "number") updateFields.mastery = mastery;
    if (typeof meaningVi === "string") updateFields.meaningVi = meaningVi.trim();
    if (typeof example === "string") updateFields.example = example.trim();
    if (typeof term === "string") updateFields.term = term.trim();
    if (typeof category === "string") updateFields.category = category;
    if (typeof sourceTag === "string") updateFields.sourceTag = sourceTag.trim();

    const [updated] = await db
      .update(vocabNotes)
      .set(updateFields)
      .where(eq(vocabNotes.id, Number(id)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ vocab: updated });
  } catch (err) {
    console.error("PATCH /api/vocab error:", err);
    return NextResponse.json(
      { error: "Failed to update vocabulary note" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await db.delete(vocabNotes).where(eq(vocabNotes.id, Number(id)));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/vocab error:", err);
    return NextResponse.json(
      { error: "Failed to delete vocabulary note" },
      { status: 500 }
    );
  }
}
