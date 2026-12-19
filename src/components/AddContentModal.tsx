"use client";

import React, { useEffect, useState } from "react";
import { X, BookMarked, FilePlus2, FileText, CheckCircle2 } from "lucide-react";
import type { ExamSummary } from "@/types/study";

export type AddTab = "vocab" | "question" | "passage";

export interface VocabPrefill {
  term: string;
  category: string;
  meaningVi: string;
  example: string;
  sourceTag: string;
  questionId?: number;
}

interface AddContentModalProps {
  open: boolean;
  initialTab: AddTab;
  vocabPrefill: VocabPrefill | null;
  exams: ExamSummary[];
  onClose: () => void;
  onSuccess: (tab: AddTab) => void;
}

export default function AddContentModal({
  open,
  initialTab,
  vocabPrefill,
  exams,
  onClose,
  onSuccess,
}: AddContentModalProps) {
  const [tab, setTab] = useState<AddTab>(initialTab);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Vocab form state
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("Idiom");
  const [meaningVi, setMeaningVi] = useState("");
  const [meaningEn, setMeaningEn] = useState("");
  const [example, setExample] = useState("");
  const [sourceTag, setSourceTag] = useState("PTNK");

  // Question form state
  const [qExamSlug, setQExamSlug] = useState("custom-bank");
  const [qSectionType, setQSectionType] = useState<
    "idioms" | "lexico_grammar" | "rewrite"
  >("rewrite");
  const [qSubType, setQSubType] = useState<
    "mcq" | "word_form" | "rewrite_keyword"
  >("rewrite_keyword");
  const [qPrompt, setQPrompt] = useState("");
  const [qOptA, setQOptA] = useState("");
  const [qOptB, setQOptB] = useState("");
  const [qOptC, setQOptC] = useState("");
  const [qOptD, setQOptD] = useState("");
  const [qMcqCorrect, setQMcqCorrect] = useState("A");
  const [qKeyword, setQKeyword] = useState("");
  const [qPrefix, setQPrefix] = useState("");
  const [qSuffix, setQSuffix] = useState("");
  const [qMinWords, setQMinWords] = useState("3");
  const [qMaxWords, setQMaxWords] = useState("8");
  const [qAccepted, setQAccepted] = useState("");
  const [qExplanation, setQExplanation] = useState("");
  const [qDifficulty, setQDifficulty] = useState("C1+");
  const [qTags, setQTags] = useState("Idiom, Tự thêm");

  // Passage form state
  const [pExamSlug, setPExamSlug] = useState("custom-bank");
  const [pType, setPType] = useState<
    "reading_mcq" | "guided_cloze" | "open_cloze"
  >("reading_mcq");
  const [pTitle, setPTitle] = useState("");
  const [pTopic, setPTopic] = useState("Society & Science");
  const [pSourceNote, setPSourceNote] = useState("Tài liệu tự thêm");
  const [pContent, setPContent] = useState("");

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setErrorMsg("");
      setSuccessMsg("");
      if (vocabPrefill) {
        setTerm(vocabPrefill.term);
        setCategory(vocabPrefill.category);
        setMeaningVi(vocabPrefill.meaningVi);
        setExample(vocabPrefill.example);
        setSourceTag(vocabPrefill.sourceTag);
      }
    }
  }, [open, initialTab, vocabPrefill]);

  if (!open) return null;

  async function handleSubmitVocab(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          term,
          category,
          meaningVi,
          meaningEn,
          example,
          sourceTag,
          questionId: vocabPrefill?.questionId ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Không thể lưu từ vựng.");
      } else {
        setSuccessMsg("Đã lưu vào Sổ tay Từ vựng!");
        setTerm("");
        setMeaningVi("");
        setMeaningEn("");
        setExample("");
        onSuccess("vocab");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitQuestion(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      const isMcq = qSubType === "mcq";
      const options = isMcq
        ? [
            { label: "A", text: qOptA },
            { label: "B", text: qOptB },
            { label: "C", text: qOptC },
            { label: "D", text: qOptD },
          ]
        : null;

      const acceptedList = isMcq
        ? [qMcqCorrect]
        : qAccepted
            .split("|")
            .map((s) => s.trim())
            .filter(Boolean);

      const displayAnswer = isMcq
        ? `${qMcqCorrect}. ${
            options?.find((o) => o.label === qMcqCorrect)?.text ?? ""
          }`
        : acceptedList[0] ?? "";

      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examSlug: qExamSlug,
          sectionType: qSectionType,
          subType: qSubType,
          prompt: qPrompt,
          options,
          keyword: qKeyword || null,
          rewritePrefix: qSubType === "rewrite_keyword" ? qPrefix : null,
          rewriteSuffix: qSubType === "rewrite_keyword" ? qSuffix : null,
          minWords: qSubType === "rewrite_keyword" ? Number(qMinWords) : null,
          maxWords: qSubType === "rewrite_keyword" ? Number(qMaxWords) : null,
          acceptedAnswers: acceptedList,
          displayAnswer,
          explanation: qExplanation,
          difficulty: qDifficulty,
          tags: qTags
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Không thể tạo câu hỏi.");
      } else {
        setSuccessMsg("Đã thêm câu hỏi mới vào kho luyện tập!");
        setQPrompt("");
        setQAccepted("");
        setQExplanation("");
        setQKeyword("");
        setQPrefix("");
        setQSuffix("");
        onSuccess("question");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitPassage(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/passages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examSlug: pExamSlug,
          type: pType,
          title: pTitle,
          topic: pTopic,
          sourceNote: pSourceNote,
          content: pContent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Không thể lưu bài đọc.");
      } else {
        setSuccessMsg("Đã thêm bài đọc mới vào Reading Studio!");
        setPTitle("");
        setPContent("");
        onSuccess("passage");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#CBD5E1] bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-6 py-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#1E293B]">
              Nạp thêm Vốn từ & Tài liệu Chuyên Anh
            </h2>
            <p className="text-xs text-[#64748B]">
              Lưu trực tiếp vào cơ sở dữ liệu PostgreSQL để ôn luyện lâu dài
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F4F1EA] hover:text-[#1E293B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#E2E8F0] bg-[#FAF8F5] px-6 py-2.5">
          <button
            type="button"
            onClick={() => {
              setTab("vocab");
              setSuccessMsg("");
              setErrorMsg("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === "vocab"
                ? "bg-[#1E293B] text-white"
                : "text-[#475569] hover:bg-white"
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            Từ vựng & Idiom
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("question");
              setSuccessMsg("");
              setErrorMsg("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === "question"
                ? "bg-[#1E293B] text-white"
                : "text-[#475569] hover:bg-white"
            }`}
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Câu hỏi (Rewrite / MCQ)
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("passage");
              setSuccessMsg("");
              setErrorMsg("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === "passage"
                ? "bg-[#1E293B] text-white"
                : "text-[#475569] hover:bg-white"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Bài đọc / Cloze
          </button>
        </div>

        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 rounded-lg border border-[#BE123C]/30 bg-[#BE123C]/8 px-3.5 py-2.5 text-xs font-semibold text-[#BE123C]">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#0F766E]/30 bg-[#0F766E]/8 px-3.5 py-2.5 text-xs font-semibold text-[#0F766E]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: VOCAB */}
          {tab === "vocab" && (
            <form onSubmit={handleSubmitVocab} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Từ / Idiom / Cấu trúc *
                  </label>
                  <input
                    required
                    type="text"
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    placeholder="vd: throw caution to the wind"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Phân loại
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  >
                    <option value="Idiom">Idiom</option>
                    <option value="Phrasal Verb">Phrasal Verb</option>
                    <option value="Collocation">Collocation</option>
                    <option value="Structure">Structure</option>
                    <option value="Academic Vocab">Academic Vocab</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">
                  Nghĩa tiếng Việt *
                </label>
                <input
                  required
                  type="text"
                  value={meaningVi}
                  onChange={(e) => setMeaningVi(e.target.value)}
                  placeholder="vd: làm liều, bất chấp rủi ro"
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Nghĩa tiếng Anh (tuỳ chọn)
                  </label>
                  <input
                    type="text"
                    value={meaningEn}
                    onChange={(e) => setMeaningEn(e.target.value)}
                    placeholder="do something without worrying about risk"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Nguồn đề / Ghi chú
                  </label>
                  <input
                    type="text"
                    value={sourceTag}
                    onChange={(e) => setSourceTag(e.target.value)}
                    placeholder="vd: PTNK 2025 / Tự thêm"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">
                  Câu ví dụ ngữ cảnh *
                </label>
                <textarea
                  required
                  rows={2}
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                  placeholder="Having saved enough, she threw caution to the wind and started her own studio."
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#475569]"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0D625B] disabled:opacity-50"
                >
                  {saving ? "Đang lưu..." : "Lưu vào Sổ tay"}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: QUESTION */}
          {tab === "question" && (
            <form onSubmit={handleSubmitQuestion} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Mục ôn tập
                  </label>
                  <select
                    value={qSectionType}
                    onChange={(e) => {
                      const val = e.target.value as
                        | "idioms"
                        | "lexico_grammar"
                        | "rewrite";
                      setQSectionType(val);
                      if (val === "rewrite") setQSubType("rewrite_keyword");
                      else if (val === "idioms") setQSubType("mcq");
                    }}
                    className="w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-xs font-semibold outline-none"
                  >
                    <option value="rewrite">Rewrite Sentences</option>
                    <option value="idioms">Idioms & Phrasal Verbs</option>
                    <option value="lexico_grammar">Lexico-Grammar</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Dạng bài
                  </label>
                  <select
                    value={qSubType}
                    onChange={(e) =>
                      setQSubType(
                        e.target.value as "mcq" | "word_form" | "rewrite_keyword"
                      )
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-xs font-semibold outline-none"
                  >
                    <option value="rewrite_keyword">
                      Sentence Transformation (Key Word)
                    </option>
                    <option value="mcq">Trắc nghiệm A/B/C/D</option>
                    <option value="word_form">Word Formation</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Bộ đề lưu vào
                  </label>
                  <select
                    value={qExamSlug}
                    onChange={(e) => setQExamSlug(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-xs font-semibold outline-none"
                  >
                    {exams.map((ex) => (
                      <option key={ex.slug} value={ex.slug}>
                        {ex.school} ({ex.year})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">
                  Đề bài / Câu gốc *
                </label>
                <textarea
                  required
                  rows={2}
                  value={qPrompt}
                  onChange={(e) => setQPrompt(e.target.value)}
                  placeholder="vd: It was foolish of him to ignore the warning. (BETTER)"
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                />
              </div>

              {qSubType === "mcq" && (
                <div className="space-y-2 rounded-lg bg-[#FAF8F5] p-3 ring-1 ring-[#E2E8F0]">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      required
                      type="text"
                      value={qOptA}
                      onChange={(e) => setQOptA(e.target.value)}
                      placeholder="Đáp án A"
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      required
                      type="text"
                      value={qOptB}
                      onChange={(e) => setQOptB(e.target.value)}
                      placeholder="Đáp án B"
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      required
                      type="text"
                      value={qOptC}
                      onChange={(e) => setQOptC(e.target.value)}
                      placeholder="Đáp án C"
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      required
                      type="text"
                      value={qOptD}
                      onChange={(e) => setQOptD(e.target.value)}
                      placeholder="Đáp án D"
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs font-semibold text-[#334155]">
                      Đáp án đúng:
                    </span>
                    {["A", "B", "C", "D"].map((lbl) => (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => setQMcqCorrect(lbl)}
                        className={`rounded px-2.5 py-1 font-mono text-xs font-bold ${
                          qMcqCorrect === lbl
                            ? "bg-[#0F766E] text-white"
                            : "bg-white text-[#475569] ring-1 ring-[#CBD5E1]"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {qSubType === "rewrite_keyword" && (
                <div className="space-y-3 rounded-lg bg-[#FAF8F5] p-3 ring-1 ring-[#E2E8F0]">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      required
                      type="text"
                      value={qKeyword}
                      onChange={(e) => setQKeyword(e.target.value.toUpperCase())}
                      placeholder="KEY WORD (vd: TERMS)"
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-xs font-bold uppercase"
                    />
                    <input
                      type="number"
                      value={qMinWords}
                      onChange={(e) => setQMinWords(e.target.value)}
                      placeholder="Min words (3)"
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      value={qMaxWords}
                      onChange={(e) => setQMaxWords(e.target.value)}
                      placeholder="Max words (8)"
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={qPrefix}
                      onChange={(e) => setQPrefix(e.target.value)}
                      placeholder="Vế đầu gợi ý (vd: He is finding it hard to)"
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={qSuffix}
                      onChange={(e) => setQSuffix(e.target.value)}
                      placeholder="Vế sau gợi ý (vd: of his wife.)"
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              )}

              {qSubType === "word_form" && (
                <input
                  type="text"
                  value={qKeyword}
                  onChange={(e) => setQKeyword(e.target.value.toUpperCase())}
                  placeholder="Từ gốc trong ngoặc (vd: PERCEIVE)"
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-xs uppercase outline-none"
                />
              )}

              {qSubType !== "mcq" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Đáp án chuẩn (ngăn cách nhiều biến thể bằng dấu | ) *
                  </label>
                  <input
                    required
                    type="text"
                    value={qAccepted}
                    onChange={(e) => setQAccepted(e.target.value)}
                    placeholder="vd: come to terms with the passing | come to terms with the death"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-xs outline-none focus:border-[#0F766E]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Tags (cách nhau bằng dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={qTags}
                    onChange={(e) => setQTags(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Độ khó
                  </label>
                  <select
                    value={qDifficulty}
                    onChange={(e) => setQDifficulty(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs font-semibold outline-none"
                  >
                    <option value="B2+">B2+</option>
                    <option value="C1">C1</option>
                    <option value="C1+">C1+</option>
                    <option value="C2">C2</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">
                  Giải thích ngữ pháp / thành ngữ
                </label>
                <textarea
                  rows={2}
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="Ghi chú cấu trúc ẩn, nghĩa tiếng Việt..."
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#475569]"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#1E293B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0F172A] disabled:opacity-50"
                >
                  {saving ? "Đang lưu..." : "Thêm câu hỏi"}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: PASSAGE */}
          {tab === "passage" && (
            <form onSubmit={handleSubmitPassage} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Tiêu đề bài đọc *
                  </label>
                  <input
                    required
                    type="text"
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    placeholder="vd: The Paradox of Choice in Modern Media"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Loại bài đọc
                  </label>
                  <select
                    value={pType}
                    onChange={(e) =>
                      setPType(
                        e.target.value as
                          | "reading_mcq"
                          | "guided_cloze"
                          | "open_cloze"
                      )
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs font-semibold outline-none"
                  >
                    <option value="reading_mcq">Reading Comprehension</option>
                    <option value="guided_cloze">Guided Cloze</option>
                    <option value="open_cloze">Open Cloze</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Chủ đề
                  </label>
                  <input
                    type="text"
                    value={pTopic}
                    onChange={(e) => setPTopic(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Nguồn bài
                  </label>
                  <input
                    type="text"
                    value={pSourceNote}
                    onChange={(e) => setPSourceNote(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#334155]">
                    Bộ đề
                  </label>
                  <select
                    value={pExamSlug}
                    onChange={(e) => setPExamSlug(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-xs font-semibold outline-none"
                  >
                    {exams.map((ex) => (
                      <option key={ex.slug} value={ex.slug}>
                        {ex.school} ({ex.year})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#334155]">
                  Nội dung bài đọc * (Ngăn cách các đoạn bằng 1 dòng trống)
                </label>
                <textarea
                  required
                  rows={7}
                  value={pContent}
                  onChange={(e) => setPContent(e.target.value)}
                  placeholder="Dán nội dung bài báo The Guardian, BBC, hoặc đoạn văn PTNK tại đây..."
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-serif text-sm leading-relaxed outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#475569]"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#1E293B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0F172A] disabled:opacity-50"
                >
                  {saving ? "Đang lưu..." : "Lưu bài đọc"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
