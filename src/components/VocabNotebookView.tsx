"use client";

import React, { useState } from "react";
import {
  BookMarked,
  Layers,
  List,
  Plus,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Check,
} from "lucide-react";
import type { VocabNoteItem } from "@/types/study";

interface VocabNotebookViewProps {
  vocab: VocabNoteItem[];
  onCycleMastery: (id: number, nextMastery: number) => Promise<void>;
  onDeleteVocab: (id: number) => Promise<void>;
  onOpenAddVocab: () => void;
}

const CATEGORIES = [
  "all",
  "Idiom",
  "Phrasal Verb",
  "Collocation",
  "Structure",
  "Academic Vocab",
];

const MASTERY_META: Record<
  number,
  { label: string; badgeClass: string; next: number }
> = {
  0: {
    label: "Mới lưu",
    badgeClass: "bg-[#F4F1EA] text-[#475569] ring-1 ring-[#CBD5E1]",
    next: 1,
  },
  1: {
    label: "Đang ôn",
    badgeClass: "bg-[#B45309]/12 text-[#B45309] ring-1 ring-[#B45309]/30",
    next: 2,
  },
  2: {
    label: "Đã thuộc",
    badgeClass: "bg-[#0F766E]/12 text-[#0F766E] ring-1 ring-[#0F766E]/30",
    next: 0,
  },
};

