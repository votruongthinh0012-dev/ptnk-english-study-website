import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export interface McqOption {
  label: string;
  text: string;
}

export const exams = pgTable("exams", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  school: text("school").notNull(),
  year: integer("year").notNull(),
  difficulty: text("difficulty").notNull().default("C1"),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const passages = pgTable("passages", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id")
    .notNull()
    .references(() => exams.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // 'reading_mcq' | 'guided_cloze' | 'open_cloze'
  title: text("title").notNull(),
  topic: text("topic").notNull(),
  content: text("content").notNull(),
  wordCount: integer("word_count").notNull().default(0),
  sourceNote: text("source_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id")
    .notNull()
    .references(() => exams.id, { onDelete: "cascade" }),
  passageId: integer("passage_id").references(() => passages.id, {
    onDelete: "cascade",
  }),
  sectionType: text("section_type").notNull(), // 'idioms' | 'lexico_grammar' | 'rewrite' | 'reading'
  subType: text("sub_type").notNull(), // 'mcq' | 'rewrite_keyword' | 'open_cloze' | 'word_form'
  orderIndex: integer("order_index").notNull().default(1),
  prompt: text("prompt").notNull(),
  options: jsonb("options").$type<McqOption[] | null>().default(null),
  keyword: text("keyword"),
  rewritePrefix: text("rewrite_prefix"),
  rewriteSuffix: text("rewrite_suffix"),
  minWords: integer("min_words"),
  maxWords: integer("max_words"),
  acceptedAnswers: jsonb("accepted_answers").$type<string[]>().notNull(),
  displayAnswer: text("display_answer").notNull(),
  explanation: text("explanation").notNull(),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  difficulty: text("difficulty").notNull().default("C1"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vocabNotes = pgTable("vocab_notes", {
  id: serial("id").primaryKey(),
  term: text("term").notNull(),
  category: text("category").notNull().default("Idiom"), // 'Idiom' | 'Phrasal Verb' | 'Collocation' | 'Structure' | 'Academic Vocab'
  meaningVi: text("meaning_vi").notNull(),
  meaningEn: text("meaning_en"),
  example: text("example").notNull(),
  sourceTag: text("source_tag").notNull().default("PTNK"),
  mastery: integer("mastery").notNull().default(0), // 0 = Mới, 1 = Đang ôn, 2 = Đã thuộc
  questionId: integer("question_id").references(() => questions.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const practiceAttempts = pgTable("practice_attempts", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  userAnswer: text("user_answer").notNull(),
  isCorrect: boolean("is_correct").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
