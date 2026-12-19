"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  BookmarkPlus,
  Sparkles,
  RotateCcw,
  Send,
  AlertCircle,
} from "lucide-react";
import type { GradeFeedback, QuestionItem } from "@/types/study";
import { countWords } from "@/lib/answer-grader";

interface PracticeQuestionCardProps {
  question: QuestionItem;
  indexNumber: number;
  onAttemptRecorded: (questionId: number, feedback: GradeFeedback) => void;
  onSaveToVocab: (prefill: {
    term: string;
    category: string;
    meaningVi: string;
    example: string;
    sourceTag: string;
    questionId: number;
  }) => void;
}

export default function PracticeQuestionCard({
  question,
  indexNumber,
  onAttemptRecorded,
  onSaveToVocab,
}: PracticeQuestionCardProps) {
  const [textInput, setTextInput] = useState(
    question.latestAttempt?.userAnswer ?? ""
  );
  const [selectedOption, setSelectedOption] = useState<string>(
    question.subType === "mcq" && question.latestAttempt
      ? question.latestAttempt.userAnswer
      : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<GradeFeedback | null>(
    question.latestAttempt
      ? {
          questionId: question.id,
          isCorrect: question.latestAttempt.isCorrect,
          wordCount: countWords(question.latestAttempt.userAnswer),
          keywordPresent: true,
          withinWordLimit: true,
          displayAnswer: question.displayAnswer,
          acceptedAnswers: question.acceptedAnswers,
          explanation: question.explanation,
        }
      : null
  );
  const [savedFlag, setSavedFlag] = useState(false);

  const wordCount = countWords(textInput);
  const hasWordLimit =
    question.subType === "rewrite_keyword" &&
    typeof question.minWords === "number" &&
    typeof question.maxWords === "number";
  const withinBounds =
    !hasWordLimit ||
    (wordCount >= (question.minWords ?? 0) &&
      wordCount <= (question.maxWords ?? 99));

  const keywordMatches =
    !question.keyword ||
    question.subType !== "rewrite_keyword" ||
    textInput.toLowerCase().includes(question.keyword.toLowerCase());

  async function submitAnswer(answerValue: string) {
    if (!answerValue.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: question.id,
          userAnswer: answerValue.trim(),
        }),
      });
      if (res.ok) {
        const data: GradeFeedback = await res.json();
        setFeedback(data);
        onAttemptRecorded(question.id, data);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleMcqClick(label: string) {
    setSelectedOption(label);
    submitAnswer(label);
  }

  function handleRetry() {
    setFeedback(null);
    setSelectedOption("");
    setTextInput("");
  }

  function handleQuickSave() {
    const guessedCategory =
      question.sectionType === "idioms"
        ? question.tags.includes("Phrasal Verb")
          ? "Phrasal Verb"
          : "Idiom"
        : question.sectionType === "rewrite"
        ? "Structure"
        : "Collocation";

    const cleanTerm =
      question.subType === "mcq"
        ? question.displayAnswer.replace(/^[A-D]\.\s*/, "")
        : question.displayAnswer;

    onSaveToVocab({
      term: cleanTerm,
      category: guessedCategory,
      meaningVi: question.explanation.slice(0, 140),
      example: question.prompt,
      sourceTag: question.exam
        ? `${question.exam.school} ${question.exam.year}`
        : "PTNK",
      questionId: question.id,
    });
    setSavedFlag(true);
  }

  return (
    <article
      className={`rounded-xl border bg-white p-5 transition-all sm:p-6 ${
        feedback
          ? feedback.isCorrect
            ? "border-[#0F766E]/35 shadow-sm"
            : "border-[#BE123C]/35 shadow-sm"
          : "border-[#E2E8F0] hover:border-[#CBD5E1]"
      }`}
    >
      {/* Top Meta Row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[#1E293B] px-2 font-mono text-xs font-semibold text-white">
            #{indexNumber}
          </span>
          {question.exam && (
            <span className="rounded-md bg-[#F4F1EA] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
              {question.exam.school} · {question.exam.year}
            </span>
          )}
          <span className="rounded-md border border-[#E2E8F0] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#64748B]">
            {question.difficulty}
          </span>
          {(question.tags || []).slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-[#0F766E]/8 px-2 py-0.5 text-[11px] font-medium text-[#0F766E]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {feedback && (
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#64748B] transition hover:bg-[#F4F1EA] hover:text-[#1E293B]"
              title="Làm lại câu này"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Làm lại
            </button>
          )}
        </div>
      </div>

      {/* Prompt */}
      <p className="mb-4 text-[16px] leading-relaxed font-medium text-[#1E293B]">
        {question.prompt}
      </p>

      {/* MCQ Options */}
      {question.subType === "mcq" && question.options && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {question.options.map((opt) => {
            const isSelected = selectedOption === opt.label;
            const isRightAnswer =
              feedback &&
              question.acceptedAnswers.some(
                (a) => a.toUpperCase() === opt.label.toUpperCase()
              );
            const isWrongSelected =
              feedback && isSelected && !feedback.isCorrect;

            return (
              <button
                key={opt.label}
                type="button"
                disabled={submitting}
                onClick={() => handleMcqClick(opt.label)}
                className={`flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-all ${
                  isRightAnswer
                    ? "border-[#0F766E] bg-[#0F766E]/8 text-[#0F766E] ring-1 ring-[#0F766E]/30"
                    : isWrongSelected
                    ? "border-[#BE123C] bg-[#BE123C]/8 text-[#BE123C] ring-1 ring-[#BE123C]/30"
                    : isSelected
                    ? "border-[#1E293B] bg-[#1E293B]/5 text-[#1E293B]"
                    : "border-[#E2E8F0] bg-[#FAF8F5]/60 text-[#334155] hover:border-[#94A3B8] hover:bg-white"
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-xs font-bold ${
                    isRightAnswer
                      ? "bg-[#0F766E] text-white"
                      : isWrongSelected
                      ? "bg-[#BE123C] text-white"
                      : "bg-white text-[#475569] ring-1 ring-[#CBD5E1]"
                  }`}
                >
                  {opt.label}
                </span>
                <span className="leading-snug font-medium">{opt.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Word Formation */}
      {question.subType === "word_form" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitAnswer(textInput);
          }}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          {question.keyword && (
            <span className="inline-flex w-fit items-center rounded-md bg-[#B45309]/10 px-2.5 py-1.5 font-mono text-xs font-bold tracking-wider text-[#B45309] ring-1 ring-[#B45309]/25">
              ROOT: {question.keyword}
            </span>
          )}
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Nhập dạng từ đúng (vd: infographics)..."
            className="flex-1 rounded-lg border border-[#CBD5E1] bg-[#FAF8F5] px-3.5 py-2 font-mono text-sm text-[#1E293B] outline-none transition focus:border-[#0F766E] focus:bg-white focus:ring-2 focus:ring-[#0F766E]/15"
          />
          <button
            type="submit"
            disabled={submitting || !textInput.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1E293B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0F172A] disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            Kiểm tra
          </button>
        </form>
      )}

      {/* Sentence Transformation (Key Word Rewrite) */}
      {question.subType === "rewrite_keyword" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitAnswer(textInput);
          }}
          className="space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FAF8F5] px-3.5 py-2.5 ring-1 ring-[#E2E8F0]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Key word:
              </span>
              <span className="rounded-md bg-[#B45309]/12 px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-[#B45309] ring-1 ring-[#B45309]/30">
                {question.keyword}
              </span>
              {hasWordLimit && (
                <span className="text-xs text-[#64748B]">
                  (Dùng {question.minWords}–{question.maxWords} từ, không biến đổi từ khóa)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {hasWordLimit && textInput.trim().length > 0 && (
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                    withinBounds
                      ? "bg-[#0F766E]/10 text-[#0F766E]"
                      : "bg-[#BE123C]/10 text-[#BE123C]"
                  }`}
                >
                  {wordCount} / {question.minWords}–{question.maxWords} từ
                </span>
              )}
              {question.keyword && textInput.trim().length > 0 && (
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                    keywordMatches
                      ? "bg-[#0F766E]/10 text-[#0F766E]"
                      : "bg-[#B45309]/10 text-[#B45309]"
                  }`}
                >
                  {keywordMatches ? "✓ Có từ khóa" : "Thiếu từ khóa"}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2 rounded-lg border border-[#CBD5E1] bg-white p-3 sm:flex-row sm:flex-wrap sm:items-center">
            {question.rewritePrefix && (
              <span className="font-serif text-[16px] text-[#334155]">
                → {question.rewritePrefix}
              </span>
            )}
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Điền phần viết lại câu tại đây..."
              className="min-w-[240px] flex-1 border-b-2 border-dashed border-[#94A3B8] bg-[#FAF8F5]/60 px-2.5 py-1.5 font-mono text-sm font-medium text-[#1E293B] outline-none transition focus:border-[#0F766E] focus:bg-white"
            />
            {question.rewriteSuffix && (
              <span className="font-serif text-[16px] text-[#334155]">
                {question.rewriteSuffix}
              </span>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="submit"
              disabled={submitting || !textInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E293B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0F172A] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "Đang chấm..." : "Chấm câu"}
            </button>
          </div>
        </form>
      )}

      {/* Feedback & Explanation */}
      {feedback && (
        <div
          className={`mt-4 rounded-lg border p-4 ${
            feedback.isCorrect
              ? "border-[#0F766E]/25 bg-[#0F766E]/5"
              : "border-[#BE123C]/25 bg-[#BE123C]/5"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              {feedback.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0F766E]" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-[#BE123C]" />
              )}
              <span
                className={`text-sm font-bold ${
                  feedback.isCorrect ? "text-[#0F766E]" : "text-[#BE123C]"
                }`}
              >
                {feedback.isCorrect ? "Chính xác!" : "Chưa chính xác"}
              </span>
              {!feedback.isCorrect && (
                <span className="text-sm text-[#334155]">
                  · Đáp án chuẩn:{" "}
                  <strong className="font-mono text-[#0F766E]">
                    {feedback.displayAnswer}
                  </strong>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleQuickSave}
              disabled={savedFlag}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                savedFlag
                  ? "bg-[#0F766E]/15 text-[#0F766E]"
                  : "bg-white text-[#1E293B] ring-1 ring-[#CBD5E1] hover:bg-[#F4F1EA]"
              }`}
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              {savedFlag ? "Đã lưu Sổ tay" : "Lưu vào Sổ tay"}
            </button>
          </div>

          {feedback.reason && !feedback.isCorrect && (
            <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#BE123C]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{feedback.reason}</span>
            </div>
          )}

          {question.subType === "rewrite_keyword" &&
            feedback.acceptedAnswers.length > 1 && (
              <p className="mt-2 text-xs text-[#475569]">
                <span className="font-semibold">Các biến thể chấp nhận:</span>{" "}
                <span className="font-mono">
                  {feedback.acceptedAnswers.join(" | ")}
                </span>
              </p>
            )}

          <div className="mt-2.5 flex items-start gap-2 text-sm leading-relaxed text-[#334155]">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
            <p>{feedback.explanation}</p>
          </div>
        </div>
      )}
    </article>
  );
}
