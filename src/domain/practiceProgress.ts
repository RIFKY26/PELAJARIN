import type {
  LearningUnit,
  PracticeQuestionProgress,
} from "./models";

export interface UnitPracticeStatus {
  totalQuestions: number;
  masteredCount: number;
  reviewQuestionIds: string[];
  unattemptedQuestionIds: string[];
  nextQuestionIds: string[];
  isComplete: boolean;
  actionLabel: string;
}

export function getUnitPracticeStatus(
  unit: LearningUnit,
  questionProgress: Record<string, PracticeQuestionProgress>,
): UnitPracticeStatus {
  const questions = unit.lessons.flatMap((lesson) => lesson.questions);
  const masteredCount = questions.filter(
    (question) => questionProgress[question.id]?.mastered,
  ).length;
  const reviewQuestionIds = questions
    .filter((question) => {
      const progress = questionProgress[question.id];
      return progress !== undefined && !progress.mastered;
    })
    .map((question) => question.id);
  const unattemptedQuestionIds = questions
    .filter((question) => !questionProgress[question.id])
    .map((question) => question.id);
  const nextQuestionIds =
    reviewQuestionIds.length > 0 ? reviewQuestionIds : unattemptedQuestionIds;
  const isComplete = questions.length > 0 && masteredCount === questions.length;
  const actionLabel =
    reviewQuestionIds.length > 0
      ? `Perbaiki ${reviewQuestionIds.length} soal`
      : unattemptedQuestionIds.length > 0
        ? `Kerjakan ${unattemptedQuestionIds.length} soal`
        : isComplete
          ? "Latihan selesai"
          : "Latihan belum tersedia";

  return {
    totalQuestions: questions.length,
    masteredCount,
    reviewQuestionIds,
    unattemptedQuestionIds,
    nextQuestionIds,
    isComplete,
    actionLabel,
  };
}
