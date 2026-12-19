"use client";

import React, { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Sparkles,
  Send,
  Type,
  Plus,
  RotateCcw,
} from "lucide-react";
import type { GradeFeedback, PassageItem, QuestionItem } from "@/types/study";

interface ReadingSplitWorkspaceProps {
  passages: PassageItem[];
  onAttemptRecorded: (questionId: number, feedback: GradeFeedback) => void;
  onOpenAddModal: () => void;
}

const TYPE_LABELS: Record<string, { label: string; color: string }> = {
  reading_mcq: {
    label: "Reading Comprehension",
    color: "bg-[#1E293B] text-white",
  },
  guided_cloze: {
    label: "Guided Cloze",
    color: "bg-[#0F766E]/12 text-[#0F766E] ring-1 ring-[#0F766E]/25",
  },
  open_cloze: {
    label: "Open Cloze",
    color: "bg-[#B45309]/12 text-[#B45309] ring-1 ring-[#B45309]/25",
  },
};

export default function ReadingSplitWorkspace({
  passages,
  onAttemptRecorded,
  onOpenAddModal,
}: ReadingSplitWorkspaceProps) {
  const [selectedPassageId, setSelectedPassageId] = useState<number>(
    passages[0]?.id ?? 0
  );
  const [fontScale, setFontScale] = useState<"sm" | "md" | "lg">("md");
  const [activeBlankNum, setActiveBlankNum] = useState<number | null>(null);
  const [openClozeDrafts, setOpenClozeDrafts] = useState<Record<number, string>>(
    {}
  );
  const [feedbackMap, setFeedbackMap] = useState<Record<number, GradeFeedback>>(
    {}
  );
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  const activePassage =
    passages.find((p) => p.id === selectedPassageId) ?? passages[0] ?? null;

  if (!activePassage) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
        <BookOpen className="mx-auto mb-3 h-10 w-10 text-[#94A3B8]" />
        <h3 className="font-serif text-xl font-semibold text-[#1E293B]">
          Chưa có bài đọc nào
        </h3>
        <p className="mt-1 text-sm text-[#64748B]">
          Hãy thêm bài đọc mới hoặc kiểm tra bộ lọc đề thi.
        </p>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#1E293B] px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Thêm bài đọc mới
        </button>
      </div>
    );
  }

  function getQuestionFeedback(q: QuestionItem): GradeFeedback | null {
    if (feedbackMap[q.id]) return feedbackMap[q.id];
    if (q.latestAttempt) {
      return {
        questionId: q.id,
        isCorrect: q.latestAttempt.isCorrect,
        wordCount: 1,
        keywordPresent: true,
        withinWordLimit: true,
        displayAnswer: q.displayAnswer,
        acceptedAnswers: q.acceptedAnswers,
        explanation: q.explanation,
      };
    }
    return null;
  }

  async function handleSubmitAnswer(q: QuestionItem, userAnswer: string) {
    if (!userAnswer.trim() || submittingId === q.id) return;
    setSubmittingId(q.id);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: q.id,
          userAnswer: userAnswer.trim(),
        }),
      });
      if (res.ok) {
        const fb: GradeFeedback = await res.json();
        setFeedbackMap((prev) => ({ ...prev, [q.id]: fb }));
        onAttemptRecorded(q.id, fb);
      }
    } finally {
      setSubmittingId(null);
    }
  }

  function focusQuestion(orderIndex: number) {
    setActiveBlankNum(orderIndex);
    const el = document.getElementById(`reading-q-${orderIndex}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  // Render passage paragraphs with interactive [51] / [61] inline chips
  function renderPassageContent(text: string) {
    const paragraphs = text.split(/\n\s*\n/);
    const sizeClass =
      fontScale === "sm"
        ? "text-[15px] leading-[1.75]"
        : fontScale === "lg"
        ? "text-[19px] leading-[1.85]"
        : "text-[17px] leading-[1.8]";

    return paragraphs.map((para, pIdx) => {
      const parts = para.split(/(\[\d+\])/g);
      return (
        <p
          key={pIdx}
          className={`mb-4 font-serif text-[#1E293B] last:mb-0 ${sizeClass}`}
        >
          {parts.map((part, idx) => {
            const match = part.match(/^\[(\d+)\]$/);
            if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;

            const num = Number(match[1]);
            const linkedQ = activePassage.questions.find(
              (q) => q.orderIndex === num
            );
            const fb = linkedQ ? getQuestionFeedback(linkedQ) : null;
            const isActive = activeBlankNum === num;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => focusQuestion(num)}
                className={`mx-1 inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-bold transition ${
                  fb
                    ? fb.isCorrect
                      ? "bg-[#0F766E]/15 text-[#0F766E] ring-1 ring-[#0F766E]/40"
                      : "bg-[#BE123C]/15 text-[#BE123C] ring-1 ring-[#BE123C]/40"
                    : isActive
                    ? "bg-[#1E293B] text-white"
                    : "bg-[#F4F1EA] text-[#1E293B] ring-1 ring-[#CBD5E1] hover:bg-[#1E293B] hover:text-white"
                }`}
              >
                <span>[{num}]</span>
                {fb && (
                  <span className="max-w-[110px] truncate font-sans text-[11px] font-semibold">
                    {fb.displayAnswer.replace(/^[A-D]\.\s*/, "")}
                  </span>
                )}
              </button>
            );
          })}
        </p>
      );
    });
  }

  const answeredCount = activePassage.questions.filter(
    (q) => getQuestionFeedback(q) !== null
  ).length;
  const correctCount = activePassage.questions.filter(
    (q) => getQuestionFeedback(q)?.isCorrect
  ).length;

  return (
    <div className="space-y-4">
      {/* Passage Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {passages.map((p) => {
            const selected = p.id === activePassage.id;
            const badge = TYPE_LABELS[p.type] ?? TYPE_LABELS.reading_mcq;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPassageId(p.id);
                  setActiveBlankNum(null);
                }}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                  selected
                    ? "border-[#1E293B] bg-[#1E293B] text-white shadow-sm"
                    : "border-[#E2E8F0] bg-[#FAF8F5] text-[#334155] hover:border-[#94A3B8] hover:bg-white"
                }`}
              >
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    selected ? "bg-white/20 text-white" : badge.color
                  }`}
                >
                  {p.type === "reading_mcq"
                    ? "Reading"
                    : p.type === "guided_cloze"
                    ? "Guided"
                    : "Open"}
                </span>
                <span className="max-w-[200px] truncate">{p.title}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#0F766E]/50 bg-[#0F766E]/5 px-3 py-2 text-xs font-semibold text-[#0F766E] transition hover:bg-[#0F766E]/10"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm bài đọc
        </button>
      </div>

      {/* Dual-Pane Reading Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left Pane: Passage */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-7 lg:sticky lg:top-20 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                    (TYPE_LABELS[activePassage.type] ?? TYPE_LABELS.reading_mcq)
                      .color
                  }`}
                >
                  {
                    (TYPE_LABELS[activePassage.type] ?? TYPE_LABELS.reading_mcq)
                      .label
                  }
                </span>
                <span className="rounded-md bg-[#F4F1EA] px-2 py-0.5 text-xs font-medium text-[#475569]">
                  {activePassage.topic}
                </span>
                {activePassage.exam && (
                  <span className="font-mono text-xs text-[#64748B]">
                    {activePassage.exam.school} · {activePassage.exam.year}
                  </span>
                )}
              </div>
              <h2 className="font-serif text-xl font-bold text-[#1E293B] sm:text-2xl">
                {activePassage.title}
              </h2>
              {activePassage.sourceNote && (
                <p className="mt-1 text-xs text-[#64748B]">
                  {activePassage.sourceNote} · ~{activePassage.wordCount} từ
                </p>
              )}
            </div>

            {/* Font size switcher */}
            <div className="flex items-center gap-1 rounded-lg bg-[#F4F1EA] p-1">
              <Type className="ml-1.5 mr-1 h-3.5 w-3.5 text-[#64748B]" />
              {(["sm", "md", "lg"] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontScale(sz)}
                  className={`rounded px-2 py-0.5 text-xs font-semibold transition ${
                    fontScale === sz
                      ? "bg-white text-[#1E293B] shadow-xs"
                      : "text-[#64748B] hover:text-[#1E293B]"
                  }`}
                >
                  {sz === "sm" ? "Nhỏ" : sz === "md" ? "Vừa" : "Lớn"}
                </button>
              ))}
            </div>
          </div>

          <div className="passage-scroll max-h-[68vh] overflow-y-auto pr-2">
            {renderPassageContent(activePassage.content)}
          </div>
        </section>

        {/* Right Pane: Questions */}
        <section className="space-y-3.5 lg:col-span-5">
          <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Tiến độ bài đọc
              </p>
              <p className="text-sm font-bold text-[#1E293B]">
                {activePassage.questions.length === 0
                  ? "Bài đọc tự thêm (chưa có câu hỏi)"
                  : `${correctCount}/${activePassage.questions.length} câu đúng (${answeredCount} đã làm)`}
              </p>
            </div>
            {answeredCount > 0 && (
              <span className="rounded-lg bg-[#0F766E]/10 px-2.5 py-1 font-mono text-xs font-bold text-[#0F766E]">
                {Math.round(
                  (correctCount / Math.max(activePassage.questions.length, 1)) *
                    100
                )}
                %
              </span>
            )}
          </div>

          {activePassage.questions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-6 text-center text-sm text-[#64748B]">
              Bạn có thể dùng thanh đọc bên trái để đọc báo chí/tài liệu tiếng Anh, hoặc thêm câu hỏi gắn với bài đọc này.
            </div>
          ) : (
            activePassage.questions.map((q) => {
              const fb = getQuestionFeedback(q);
              const draft =
                openClozeDrafts[q.id] ?? q.latestAttempt?.userAnswer ?? "";
              const isFocused = activeBlankNum === q.orderIndex;

              return (
                <div
                  key={q.id}
                  id={`reading-q-${q.orderIndex}`}
                  className={`rounded-xl border bg-white p-4 transition-all ${
                    isFocused
                      ? "border-[#1E293B] ring-2 ring-[#1E293B]/10"
                      : fb
                      ? fb.isCorrect
                        ? "border-[#0F766E]/35"
                        : "border-[#BE123C]/35"
                      : "border-[#E2E8F0]"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded bg-[#1E293B] px-2 py-0.5 font-mono text-xs font-bold text-white">
                      Q{q.orderIndex}
                    </span>
                    {fb && (
                      <button
                        type="button"
                        onClick={() => {
                          setFeedbackMap((prev) => {
                            const copy = { ...prev };
                            delete copy[q.id];
                            return copy;
                          });
                          setOpenClozeDrafts((prev) => ({
                            ...prev,
                            [q.id]: "",
                          }));
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#1E293B]"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Làm lại
                      </button>
                    )}
                  </div>

                  <p className="mb-3 text-sm leading-relaxed font-medium text-[#1E293B]">
                    {q.prompt}
                  </p>

                  {/* MCQ (Guided Cloze or Reading Comprehension) */}
                  {q.subType === "mcq" && q.options && (
                    <div className="space-y-1.5">
                      {q.options.map((opt) => {
                        const isRight =
                          fb &&
                          q.acceptedAnswers.some(
                            (a) => a.toUpperCase() === opt.label.toUpperCase()
                          );
                        const chosen =
                          fb &&
                          q.latestAttempt?.userAnswer?.toUpperCase() ===
                            opt.label.toUpperCase();
                        const isWrongChosen = fb && chosen && !fb.isCorrect;

                        return (
                          <button
                            key={opt.label}
                            type="button"
                            disabled={submittingId === q.id}
                            onClick={() => handleSubmitAnswer(q, opt.label)}
                            className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition ${
                              isRight
                                ? "border-[#0F766E] bg-[#0F766E]/8 font-semibold text-[#0F766E]"
                                : isWrongChosen
                                ? "border-[#BE123C] bg-[#BE123C]/8 font-semibold text-[#BE123C]"
                                : "border-[#E2E8F0] bg-[#FAF8F5]/60 text-[#334155] hover:border-[#94A3B8] hover:bg-white"
                            }`}
                          >
                            <span
                              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold ${
                                isRight
                                  ? "bg-[#0F766E] text-white"
                                  : isWrongChosen
                                  ? "bg-[#BE123C] text-white"
                                  : "bg-white text-[#475569] ring-1 ring-[#CBD5E1]"
                              }`}
                            >
                              {opt.label}
                            </span>
                            <span className="leading-snug">{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Open Cloze */}
                  {q.subType === "open_cloze" && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmitAnswer(q, draft);
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) =>
                          setOpenClozeDrafts((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder="Điền 1 từ duy nhất..."
                        className="flex-1 rounded-lg border border-[#CBD5E1] bg-[#FAF8F5] px-3 py-1.5 font-mono text-sm text-[#1E293B] outline-none focus:border-[#0F766E] focus:bg-white"
                      />
                      <button
                        type="submit"
                        disabled={submittingId === q.id || !draft.trim()}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F172A] disabled:opacity-40"
                      >
                        <Send className="h-3 w-3" />
                        Chấm
                      </button>
                    </form>
                  )}

                  {/* Explanation */}
                  {fb && (
                    <div
                      className={`mt-3 rounded-lg border p-3 text-xs ${
                        fb.isCorrect
                          ? "border-[#0F766E]/25 bg-[#0F766E]/5"
                          : "border-[#BE123C]/25 bg-[#BE123C]/5"
                      }`}
                    >
                      <div className="mb-1 flex items-center gap-1.5 font-bold">
                        {fb.isCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-[#0F766E]" />
                            <span className="text-[#0F766E]">Chính xác!</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-[#BE123C]" />
                            <span className="text-[#BE123C]">
                              Đáp án:{" "}
                              <span className="font-mono text-[#0F766E]">
                                {fb.displayAnswer}
                              </span>
                            </span>
                          </>
                        )}
                      </div>
                      <div className="flex items-start gap-1.5 leading-relaxed text-[#334155]">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                        <span>{fb.explanation}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
