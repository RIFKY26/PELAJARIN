import type { PracticeQuestion } from "./models";

export function isCorrectAnswer(
  question: PracticeQuestion,
  submittedAnswer: string,
): boolean {
  return normalizeAnswer(submittedAnswer) === normalizeAnswer(question.answer);
}

function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase("id-ID")
    .replace(/[²]/g, "^2")
    .replace(/[³]/g, "^3")
    .replace(/\s+/g, " ");
}
