export interface McqOption {
  label: string;
  text: string;
}

export interface ExamRef {
  id: number;
  slug: string;
  title: string;
  school: string;
  year: number;
}

export interface ExamSummary extends ExamRef {
  difficulty: string;
  description: string;
  questionCount: number;
  passageCount: number;
  attemptedCount: number;
  correctCount: number;
}

export interface LatestAttempt {
  isCorrect: boolean;
  userAnswer: string;
  createdAt: string;
}

export interface QuestionItem {
  id: number;
  examId: number;
  passageId: number | null;
  sectionType: "idioms" | "lexico_grammar" | "rewrite" | "reading";
  subType: "mcq" | "rewrite_keyword" | "open_cloze" | "word_form";
  orderIndex: number;
  prompt: string;
  options: McqOption[] | null;
  keyword: string | null;
  rewritePrefix: string | null;
  rewriteSuffix: string | null;
  minWords: number | null;
  maxWords: number | null;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanation: string;
  tags: string[];
  difficulty: string;
  exam?: ExamRef | null;
  latestAttempt: LatestAttempt | null;
}

export interface PassageItem {
  id: number;
  examId: number;
  type: "reading_mcq" | "guided_cloze" | "open_cloze";
  title: string;
  topic: string;
  content: string;
  wordCount: number;
  sourceNote: string | null;
  exam: ExamRef | null;
  questions: QuestionItem[];
}

export interface VocabNoteItem {
  id: number;
  term: string;
  category: string;
  meaningVi: string;
  meaningEn: string | null;
  example: string;
  sourceTag: string;
  mastery: number;
  questionId: number | null;
  createdAt: string;
}

export interface SectionStat {
  total: number;
  attempted: number;
  correct: number;
  mistakes: number;
}

export interface OverviewData {
  exams: ExamSummary[];
  sectionStats: Record<string, SectionStat>;
  vocabStats: {
    total: number;
    mastered: number;
    reviewing: number;
    fresh: number;
  };
  totalQuestions: number;
  totalPassages: number;
  totalAttempts: number;
  totalMistakes: number;
}

export interface GradeFeedback {
  questionId: number;
  isCorrect: boolean;
  reason?: string;
  wordCount: number;
  keywordPresent: boolean;
  withinWordLimit: boolean;
  displayAnswer: string;
  acceptedAnswers: string[];
  explanation: string;
}
