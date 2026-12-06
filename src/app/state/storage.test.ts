import { describe, expect, it } from "vitest";
import { initialAppState } from "./appReducer";
import { migrateStoredState } from "./storage";

describe("stored app state migration", () => {
  it("preserves existing version 1 profile and progress while adding notes", () => {
    const versionOne = {
      ...initialAppState,
      schemaVersion: 1,
      progress: {
        readLessonIds: ["lesson-1"],
        lastViewedLessonId: "lesson-1",
        practiceHistory: [],
      },
    };

    const migrated = migrateStoredState(versionOne);

    expect(migrated?.schemaVersion).toBe(3);
    expect(migrated?.progress.readLessonIds).toEqual(["lesson-1"]);
    expect(migrated?.progress.lessonNotes).toEqual({});
    expect(migrated?.progress.practiceQuestionProgress).toEqual({});
  });

  it("migrates version 2 progress without losing notes or practice history", () => {
    const versionTwo = {
      ...initialAppState,
      schemaVersion: 2,
      progress: {
        readLessonIds: ["lesson-1"],
        lastViewedLessonId: "lesson-1",
        practiceHistory: [{
          id: "attempt-1",
          unitId: "unit-1",
          score: 75,
          totalQuestions: 4,
          completedAt: "2026-12-04T00:00:00.000Z",
        }],
        lessonNotes: { "lesson-1": "Catatan tersimpan" },
      },
    };

    const migrated = migrateStoredState(versionTwo);

    expect(migrated?.schemaVersion).toBe(3);
    expect(migrated?.progress.lessonNotes).toEqual({
      "lesson-1": "Catatan tersimpan",
    });
    expect(migrated?.progress.practiceHistory).toEqual(
      versionTwo.progress.practiceHistory,
    );
    expect(migrated?.progress.practiceQuestionProgress).toEqual({});
  });

  it("rejects malformed or unsupported saved profiles", () => {
    expect(migrateStoredState({ schemaVersion: 99 })).toBeNull();
    expect(migrateStoredState({
      ...initialAppState,
      profile: { displayName: "Incomplete" },
    })).toBeNull();
  });
});
