import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { questions, practiceAttempts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { gradeAnswer } from "@/lib/answer-grader";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { questionId, userAnswer } = body;

    if (!questionId || typeof userAnswer !== "string" || !userAnswer.trim()) {
      return NextResponse.json(
        { error: "Thiếu mã câu hỏi hoặc câu trả lời." },
        { status: 400 }
      );
    }

    const found = await db
      .select()
      .from(questions)
      .where(eq(questions.id, Number(questionId)))
      .limit(1);

    if (found.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy câu hỏi." },
        { status: 404 }
      );
    }

    const q = found[0];
    const result = gradeAnswer({
      subType: q.subType,
      userAnswer,
      acceptedAnswers: q.acceptedAnswers,
      keyword: q.keyword,
      minWords: q.minWords,
      maxWords: q.maxWords,
    });

    await db.insert(practiceAttempts).values({
      questionId: q.id,
      userAnswer: userAnswer.trim(),
      isCorrect: result.isCorrect,
    });

    return NextResponse.json({
      questionId: q.id,
      isCorrect: result.isCorrect,
      reason: result.reason,
      wordCount: result.wordCount,
      keywordPresent: result.keywordPresent,
      withinWordLimit: result.withinWordLimit,
      displayAnswer: q.displayAnswer,
      acceptedAnswers: q.acceptedAnswers,
      explanation: q.explanation,
    });
  } catch (err) {
    console.error("POST /api/attempts error:", err);
    return NextResponse.json(
      { error: "Failed to grade attempt" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const questionId = searchParams.get("questionId");
    if (questionId) {
      await db
        .delete(practiceAttempts)
        .where(eq(practiceAttempts.questionId, Number(questionId)));
    } else {
      await db.delete(practiceAttempts);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/attempts error:", err);
    return NextResponse.json(
      { error: "Failed to clear attempts" },
      { status: 500 }
    );
  }
}
