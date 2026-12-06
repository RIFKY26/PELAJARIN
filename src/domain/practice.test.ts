import { describe, expect, it } from "vitest";
import { isCorrectAnswer } from "./practice";

describe("isCorrectAnswer", () => {
  it("matches choice answers without treating an empty answer as correct", () => {
    const question = {
      id: "choice",
      type: "multiple-choice" as const,
      prompt: "Pilih jawaban",
      choices: ["A", "B"],
      answer: "B",
      explanation: "B benar",
    };

    expect(isCorrectAnswer(question, "B")).toBe(true);
    expect(isCorrectAnswer(question, "A")).toBe(false);
    expect(isCorrectAnswer(question, "")).toBe(false);
  });

  it("normalizes whitespace, case, and superscript units for short answers", () => {
    const question = {
      id: "short",
      type: "short-answer" as const,
      prompt: "Percepatan",
      answer: "2 m/s^2",
      explanation: "Gunakan perubahan kecepatan dibagi waktu.",
    };

    expect(isCorrectAnswer(question, " 2 M/S² ")).toBe(true);
    expect(isCorrectAnswer(question, "3 m/s²")).toBe(false);
  });
});
