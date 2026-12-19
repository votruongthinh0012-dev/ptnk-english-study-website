export function normalizeText(input: string): string {
  return input
    .trim()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .replace(/[.;!?]+$/g, "")
    .toLowerCase();
}

export function countWords(input: string): number {
  const cleaned = input.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export interface GradeInput {
  subType: string;
  userAnswer: string;
  acceptedAnswers: string[];
  keyword?: string | null;
  minWords?: number | null;
  maxWords?: number | null;
}

export interface GradeResult {
  isCorrect: boolean;
  reason?: string;
  wordCount: number;
  keywordPresent: boolean;
  withinWordLimit: boolean;
}

export function gradeAnswer(input: GradeInput): GradeResult {
  const raw = input.userAnswer.trim();
  const wordCount = countWords(raw);

  if (input.subType === "mcq") {
    const normalizedUser = raw.toUpperCase();
    const isCorrect = input.acceptedAnswers.some(
      (ans) => ans.trim().toUpperCase() === normalizedUser
    );
    return {
      isCorrect,
      wordCount,
      keywordPresent: true,
      withinWordLimit: true,
    };
  }

  const normalizedUser = normalizeText(raw);

  // Check keyword inclusion for rewrite_keyword
  let keywordPresent = true;
  if (input.subType === "rewrite_keyword" && input.keyword) {
    const kw = input.keyword.trim().toLowerCase();
    const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    keywordPresent = regex.test(raw) || normalizedUser.includes(kw);
  }

  // Check word count bounds if specified
  let withinWordLimit = true;
  if (
    input.subType === "rewrite_keyword" &&
    typeof input.minWords === "number" &&
    typeof input.maxWords === "number"
  ) {
    withinWordLimit = wordCount >= input.minWords && wordCount <= input.maxWords;
  }

  const matchesAccepted = input.acceptedAnswers.some((ans) => {
    const normAns = normalizeText(ans);
    if (normAns === normalizedUser) return true;
    // Also tolerate optional comma differences in rewrite answers
    const userNoComma = normalizedUser.replace(/,/g, "");
    const ansNoComma = normAns.replace(/,/g, "");
    return userNoComma === ansNoComma;
  });

  if (!keywordPresent && input.subType === "rewrite_keyword") {
    return {
      isCorrect: false,
      reason: `Câu viết lại phải giữ nguyên từ khóa "${input.keyword}".`,
      wordCount,
      keywordPresent,
      withinWordLimit,
    };
  }

  if (!withinWordLimit && input.subType === "rewrite_keyword") {
    return {
      isCorrect: false,
      reason: `Số từ hiện tại là ${wordCount} từ, nằm ngoài giới hạn ${input.minWords}–${input.maxWords} từ.`,
      wordCount,
      keywordPresent,
      withinWordLimit,
    };
  }

  return {
    isCorrect: matchesAccepted,
    reason: matchesAccepted
      ? undefined
      : "Chưa khớp đáp án chuẩn. Hãy xem phân tích cấu trúc bên dưới.",
    wordCount,
    keywordPresent,
    withinWordLimit,
  };
}
