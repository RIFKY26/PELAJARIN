import curriculum from "../data/curriculum.json";
import type {
  EducationLevel,
  Lesson,
  LearningUnit,
  Subject,
} from "./models";

export const subjects = curriculum as Subject[];

export function getSubjectsForLevel(level: EducationLevel): Subject[] {
  return subjects.filter((subject) => subject.level === level);
}

export function findLesson(lessonId: string | null): {
  subject: Subject;
  unit: LearningUnit;
  lesson: Lesson;
} | null {
  if (!lessonId) return null;

  for (const subject of subjects) {
    for (const unit of subject.units) {
      const lesson = unit.lessons.find((item) => item.id === lessonId);
      if (lesson) return { subject, unit, lesson };
    }
  }

  return null;
}

export function findUnit(unitId: string | null): {
  subject: Subject;
  unit: LearningUnit;
} | null {
  if (!unitId) return null;

  for (const subject of subjects) {
    const unit = subject.units.find((item) => item.id === unitId);
    if (unit) return { subject, unit };
  }

  return null;
}
