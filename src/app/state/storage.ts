import { initialAppState } from "./appReducer";
import type {
  AppState,
  LearningProgress,
  PracticeQuestionProgress,
  PracticeRecord,
  UserPreferences,
  UserProfile,
} from "../../domain/models";

const STORAGE_KEY = "pelajarin.app-state";

export interface StateLoadResult {
  state: AppState;
  warning: string | null;
}

interface LegacyAppState {
  schemaVersion: 1;
  profile: UserProfile | null;
  preferences: UserPreferences;
  progress: Omit<
    LearningProgress,
    "lessonNotes" | "practiceQuestionProgress"
  >;
}

interface VersionTwoAppState {
  schemaVersion: 2;
  profile: UserProfile | null;
  preferences: UserPreferences;
  progress: Omit<LearningProgress, "practiceQuestionProgress">;
}

export function migrateStoredState(value: unknown): AppState | null {
  if (isLegacyAppState(value)) {
    return {
      schemaVersion: 3,
      profile: value.profile,
      preferences: value.preferences,
      progress: {
        readLessonIds: value.progress.readLessonIds,
        lastViewedLessonId: value.progress.lastViewedLessonId,
        practiceHistory: value.progress.practiceHistory,
        practiceQuestionProgress: {},
        lessonNotes: {},
      },
    };
  }

  if (isVersionTwoAppState(value)) {
    return {
      schemaVersion: 3,
      profile: value.profile,
      preferences: value.preferences,
      progress: {
        ...value.progress,
        practiceQuestionProgress: {},
      },
    };
  }

  return isCurrentAppState(value) ? value : null;
}

export function loadAppState(): StateLoadResult {
  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    if (!storedValue) {
      return { state: initialAppState, warning: null };
    }

    const parsed: unknown = JSON.parse(storedValue);
    const state = migrateStoredState(parsed);
    if (!state) {
      return {
        state: initialAppState,
        warning: "Data tersimpan tidak cocok dengan versi aplikasi; profil baru digunakan.",
      };
    }

    return { state, warning: null };
  } catch (error) {
    console.error("PELAJARIN gagal membaca data tersimpan.", error);
    return {
      state: initialAppState,
      warning: "Data lokal tidak dapat dibaca. Perubahan baru mungkin tidak tersimpan.",
    };
  }
}

export function saveAppState(state: AppState): string | null {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch (error) {
    console.error("PELAJARIN gagal menyimpan data.", error);
    return "Penyimpanan lokal gagal. Periksa ruang penyimpanan atau izin browser.";
  }
}

function isLegacyAppState(value: unknown): value is LegacyAppState {
  if (!isRecord(value) || value.schemaVersion !== 1) return false;
  const progress = value.progress;
  return (
    isUserProfileOrNull(value.profile) &&
    isUserPreferences(value.preferences) &&
    isRecord(progress) &&
    isStringArray(progress.readLessonIds) &&
    isNullableString(progress.lastViewedLessonId) &&
    isPracticeRecordArray(progress.practiceHistory)
  );
}

function isCurrentAppState(value: unknown): value is AppState {
  if (!isRecord(value) || value.schemaVersion !== 3) return false;
  const progress = value.progress;
  return (
    isUserProfileOrNull(value.profile) &&
    isUserPreferences(value.preferences) &&
    isRecord(progress) &&
    isStringArray(progress.readLessonIds) &&
    isNullableString(progress.lastViewedLessonId) &&
    isPracticeRecordArray(progress.practiceHistory) &&
    isPracticeQuestionProgressRecord(progress.practiceQuestionProgress) &&
    isStringRecord(progress.lessonNotes)
  );
}

function isVersionTwoAppState(value: unknown): value is VersionTwoAppState {
  if (!isRecord(value) || value.schemaVersion !== 2) return false;
  const progress = value.progress;
  return (
    isUserProfileOrNull(value.profile) &&
    isUserPreferences(value.preferences) &&
    isRecord(progress) &&
    isStringArray(progress.readLessonIds) &&
    isNullableString(progress.lastViewedLessonId) &&
    isPracticeRecordArray(progress.practiceHistory) &&
    isStringRecord(progress.lessonNotes)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUserProfileOrNull(value: unknown): value is UserProfile | null {
  return (
    value === null ||
    (isRecord(value) &&
      typeof value.id === "string" &&
      typeof value.displayName === "string" &&
      (value.educationLevel === "SMP" || value.educationLevel === "SMA") &&
      typeof value.createdAt === "string")
  );
}

function isUserPreferences(value: unknown): value is UserPreferences {
  return (
    isRecord(value) &&
    (value.theme === "light" || value.theme === "dark") &&
    (value.textScale === "normal" ||
      value.textScale === "large" ||
      value.textScale === "extra-large") &&
    (value.contextMode === "focus" || value.contextMode === "explore") &&
    (value.timeMode === "auto" ||
      value.timeMode === "morning" ||
      value.timeMode === "night")
  );
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isNullableString(value: unknown): value is string | null {
  return typeof value === "string" || value === null;
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    isRecord(value) &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

function isPracticeQuestionProgressRecord(
  value: unknown,
): value is Record<string, PracticeQuestionProgress> {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (item) =>
        isRecord(item) &&
        typeof item.attempts === "number" &&
        Number.isInteger(item.attempts) &&
        item.attempts >= 1 &&
        typeof item.mastered === "boolean" &&
        (typeof item.firstTryCorrect === "boolean" ||
          item.firstTryCorrect === null),
    )
  );
}

function isPracticeRecordArray(value: unknown): value is PracticeRecord[] {
  return Array.isArray(value) && value.every(isPracticeRecord);
}

function isPracticeRecord(value: unknown): value is PracticeRecord {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.unitId === "string" &&
    typeof value.score === "number" &&
    typeof value.totalQuestions === "number" &&
    typeof value.completedAt === "string"
  );
}
