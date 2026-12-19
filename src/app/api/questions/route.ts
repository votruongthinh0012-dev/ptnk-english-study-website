import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { exams, questions, practiceAttempts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();

    const { searchParams } = new URL(req.url);
    const sectionType = searchParams.get("sectionType") || "all";
    const examSlug = searchParams.get("examSlug") || "all";
    const tag = searchParams.get("tag") || "all";
    const difficulty = searchParams.get("difficulty") || "all";
    const onlyMistakes = searchParams.get("onlyMistakes") === "true";
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const [allExams, allQuestions, allAttempts] = await Promise.all([
      db.select().from(exams),
      db.select().from(questions).orderBy(questions.examId, questions.orderIndex, questions.id),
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

    const filtered = allQuestions
      .map((q) => {
        const exam = examById.get(q.examId);
        const latestAttempt = latestAttemptByQuestion.get(q.id) ?? null;
        return {
          ...q,
          exam: exam
            ? {
                id: exam.id,
                slug: exam.slug,
                title: exam.title,
                school: exam.school,
                year: exam.year,
              }
            : null,
          latestAttempt,
        };
      })
      .filter((q) => {
        if (sectionType !== "all" && q.sectionType !== sectionType) return false;
        if (examSlug !== "all" && q.exam?.slug !== examSlug) return false;
        if (difficulty !== "all" && q.difficulty !== difficulty) return false;
        if (tag !== "all" && !(q.tags || []).includes(tag)) return false;
        if (onlyMistakes) {
          if (!q.latestAttempt || q.latestAttempt.isCorrect) return false;
        }
        if (search) {
          const hay = [
            q.prompt,
            q.keyword || "",
            q.displayAnswer,
            q.explanation,
            ...(q.tags || []),
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

    return NextResponse.json({ questions: filtered });
  } catch (err) {
    console.error("GET /api/questions error:", err);
    return NextResponse.json(
      { error: "Failed to load questions" },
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
      sectionType,
      subType,
      prompt,
      options = null,
      keyword = null,
      rewritePrefix = null,
      rewriteSuffix = null,
      minWords = null,
      maxWords = null,
      acceptedAnswers,
      displayAnswer,
      explanation = "",
      tags = [],
      difficulty = "C1",
      passageId = null,
    } = body;

    if (!sectionType || !subType || !prompt || !displayAnswer) {
      return NextResponse.json(
        { error: "Thiếu thông tin bắt buộc (loại bài, đề bài hoặc đáp án)." },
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

    const examId = targetExam[0].id;
    const existingQs = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.examId, examId));

    const cleanAccepted: string[] = Array.isArray(acceptedAnswers)
      ? acceptedAnswers.map((s: string) => s.trim()).filter(Boolean)
      : [String(displayAnswer).trim()];

    const [created] = await db
      .insert(questions)
      .values({
        examId,
        passageId,
        sectionType,
        subType,
        orderIndex: existingQs.length + 1,
        prompt: prompt.trim(),
        options,
        keyword: keyword ? String(keyword).trim().toUpperCase() : null,
        rewritePrefix: rewritePrefix ? String(rewritePrefix).trim() : null,
        rewriteSuffix: rewriteSuffix ? String(rewriteSuffix).trim() : null,
        minWords: minWords ? Number(minWords) : null,
        maxWords: maxWords ? Number(maxWords) : null,
        acceptedAnswers: cleanAccepted.length > 0 ? cleanAccepted : [displayAnswer.trim()],
        displayAnswer: displayAnswer.trim(),
        explanation:
          explanation.trim() ||
          "Câu hỏi tự thêm vào ngân hàng ôn luyện chuyên Anh PTNK.",
        tags: Array.isArray(tags) && tags.length > 0 ? tags : ["Tự thêm"],
        difficulty,
      })
      .returning();

    return NextResponse.json({ question: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/questions error:", err);
    return NextResponse.json(
      { error: "Failed to create question" },
      { status: 500 }
    );
  }
}