export default function VocabNotebookView({
  vocab,
  onCycleMastery,
  onDeleteVocab,
  onOpenAddVocab,
}: VocabNotebookViewProps) {
  const [category, setCategory] = useState("all");
  const [masteryFilter, setMasteryFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState<"list" | "flashcard">("list");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filtered = vocab.filter((v) => {
    if (category !== "all" && v.category !== category) return false;
    if (masteryFilter !== "all" && v.mastery !== Number(masteryFilter))
      return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${v.term} ${v.meaningVi} ${v.meaningEn ?? ""} ${v.example} ${v.sourceTag}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const safeCardIndex =
    filtered.length > 0 ? Math.min(cardIndex, filtered.length - 1) : 0;
  const currentCard = filtered[safeCardIndex] ?? null;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm idiom, cụm động từ, nghĩa..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#FAF8F5] py-2 pr-3 pl-9 text-sm text-[#1E293B] outline-none focus:border-[#0F766E] focus:bg-white"
            />
          </div>

          <select
            value={masteryFilter}
            onChange={(e) => setMasteryFilter(e.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#334155] outline-none focus:border-[#0F766E]"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="0">Mới lưu</option>
            <option value="1">Đang ôn</option>
            <option value="2">Đã thuộc</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg bg-[#F4F1EA] p-1">
            <button
              type="button"
              onClick={() => setMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                mode === "list"
                  ? "bg-white text-[#1E293B] shadow-xs"
                  : "text-[#64748B] hover:text-[#1E293B]"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Danh sách
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("flashcard");
                setFlipped(false);
                setCardIndex(0);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                mode === "flashcard"
                  ? "bg-white text-[#1E293B] shadow-xs"
                  : "text-[#64748B] hover:text-[#1E293B]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Flashcard
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAddVocab}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0D625B]"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm từ / Idiom
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          const countInCat =
            cat === "all"
              ? vocab.length
              : vocab.filter((v) => v.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setCardIndex(0);
                setFlipped(false);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-[#1E293B] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#94A3B8]"
              }`}
            >
              {cat === "all" ? "Tất cả" : cat} ({countInCat})
            </button>
          );
        })}
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <BookMarked className="mx-auto mb-3 h-9 w-9 text-[#94A3B8]" />
          <p className="font-serif text-lg font-semibold text-[#1E293B]">
            Không tìm thấy mục từ vựng nào phù hợp
          </p>
          <p className="mt-1 text-sm text-[#64748B]">
            Thử đổi bộ lọc hoặc bấm &ldquo;Thêm từ / Idiom&rdquo; để nạp vốn từ mới.
          </p>
        </div>
      ) : mode === "flashcard" && currentCard ? (
        /* Flashcard Review Mode */
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>
              Thẻ {safeCardIndex + 1} / {filtered.length}
            </span>
            <span className="rounded bg-[#F4F1EA] px-2.5 py-1 text-[#475569]">
              Bấm vào thẻ để lật mặt
            </span>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            className="flex min-h-[290px] cursor-pointer flex-col justify-between rounded-2xl border border-[#CBD5E1] bg-white p-7 shadow-sm transition hover:border-[#0F766E]/50"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-[#0F766E]/10 px-2.5 py-1 text-xs font-bold text-[#0F766E]">
                {currentCard.category}
              </span>
              <span className="font-mono text-xs text-[#64748B]">
                {currentCard.sourceTag}
              </span>
            </div>

            {!flipped ? (
              <div className="my-6 text-center">
                <p className="font-serif text-2xl font-bold text-[#1E293B] sm:text-3xl">
                  {currentCard.term}
                </p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8]">
                  <RotateCw className="h-3.5 w-3.5" />
                  Nhấn để xem nghĩa & ví dụ
                </p>
              </div>
            ) : (
              <div className="my-4 space-y-3 text-center">
                <p className="text-lg font-bold text-[#0F766E]">
                  {currentCard.meaningVi}
                </p>
                {currentCard.meaningEn && (
                  <p className="text-xs italic text-[#64748B]">
                    ({currentCard.meaningEn})
                  </p>
                )}
                <div className="mx-auto max-w-lg rounded-lg bg-[#FAF8F5] p-3.5 text-sm leading-relaxed text-[#334155] ring-1 ring-[#E2E8F0]">
                  &ldquo;{currentCard.example}&rdquo;
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-2 pt-2">
              {[0, 1, 2].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCycleMastery(currentCard.id, lvl);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    currentCard.mastery === lvl
                      ? MASTERY_META[lvl].badgeClass
                      : "bg-[#FAF8F5] text-[#64748B] hover:bg-[#F4F1EA]"
                  }`}
                >
                  {currentCard.mastery === lvl && <Check className="h-3 w-3" />}
                  {MASTERY_META[lvl].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i - 1 + filtered.length) % filtered.length);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#FAF8F5]"
            >
              <ChevronLeft className="h-4 w-4" />
              Thẻ trước
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i + 1) % filtered.length);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#1E293B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F172A]"
            >
              Thẻ tiếp
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Grid List Mode */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const meta = MASTERY_META[item.mastery] ?? MASTERY_META[0];
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[#CBD5E1]"
              >
                <div>
                  <div className="mb-2.5 flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-[#1E293B]/8 px-2 py-0.5 text-[11px] font-bold text-[#1E293B]">
                        {item.category}
                      </span>
                      <span className="rounded bg-[#F4F1EA] px-2 py-0.5 font-mono text-[11px] text-[#64748B]">
                        {item.sourceTag}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onCycleMastery(item.id, meta.next)}
                        className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition ${meta.badgeClass}`}
                        title="Bấm để đổi trạng thái ghi nhớ"
                      >
                        {meta.label}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteVocab(item.id)}
                        className="rounded p-1 text-[#94A3B8] transition hover:bg-[#BE123C]/10 hover:text-[#BE123C]"
                        title="Xóa khỏi sổ tay"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-[#1E293B]">
                    {item.term}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#0F766E]">
                    {item.meaningVi}
                  </p>
                  {item.meaningEn && (
                    <p className="mt-0.5 text-xs italic text-[#64748B]">
                      {item.meaningEn}
                    </p>
                  )}
                </div>

                <p className="mt-3 rounded-lg bg-[#FAF8F5] px-3 py-2 text-xs leading-relaxed text-[#475569] ring-1 ring-[#E2E8F0]">
                  &ldquo;{item.example}&rdquo;
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
