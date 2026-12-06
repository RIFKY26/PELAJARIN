export type EducationLevel = "SMP" | "SMA";
export type ThemePreference = "light" | "dark";
export type TextScale = "normal" | "large" | "extra-large";
export type ContextMode = "focus" | "explore";
export type TimeMode = "auto" | "morning" | "night";

export interface UserProfile {
  id: string;
  displayName: string;
  educationLevel: EducationLevel;
  createdAt: string;
}

export interface UserPreferences {
  theme: ThemePreference;
  textScale: TextScale;
  contextMode: ContextMode;
  timeMode: TimeMode;
}

export interface PracticeRecord {
  id: string;
  unitId: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
}

export interface PracticeQuestionProgress {
  attempts: number;
  mastered: boolean;
  firstTryCorrect: boolean | null;
}

export interface LearningProgress {
  readLessonIds: string[];
  lastViewedLessonId: string | null;
  practiceHistory: PracticeRecord[];
  practiceQuestionProgress: Record<string, PracticeQuestionProgress>;
  lessonNotes: Record<string, string>;
}

export interface AppState {
  schemaVersion: 3;
  profile: UserProfile | null;
  preferences: UserPreferences;
  progress: LearningProgress;
}

export interface LessonSection {
  heading: string;
  body: string;
}

export interface MultipleChoiceQuestion {
  id: string;
  type: "multiple-choice";
  prompt: string;
  choices: string[];
  answer: string;
  explanation: string;
}

export interface ShortAnswerQuestion {
  id: string;
  type: "short-answer";
  prompt: string;
  answer: string;
  explanation: string;
}

export type PracticeQuestion =
  | MultipleChoiceQuestion
  | ShortAnswerQuestion;

export interface Lesson {
  id: string;
  title: string;
  estimatedMinutes: number;
  sections: LessonSection[];
  keyTakeaways: string[];
  questions: PracticeQuestion[];
}

export interface LearningUnit {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Subject {
  id: string;
  title: string;
  level: EducationLevel;
  description: string;
  units: LearningUnit[];
}
