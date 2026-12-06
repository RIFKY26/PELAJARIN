import { describe, expect, it } from "vitest";
import { appReducer, initialAppState } from "./appReducer";

describe("appReducer learning progress", () => {
  it("records a lesson only once while remembering the most recently opened lesson", () => {
    const once = appReducer(initialAppState, {
      type: "lesson/read",
      lessonId: "lesson-1",
    });
    const twice = appReducer(once, {
      type: "lesson/read",
      lessonId: "lesson-1",
    });

    expect(twice.progress.readLessonIds).toEqual(["lesson-1"]);
    expect(twice.progress.lastViewedLessonId).toBe("lesson-1");
  });

  it("keeps a completed practice attempt in history", () => {
    const record = {
      id: "attempt-1",
      unitId: "unit-1",
      score: 75,
      totalQuestions: 4,
      completedAt: "2026-12-04T00:00:00.000Z",
    };
    const next = appReducer(initialAppState, {
      type: "practice/completed",
      record,
    });

    expect(next.progress.practiceHistory).toEqual([record]);
    expect(initialAppState.progress.practiceHistory).toEqual([]);
  });

  it("tracks missed questions as needing review until they are answered correctly", () => {
    const missed = appReducer(initialAppState, {
      type: "practice/question-answered",
      questionId: "question-1",
      correct: false,
    });

    expect(missed.progress.practiceQuestionProgress["question-1"]).toEqual({
      attempts: 1,
      mastered: false,
      firstTryCorrect: false,
    });

    const corrected = appReducer(missed, {
      type: "practice/question-answered",
      questionId: "question-1",
      correct: true,
    });

    expect(corrected.progress.practiceQuestionProgress["question-1"]).toEqual({
      attempts: 2,
      mastered: true,
      firstTryCorrect: false,
    });

    const missedAgain = appReducer(corrected, {
      type: "practice/question-answered",
      questionId: "question-1",
      correct: false,
    });

    expect(missedAgain.progress.practiceQuestionProgress["question-1"]).toEqual({
      attempts: 3,
      mastered: false,
      firstTryCorrect: false,
    });
    expect(initialAppState.progress.practiceQuestionProgress).toEqual({});
  });

  it("saves lesson notes independently by lesson id", () => {
    const note = appReducer(initialAppState, {
      type: "lesson/note-updated",
      lessonId: "lesson-1",
      note: "Persamaan menjaga kedua ruas tetap seimbang.",
    });
    const reflection = appReducer(note, {
      type: "lesson/note-updated",
      lessonId: "lesson-1:reflection",
      note: "Contoh sehari-hari: timbangan.",
    });

    expect(reflection.progress.lessonNotes["lesson-1"]).toContain("seimbang");
    expect(reflection.progress.lessonNotes["lesson-1:reflection"]).toContain("timbangan");
    expect(initialAppState.progress.lessonNotes).toEqual({});
  });
});
