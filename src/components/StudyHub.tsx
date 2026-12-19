"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  PenLine,
  BookMarked,
  Layers,
  Plus,
  Search,
  AlertTriangle,
  Clock,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  Filter,
} from "lucide-react";
import type {
  GradeFeedback,
  OverviewData,
  PassageItem,
  QuestionItem,
  VocabNoteItem,
} from "@/types/study";
import PracticeQuestionCard from "./PracticeQuestionCard";
import ReadingSplitWorkspace from "./ReadingSplitWorkspace";
import VocabNotebookView from "./VocabNotebookView";
import AddContentModal, { AddTab, VocabPrefill } from "./AddContentModal";

type ActiveTab =
  | "overview"
  | "idioms"
  | "lexico_grammar"
  | "rewrite"
  | "reading"
  | "vocab";

export default function StudyHub() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [passages, setPassages] = useState<PassageItem[]>([]);
  const [vocab, setVocab] = useState<VocabNoteItem[]>([]);

  // Filters
  const [examFilter, setExamFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<AddTab>("vocab");
  const [vocabPrefill, setVocabPrefill] = useState<VocabPrefill | null>(null);

  // Study Stopwatch / PTNK 150m Timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const fetchAllData = useCallback(async () => {
    try {
      const [ovRes, qRes, pRes, vRes] = await Promise.all([
        fetch("/api/overview"),
        fetch("/api/questions"),
        fetch("/api/passages"),
        fetch("/api/vocab"),
      ]);

      if (ovRes.ok) setOverview(await ovRes.json());
      if (qRes.ok) {
        const d = await qRes.json();
        setQuestions(d.questions ?? []);
      }
      if (pRes.ok) {
        const d = await pRes.json();
        setPassages(d.passages ?? []);
      }
      if (vRes.ok) {
        const d = await vRes.json();
        setVocab(d.vocab ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  function handleAttemptRecorded(questionId: number, feedback: GradeFeedback) {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              latestAttempt: {
                isCorrect: feedback.isCorrect,
                userAnswer: feedback.displayAnswer,
                createdAt: new Date().toISOString(),
              },
            }
          : q
      )
    );
    // Refresh overview metrics silently
    fetch("/api/overview")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setOverview(d);
      });
  }

  function openAddModal(tab: AddTab, prefill: VocabPrefill | null = null) {
    setModalTab(tab);
    setVocabPrefill(prefill);
    setModalOpen(true);
  }

  async function handleCycleMastery(id: number, nextMastery: number) {
    const res = await fetch("/api/vocab", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, mastery: nextMastery }),
    });
    if (res.ok) {
      setVocab((prev) =>
        prev.map((v) => (v.id === id ? { ...v, mastery: nextMastery } : v))
      );
      fetch("/api/overview")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setOverview(d);
        });
    }
  }

  async function handleDeleteVocab(id: number) {
    const res = await fetch(`/api/vocab?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setVocab((prev) => prev.filter((v) => v.id !== id));
      fetch("/api/overview")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setOverview(d);
        });
    }
  }

  const filteredQuestions = questions.filter((q) => {
    if (
      (activeTab === "idioms" ||
        activeTab === "lexico_grammar" ||
        activeTab === "rewrite") &&
      q.sectionType !== activeTab
    ) {
      return false;
    }
    if (examFilter !== "all" && q.exam?.slug !== examFilter) return false;
    if (difficultyFilter !== "all" && q.difficulty !== difficultyFilter)
      return false;
    if (onlyMistakes && (!q.latestAttempt || q.latestAttempt.isCorrect))
      return false;
    if (searchQuery.trim()) {
      const s = searchQuery.trim().toLowerCase();
      const hay = `${q.prompt} ${q.keyword ?? ""} ${q.displayAnswer} ${q.explanation} ${(q.tags || []).join(" ")}`.toLowerCase();
      if (!hay.includes(s)) return false;
    }
    return true;
  });

  const filteredPassages =
    examFilter === "all"
      ? passages
      : passages.filter((p) => p.exam?.slug === examFilter);

  const navItems: {
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: "overview",
      label: "Tổng quan",
      icon: <GraduationCap className="h-4 w-4" />,
    },
    {
      id: "idioms",
      label: "Idioms & Phrasal",
      icon: <Sparkles className="h-4 w-4" />,
      badge: overview?.sectionStats?.idioms?.total,
    },
    {
      id: "lexico_grammar",
      label: "Lexico-Grammar",
      icon: <Layers className="h-4 w-4" />,
      badge: overview?.sectionStats?.lexico_grammar?.total,
    },
    {
      id: "rewrite",
      label: "Rewrite Sentences",
      icon: <PenLine className="h-4 w-4" />,
      badge: overview?.sectionStats?.rewrite?.total,
    },
    {
      id: "reading",
      label: "Reading & Cloze",
      icon: <BookOpen className="h-4 w-4" />,
      badge: overview?.totalPassages,
    },
    {
      id: "vocab",
      label: "Sổ tay Từ vựng",
      icon: <BookMarked className="h-4 w-4" />,
      badge: vocab.length,
    },
  ];

  const sectionHeaders: Record<
    "idioms" | "lexico_grammar" | "rewrite",
    { title: string; subtitle: string }
  > = {
    idioms: {
      title: "Idioms, Phrasal Verbs & Collocations",
      subtitle:
        "Tổng hợp các câu bẫy thành ngữ, cụm động từ và kết hợp từ học thuật trích từ đề PTNK 2025–2026 & Sở TP.HCM.",
    },
    lexico_grammar: {
      title: "Lexico-Grammar & Word Formation",
      subtitle:
        "Luyện cấu trúc phân loại cao: Thức giả định (Subjunctive), Đảo ngữ (Inversion), Mệnh đề quan hệ phức và Biến đổi từ loại.",
    },
    rewrite: {
      title: "Sentence Transformation (Idioms & Phrasal Verbs)",
      subtitle:
        "Viết lại câu dùng Key Word giữ nguyên dạng, kết hợp Idioms, Phrasal Verbs và Đảo ngữ chuẩn PTNK (3–8/10 từ).",
    },
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E293B]">
      {/* Sticky Academic Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E293B] text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-lg leading-tight font-bold tracking-tight text-[#1E293B]">
                PTNK English Prep Studio
              </h1>
              <p className="text-[11px] font-medium text-[#64748B]">
                Chuyên Anh Phổ Thông Năng Khiếu · LHP · Olympic 30/4
              </p>
            </div>
          </div>

          {/* Timer + Add CTA */}
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 sm:flex">
              <Clock className="h-3.5 w-3.5 text-[#64748B]" />
              <span className="font-mono text-xs font-bold text-[#1E293B]">
                {formatTimer(elapsedSeconds)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="rounded p-1 text-[#475569] hover:bg-[#F4F1EA] hover:text-[#1E293B]"
                title={timerRunning ? "Tạm dừng đồng hồ" : "Bấm giờ luyện đề"}
              >
                {timerRunning ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
              </button>
              {elapsedSeconds > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setElapsedSeconds(0);
                  }}
                  className="rounded p-1 text-[#64748B] hover:bg-[#F4F1EA]"
                  title="Đặt lại đồng hồ"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                openAddModal(
                  activeTab === "reading"
                    ? "passage"
                    : activeTab === "vocab"
                    ? "vocab"
                    : "question"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#0D625B]"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm Từ & Tài liệu</span>
            </button>
          </div>
        </div>

        {/* Horizontal Tab Bar */}
        <div className="mx-auto max-w-7xl overflow-x-auto px-4 sm:px-6">
          <nav className="flex gap-1 pb-2">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#1E293B] text-white shadow-xs"
                      : "text-[#475569] hover:bg-[#F4F1EA] hover:text-[#1E293B]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {typeof item.badge === "number" && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#E2E8F0]/70 text-[#475569]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {loading ? (
          <div className="space-y-4">
            <div className="h-36 animate-pulse rounded-2xl bg-[#E2E8F0]/60" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="h-40 animate-pulse rounded-xl bg-[#E2E8F0]/60" />
              <div className="h-40 animate-pulse rounded-xl bg-[#E2E8F0]/60" />
              <div className="h-40 animate-pulse rounded-xl bg-[#E2E8F0]/60" />
            </div>
          </div>
        ) : (
          <>
            {/* =======================
                TAB 1: OVERVIEW DASHBOARD
               ======================= */}
            {activeTab === "overview" && overview && (
              <div className="space-y-8">
                {/* Editorial Hero Banner */}
                <section className="rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-xs sm:p-8">
                  <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div className="max-w-2xl space-y-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E]/10 px-3 py-1 text-xs font-bold text-[#0F766E]">
                        <Sparkles className="h-3.5 w-3.5" />
                        Bộ đề thực chiến 2024 – 2026 · Chuẩn cấu trúc PTNK 150 phút
                      </span>
                      <h2 className="font-serif text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
                        Luyện Chuyên Anh PTNK & Trường Top
                      </h2>
                      <p className="text-sm leading-relaxed text-[#475569]">
                        Hệ thống hóa các mảng điểm phân loại cao nhất trong đề Chuyên Anh Phổ Thông Năng Khiếu, Sở TP.HCM (Lê Hồng Phong, Trần Đại Nghĩa) và Olympic 30/4. Chấm tự động, đếm từ Key Word Transformation và lưu trữ sổ tay từ vựng riêng của bạn.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[440px] lg:grid-cols-2">
                      <div className="rounded-xl bg-[#FAF8F5] p-3.5 ring-1 ring-[#E2E8F0]">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Tổng câu hỏi
                        </p>
                        <p className="mt-1 font-mono text-2xl font-bold text-[#1E293B]">
                          {overview.totalQuestions}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FAF8F5] p-3.5 ring-1 ring-[#E2E8F0]">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Bài đọc & Cloze
                        </p>
                        <p className="mt-1 font-mono text-2xl font-bold text-[#1E293B]">
                          {overview.totalPassages}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FAF8F5] p-3.5 ring-1 ring-[#E2E8F0]">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Vốn từ đã lưu
                        </p>
                        <p className="mt-1 font-mono text-2xl font-bold text-[#0F766E]">
                          {overview.vocabStats.total}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FAF8F5] p-3.5 ring-1 ring-[#E2E8F0]">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Cần ôn lại
                        </p>
                        <p className="mt-1 font-mono text-2xl font-bold text-[#BE123C]">
                          {overview.totalMistakes}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 4 Core Skill Modules */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-bold text-[#1E293B]">
                      4 Chuyên đề Trọng tâm
                    </h3>
                    {overview.totalMistakes > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setOnlyMistakes(true);
                          setActiveTab("rewrite");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE123C]/10 px-3 py-1.5 text-xs font-semibold text-[#BE123C] hover:bg-[#BE123C]/15"
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Ôn lại {overview.totalMistakes} câu làm sai
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      {
                        tab: "idioms" as ActiveTab,
                        title: "Idioms & Phrasal Verbs",
                        desc: "Thành ngữ C1–C2, cụm động từ & collocation hay bẫy trong PTNK.",
                        stat: overview.sectionStats.idioms,
                        accent: "border-t-[#B45309]",
                      },
                      {
                        tab: "lexico_grammar" as ActiveTab,
                        title: "Lexico-Grammar",
                        desc: "Subjunctive, Đảo ngữ, Word Formation & Mệnh đề quan hệ phức.",
                        stat: overview.sectionStats.lexico_grammar,
                        accent: "border-t-[#1E293B]",
                      },
                      {
                        tab: "rewrite" as ActiveTab,
                        title: "Rewrite Sentences",
                        desc: "Key Word Transformation kết hợp Idioms, Phrasal Verbs & Đảo ngữ.",
                        stat: overview.sectionStats.rewrite,
                        accent: "border-t-[#0F766E]",
                      },
                      {
                        tab: "reading" as ActiveTab,
                        title: "Reading & Cloze",
                        desc: "Giao diện đọc song song: Guided Cloze, Open Cloze & Reading MCQ.",
                        stat: overview.sectionStats.reading,
                        accent: "border-t-[#0369A1]",
                      },
                    ].map((card) => {
                      const pct =
                        card.stat && card.stat.attempted > 0
                          ? Math.round(
                              (card.stat.correct / card.stat.attempted) * 100
                            )
                          : 0;
                      return (
                        <button
                          key={card.tab}
                          type="button"
                          onClick={() => setActiveTab(card.tab)}
                          className={`group flex flex-col justify-between rounded-xl border border-t-4 border-[#E2E8F0] ${card.accent} bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-md`}
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-xs font-bold text-[#64748B]">
                                {card.stat?.total ?? 0} câu
                              </span>
                              <ArrowRight className="h-4 w-4 text-[#94A3B8] transition group-hover:translate-x-0.5 group-hover:text-[#1E293B]" />
                            </div>
                            <h4 className="mt-2 font-serif text-lg font-bold text-[#1E293B]">
                              {card.title}
                            </h4>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                              {card.desc}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#F1F5F9]">
                            <div className="flex items-center justify-between text-[11px] font-semibold text-[#475569]">
                              <span>
                                Đã làm: {card.stat?.attempted ?? 0}/
                                {card.stat?.total ?? 0}
                              </span>
                              <span className="text-[#0F766E]">
                                {pct}% đúng
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                              <div
                                className="h-full rounded-full bg-[#0F766E] transition-all"
                                style={{
                                  width: `${
                                    card.stat?.total
                                      ? Math.round(
                                          ((card.stat.correct ?? 0) /
                                            card.stat.total) *
                                            100
                                        )
                                      : 0
                                  }%`,
                                }}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Curated Exam Archive */}
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-xl font-bold text-[#1E293B]">
                      Kho Đề Thi Tuyển Chọn (PTNK & Trường Top)
                    </h3>
                    <button
                      type="button"
                      onClick={() => openAddModal("question")}
                      className="text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      + Tự thêm đề / câu hỏi mới
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {overview.exams.map((exam) => (
                      <div
                        key={exam.id}
                        className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[#CBD5E1]"
                      >
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="rounded-md bg-[#1E293B]/8 px-2.5 py-0.5 text-xs font-bold text-[#1E293B]">
                              {exam.school}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-semibold text-[#64748B]">
                                {exam.year}
                              </span>
                              <span className="rounded bg-[#B45309]/12 px-2 py-0.5 font-mono text-[11px] font-bold text-[#B45309]">
                                {exam.difficulty}
                              </span>
                            </div>
                          </div>
                          <h4 className="font-serif text-base font-bold text-[#1E293B]">
                            {exam.title}
                          </h4>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                            {exam.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
                          <span className="text-xs font-medium text-[#475569]">
                            {exam.questionCount} câu · {exam.passageCount} bài đọc
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setExamFilter(exam.slug);
                              setOnlyMistakes(false);
                              setActiveTab(
                                exam.slug === "ptnk-2025" ||
                                  exam.slug === "ptnk-2026"
                                  ? "idioms"
                                  : "rewrite"
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1E293B] ring-1 ring-[#E2E8F0] hover:bg-[#1E293B] hover:text-white"
                          >
                            Luyện đề này
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* =======================
                TAB 2, 3, 4: PRACTICE SECTIONS
               ======================= */}
            {(activeTab === "idioms" ||
              activeTab === "lexico_grammar" ||
              activeTab === "rewrite") && (
              <div className="space-y-5">
                {/* Section Header */}
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-[#1E293B] sm:text-2xl">
                      {sectionHeaders[activeTab].title}
                    </h2>
                    <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
                      {sectionHeaders[activeTab].subtitle}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E]/10 px-3 py-1.5 font-mono text-xs font-bold text-[#0F766E]">
                      <CheckCircle2 className="h-4 w-4" />
                      {
                        filteredQuestions.filter(
                          (q) => q.latestAttempt?.isCorrect
                        ).length
                      }
                      /{filteredQuestions.length} hoàn thành
                    </span>
                  </div>
                </div>

                {/* Filter Bar */}
                <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B]">
                    <Filter className="h-3.5 w-3.5" />
                    <span>Lọc:</span>
                  </div>

                  <select
                    value={examFilter}
                    onChange={(e) => setExamFilter(e.target.value)}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1E293B] outline-none focus:border-[#0F766E]"
                  >
                    <option value="all">Tất cả nguồn đề</option>
                    {overview?.exams.map((ex) => (
                      <option key={ex.slug} value={ex.slug}>
                        {ex.school} ({ex.year})
                      </option>
                    ))}
                  </select>

                  <select
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1E293B] outline-none focus:border-[#0F766E]"
                  >
                    <option value="all">Mọi độ khó</option>
                    <option value="B2+">B2+</option>
                    <option value="C1">C1</option>
                    <option value="C1+">C1+</option>
                    <option value="C2">C2</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setOnlyMistakes((m) => !m)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      onlyMistakes
                        ? "bg-[#BE123C] text-white"
                        : "border border-[#E2E8F0] bg-[#FAF8F5] text-[#475569] hover:text-[#1E293B]"
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Chỉ câu làm sai
                  </button>

                  <div className="relative min-w-[200px] flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm từ khóa, cấu trúc, tag..."
                      className="w-full rounded-lg border border-[#E2E8F0] bg-[#FAF8F5] py-1.5 pr-3 pl-8 text-xs text-[#1E293B] outline-none focus:border-[#0F766E] focus:bg-white"
                    />
                  </div>
                </div>

                {/* Question List */}
                {filteredQuestions.length === 0 ? (
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
                    <p className="font-serif text-lg font-semibold text-[#1E293B]">
                      Không có câu hỏi nào khớp bộ lọc hiện tại
                    </p>
                    <p className="mt-1 text-sm text-[#64748B]">
                      Thử chọn &ldquo;Tất cả nguồn đề&rdquo; hoặc tắt bộ lọc câu sai.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setExamFilter("all");
                        setDifficultyFilter("all");
                        setOnlyMistakes(false);
                        setSearchQuery("");
                      }}
                      className="mt-4 rounded-lg bg-[#1E293B] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Đặt lại bộ lọc
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredQuestions.map((q, idx) => (
                      <PracticeQuestionCard
                        key={q.id}
                        question={q}
                        indexNumber={idx + 1}
                        onAttemptRecorded={handleAttemptRecorded}
                        onSaveToVocab={(prefill) =>
                          openAddModal("vocab", prefill)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* =======================
                TAB 5: READING & CLOZE SPLIT-PANE
               ======================= */}
            {activeTab === "reading" && (
              <ReadingSplitWorkspace
                passages={filteredPassages}
                onAttemptRecorded={handleAttemptRecorded}
                onOpenAddModal={() => openAddModal("passage")}
              />
            )}

            {/* =======================
                TAB 6: VOCABULARY & IDIOMS NOTEBOOK
               ======================= */}
            {activeTab === "vocab" && (
              <VocabNotebookView
                vocab={vocab}
                onCycleMastery={handleCycleMastery}
                onDeleteVocab={handleDeleteVocab}
                onOpenAddVocab={() => openAddModal("vocab")}
              />
            )}
          </>
        )}
      </main>

      {/* Add Content Modal */}
      <AddContentModal
        open={modalOpen}
        initialTab={modalTab}
        vocabPrefill={vocabPrefill}
        exams={overview?.exams ?? []}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          fetchAllData();
        }}
      />
    </div>
  );
}
