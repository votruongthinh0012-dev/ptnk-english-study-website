import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { exams, passages, questions, practiceAttempts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();

    const { searchParams } = new URL(req.url);
    const examSlug = searchParams.get("examSlug") || "all";
    const type = searchParams.get("type") || "all";

    const [allExams, allPassages, allQuestions, allAttempts] = await Promise.all([
      db.select().from(exams),
      db.select().from(passages).orderBy(passages.id),
      db.select().from(questions).orderBy(questions.orderIndex, questions.id),
      db
        .select()
        .from(practiceAttempts)
        .orderBy(desc(practiceAttempts.createdAt)),
    ]);

    const examById = new Map(allExams.map((e) => [e.id, e]));
    const latestAttemptByQuestion = new Map<
      number,
      { isCorrect: boolean; userAnswer: string; createdAt: Date }
    >();
    for (const att of allAttempts) {
      if (!latestAttemptByQuestion.has(att.questionId)) {
        latestAttemptByQuestion.set(att.questionId, {
          isCorrect: att.isCorrect,
          userAnswer: att.userAnswer,
          createdAt: att.createdAt,
        });
      }
    }

    const enriched = allPassages
      .map((p) => {
        const exam = examById.get(p.examId);
        const linkedQuestions = allQuestions
          .filter((q) => q.passageId === p.id)
          .map((q) => ({
            ...q,
            latestAttempt: latestAttemptByQuestion.get(q.id) ?? null,
          }));
        return {
          ...p,
          exam: exam
            ? {
                id: exam.id,
                slug: exam.slug,
                title: exam.title,
                school: exam.school,
                year: exam.year,
              }
            : null,
          questions: linkedQuestions,
        };
      })
      .filter((p) => {
        if (examSlug !== "all" && p.exam?.slug !== examSlug) return false;
        if (type !== "all" && p.type !== type) return false;
        return true;
      });

    return NextResponse.json({ passages: enriched });
  } catch (err) {
    console.error("GET /api/passages error:", err);
    return NextResponse.json(
      { error: "Failed to load passages" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const {
      examSlug = "custom-bank",
      type = "reading_mcq",
      title,
      topic = "Academic Reading",
      content,
      sourceNote = "Tài liệu tự thêm",
    } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Vui lòng nhập tiêu đề và nội dung bài đọc." },
        { status: 400 }
      );
    }

    let targetExam = await db
      .select()
      .from(exams)
      .where(eq(exams.slug, examSlug))
      .limit(1);

    if (targetExam.length === 0) {
      targetExam = await db
        .select()
        .from(exams)
        .where(eq(exams.slug, "custom-bank"))
        .limit(1);
    }

    const wordCount = content.trim().split(/\s+/).length;

    const [created] = await db
      .insert(passages)
      .values({
        examId: targetExam[0].id,
        type,
        title: title.trim(),
        topic: topic.trim(),
        content: content.trim(),
        wordCount,
        sourceNote: sourceNote.trim(),
      })
      .returning();

    return NextResponse.json({ passage: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/passages error:", err);
    return NextResponse.json(
      { error: "Failed to create passage" },
      { status: 500 }
    );
  }
}
