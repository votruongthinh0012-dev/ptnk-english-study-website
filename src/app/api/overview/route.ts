import { NextResponse } from "next/server";
import { db } from "@/db";
import { exams, passages, questions, vocabNotes, practiceAttempts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();

    const [allExams, allPassages, allQuestions, allVocab, allAttempts] =
      await Promise.all([
        db.select().from(exams).orderBy(desc(exams.year), exams.id),
        db.select().from(passages),
        db.select().from(questions),
        db.select().from(vocabNotes),
        db
          .select()
          .from(practiceAttempts)
          .orderBy(desc(practiceAttempts.createdAt)),
      ]);

    // Map latest attempt per question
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

    const sectionKeys = ["idioms", "lexico_grammar", "rewrite", "reading"] as const;
    const sectionStats = Object.fromEntries(
      sectionKeys.map((key) => {
        const secQuestions = allQuestions.filter((q) => q.sectionType === key);
        const attempted = secQuestions.filter((q) =>
          latestAttemptByQuestion.has(q.id)
        );
        const correct = attempted.filter(
          (q) => latestAttemptByQuestion.get(q.id)?.isCorrect
        );
        const mistakes = attempted.filter(
          (q) => !latestAttemptByQuestion.get(q.id)?.isCorrect
        );
        return [
          key,
          {
            total: secQuestions.length,
            attempted: attempted.length,
            correct: correct.length,
            mistakes: mistakes.length,
          },
        ];
      })
    );

    const examSummaries = allExams.map((exam) => {
      const qs = allQuestions.filter((q) => q.examId === exam.id);
      const ps = allPassages.filter((p) => p.examId === exam.id);
      const attempted = qs.filter((q) => latestAttemptByQuestion.has(q.id));
      const correct = attempted.filter(
        (q) => latestAttemptByQuestion.get(q.id)?.isCorrect
      );
      return {
        ...exam,
        questionCount: qs.length,
        passageCount: ps.length,
        attemptedCount: attempted.length,
        correctCount: correct.length,
      };
    });

    const vocabStats = {
      total: allVocab.length,
      mastered: allVocab.filter((v) => v.mastery === 2).length,
      reviewing: allVocab.filter((v) => v.mastery === 1).length,
      fresh: allVocab.filter((v) => v.mastery === 0).length,
    };

    const totalMistakes = Array.from(latestAttemptByQuestion.values()).filter(
      (a) => !a.isCorrect
    ).length;

    return NextResponse.json({
      exams: examSummaries,
      sectionStats,
      vocabStats,
      totalQuestions: allQuestions.length,
      totalPassages: allPassages.length,
      totalAttempts: allAttempts.length,
      totalMistakes,
    });
  } catch (err) {
    console.error("GET /api/overview error:", err);
    return NextResponse.json(
      { error: "Failed to load overview" },
      { status: 500 }
    );
  }
}
