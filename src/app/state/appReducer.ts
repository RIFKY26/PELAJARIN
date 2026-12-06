import type {
  AppState,
  PracticeRecord,
  UserPreferences,
  UserProfile,
} from "../../domain/models";

export type AppAction =
  | { type: "profile/onboarded"; profile: UserProfile }
  | { type: "preferences/updated"; changes: Partial<UserPreferences> }
  | { type: "lesson/read"; lessonId: string }
  | { type: "lesson/note-updated"; lessonId: string; note: string }
  | { type: "practice/question-answered"; questionId: string; correct: boolean }
  | { type: "practice/completed"; record: PracticeRecord };

export const initialAppState: AppState = {
  schemaVersion: 3,
  profile: null,
  preferences: {
    theme: "light",
    textScale: "normal",
    contextMode: "focus",
    timeMode: "auto",
  },
  progress: {
    readLessonIds: [],
    lastViewedLessonId: null,
    practiceHistory: [],
    practiceQuestionProgress: {},
    lessonNotes: {},
  },
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "profile/onboarded":
      return { ...state, profile: action.profile };
    case "preferences/updated":
      return {
        ...state,
        preferences: { ...state.preferences, ...action.changes },
      };
    case "lesson/read":
      return {
        ...state,
        progress: {
          ...state.progress,
          lastViewedLessonId: action.lessonId,
          readLessonIds: state.progress.readLessonIds.includes(action.lessonId)
            ? state.progress.readLessonIds
            : [...state.progress.readLessonIds, action.lessonId],
        },
      };
    case "lesson/note-updated":
      return {
        ...state,
        progress: {
          ...state.progress,
          lessonNotes: {
            ...state.progress.lessonNotes,
            [action.lessonId]: action.note,
          },
        },
      };
    case "practice/question-answered": {
      const previous =
        state.progress.practiceQuestionProgress[action.questionId] ?? {
          attempts: 0,
          mastered: false,
          firstTryCorrect: null,
        };
      return {
        ...state,
        progress: {
          ...state.progress,
          practiceQuestionProgress: {
            ...state.progress.practiceQuestionProgress,
            [action.questionId]: {
              attempts: previous.attempts + 1,
              mastered: action.correct,
              firstTryCorrect:
                previous.firstTryCorrect ?? action.correct,
            },
          },
        },
      };
    }
    case "practice/completed":
      return {
        ...state,
        progress: {
          ...state.progress,
          practiceHistory: [...state.progress.practiceHistory, action.record],
        },
      };
    default: {
      const exhaustiveCheck: never = action;
      return exhaustiveCheck;
    }
  }
}
