import { describe, expect, it } from "vitest";
import type { LearningUnit, PracticeQuestionProgress } from "./models";
import { getUnitPracticeStatus } from "./practiceProgress";

const unit: LearningUnit = {
  id: "ecosystem",
  title: "Ekosistem",
  description: "Unit ekosistem",
  lessons: [
    {
      id: "lesson-one",
      title: "Materi satu",
      estimatedMinutes: 5,
      sections: [],
      keyTakeaways: [],
      questions: ["q1", "q2"].map((id) => ({
        id,
        type: "short-answer",
        prompt: `Pertanyaan ${id}`,
        answer: "jawaban",
        explanation: "Pembahasan",
      })),
    },
    {
      id: "lesson-two",
      title: "Materi dua",
      estimatedMinutes: 5,
      sections: [],
      keyTakeaways: [],
      questions: ["q3", "q4"].map((id) => ({
        id,
        type: "short-answer",
        prompt: `Pertanyaan ${id}`,
        answer: "jawaban",
        explanation: "Pembahasan",
      })),
    },
  ],
};

const mastered: PracticeQuestionProgress = {
  attempts: 1,
  mastered: true,
  firstTryCorrect: true,
};
const needsReview: PracticeQuestionProgress = {
  attempts: 1,
  mastered: false,
  firstTryCorrect: false,
};

describe("getUnitPracticeStatus", () => {
  it("prioritizes missed questions, then exposes unattempted questions", () => {
    const progress = { q1: mastered, q2: needsReview, q4: mastered };
    const status = getUnitPracticeStatus(unit, progress);

    expect(status.reviewQuestionIds).toEqual(["q2"]);
    expect(status.unattemptedQuestionIds).toEqual(["q3"]);
    expect(status.nextQuestionIds).toEqual(["q2"]);
    expect(status.actionLabel).toBe("Perbaiki 1 soal");
    expect(status.isComplete).toBe(false);

    const afterRepair = getUnitPracticeStatus(unit, {
      ...progress,
      q2: mastered,
    });
    expect(afterRepair.nextQuestionIds).toEqual(["q3"]);
    expect(afterRepair.actionLabel).toBe("Kerjakan 1 soal");
  });

  it("marks the unit complete only after every question is mastered", () => {
    const status = getUnitPracticeStatus(unit, {
      q1: mastered,
      q2: mastered,
      q3: mastered,
      q4: mastered,
    });

    expect(status.isComplete).toBe(true);
    expect(status.nextQuestionIds).toEqual([]);
    expect(status.actionLabel).toBe("Latihan selesai");
  });
});
