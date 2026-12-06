import { useState } from "react";
import { findLesson } from "../../domain/curriculum";
import { getUnitPracticeStatus } from "../../domain/practiceProgress";
import type {
  Lesson,
  PracticeQuestionProgress,
  Subject,
} from "../../domain/models";
import type { ContextMode } from "../../domain/models";
import Icon from "./Icon";

interface LearnPageProps {
  subjects: Subject[];
  selectedLessonId: string | null;
  readLessonIds: string[];
  practiceQuestionProgress: Record<string, PracticeQuestionProgress>;
  contextMode: ContextMode;
  notes: Record<string, string>;
  onSelectLesson: (lesson: Lesson) => void;
  onSelectSubject: (subjectId: string) => void;
  onStartPractice: (unitId: string, questionIds: string[]) => void;
  onSaveNote: (lessonId: string, note: string) => void;
}

export default function LearnPage({
  subjects,
  selectedLessonId,
  readLessonIds,
  practiceQuestionProgress,
  contextMode,
  notes,
  onSelectLesson,
  onSelectSubject,
  onStartPractice,
  onSaveNote,
}: LearnPageProps) {
  const [activeTool, setActiveTool] = useState<"notes" | "discussion">("notes");
  const current = findLesson(selectedLessonId);
  const lesson = current?.lesson;
  const selectedSubject =
    subjects.find((subject) => subject.id === current?.subject.id) ?? subjects[0];
  const isFocusMode = contextMode === "focus";
  const selectedSubjectLessons =
    selectedSubject?.units.flatMap((unit) => unit.lessons) ?? [];
  const subjectReadCount = selectedSubjectLessons.filter((item) =>
    readLessonIds.includes(item.id),
  ).length;
  const practiceStatus = current
    ? getUnitPracticeStatus(current.unit, practiceQuestionProgress)
    : null;

  return (
    <div className="page-content learn-layout">
      <aside className="course-sidebar">
        <p className="eyebrow">Jalur belajar</p>
        <h2>Materi pelajaran</h2>
        {subjects.length > 0 && (
          <label className="field-label subject-picker" htmlFor="learning-subject">
            Pilih mata pelajaran
            <select
              className="text-input"
              id="learning-subject"
              onChange={(event) => onSelectSubject(event.target.value)}
              value={selectedSubject?.id ?? ""}
            >
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.title}</option>
              ))}
            </select>
          </label>
        )}
        {selectedSubject && (
          <div className="sidebar-subject" key={selectedSubject.id}>
            <h3>{selectedSubject.title}</h3>
            {selectedSubject.units.map((unit) => (
              <div className="sidebar-unit" key={unit.id}>
                <p>{unit.title}</p>
                {unit.lessons.map((item, index) => (
                  <button
                    aria-current={item.id === selectedLessonId ? "page" : undefined}
                    className={`sidebar-lesson ${item.id === selectedLessonId ? "active" : ""}`}
                    key={item.id}
                    onClick={() => onSelectLesson(item)}
                    type="button"
                  >
                    <span className={`lesson-index ${readLessonIds.includes(item.id) ? "read" : ""}`}>
                      {readLessonIds.includes(item.id) ? <Icon name="check" /> : index + 1}
                    </span>
                    <span>{item.title}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </aside>

      <article className="lesson-content">
        {current && lesson ? (
          <>
            {isFocusMode && (
              <div className="focus-session-banner">
                <Icon className="inline-icon" name="clock" />
                <span><strong>Mode fokus</strong> · Rangkuman dan kuis cepat, sekitar 5–10 menit.</span>
              </div>
            )}
            <div className="breadcrumbs">
              <span>{current.subject.title}</span><span>/</span>
              <span>{current.unit.title}</span>
            </div>
            <div className="lesson-title-row">
              <div>
                <p className="eyebrow">Materi · {lesson.estimatedMinutes} menit</p>
                <h1>{lesson.title}</h1>
              </div>
              {readLessonIds.includes(lesson.id) && (
                <span className="read-badge"><Icon name="check" /> Sudah dibaca</span>
              )}
            </div>
            <div className="lesson-progress-track">
              <span style={{ width: `${Math.round((subjectReadCount / Math.max(1, selectedSubjectLessons.length)) * 100)}%` }} />
            </div>
            {isFocusMode && <Takeaways lesson={lesson} />}
            <div className="lesson-sections">
              {lesson.sections.map((section) => (
                <section className="lesson-section" key={section.heading}>
                  <div>
                    <h2>{section.heading}</h2>
                    <p>{section.body}</p>
                  </div>
                </section>
              ))}
            </div>
            {!isFocusMode && <Takeaways lesson={lesson} />}
            {!isFocusMode && (
              <section className="study-tools" aria-label="Catatan dan diskusi">
                <div className="study-tool-tabs" role="tablist" aria-label="Alat belajar">
                  <button
                    aria-selected={activeTool === "notes"}
                    className={activeTool === "notes" ? "active" : ""}
                    onClick={() => setActiveTool("notes")}
                    role="tab"
                    type="button"
                  >
                    Catatan
                  </button>
                  <button
                    aria-selected={activeTool === "discussion"}
                    className={activeTool === "discussion" ? "active" : ""}
                    onClick={() => setActiveTool("discussion")}
                    role="tab"
                    type="button"
                  >
                    Diskusi & refleksi
                  </button>
                </div>
                {activeTool === "notes" ? (
                  <div className="study-tool-panel" role="tabpanel">
                    <label className="field-label" htmlFor={`lesson-note-${lesson.id}`}>
                      Catatan pribadimu
                      <textarea
                        className="note-input"
                        id={`lesson-note-${lesson.id}`}
                        maxLength={2000}
                        onChange={(event) => onSaveNote(lesson.id, event.target.value)}
                        placeholder="Tulis hal penting yang ingin kamu ingat..."
                        value={notes[lesson.id] ?? ""}
                      />
                    </label>
                    <small className="note-saved-status" role="status">Catatan tersimpan otomatis di perangkat ini.</small>
                  </div>
                ) : (
                  <div className="study-tool-panel discussion-prompts" role="tabpanel">
                    <p className="discussion-intro">Coba jelaskan konsep ini dengan bahasamu sendiri:</p>
                    <ul>
                      <li>{lesson.sections[0]?.heading}: apa gagasan utamanya?</li>
                      <li>Contoh apa dari kehidupan sehari-hari yang mengingatkanmu pada materi ini?</li>
                    </ul>
                    <label className="field-label" htmlFor={`lesson-reflection-${lesson.id}`}>
                      Refleksimu
                      <textarea
                        className="note-input"
                        id={`lesson-reflection-${lesson.id}`}
                        maxLength={2000}
                        onChange={(event) =>
                          onSaveNote(`${lesson.id}:reflection`, event.target.value)
                        }
                        placeholder="Tuliskan penjelasan atau pertanyaanmu..."
                        value={notes[`${lesson.id}:reflection`] ?? ""}
                      />
                    </label>
                    <small className="note-saved-status" role="status">Refleksi tersimpan otomatis. Diskusi bersama siswa lain memerlukan layanan online.</small>
                  </div>
                )}
              </section>
            )}
            <div className="lesson-actions">
              {practiceStatus && practiceStatus.reviewQuestionIds.length > 0 ? (
                <span className="lesson-time">
                  {practiceStatus.reviewQuestionIds.length} soal perlu diperbaiki
                </span>
              ) : practiceStatus && practiceStatus.unattemptedQuestionIds.length > 0 ? (
                <span className="lesson-time">Sudah paham materinya?</span>
              ) : null}
              {practiceStatus && practiceStatus.nextQuestionIds.length > 0 ? (
                <button
                  className="primary-button"
                  onClick={() =>
                    onStartPractice(current.unit.id, practiceStatus.nextQuestionIds)
                  }
                  type="button"
                >
                  {practiceStatus.actionLabel}
                  <Icon className="button-icon" name="arrow-right" />
                </button>
              ) : practiceStatus?.isComplete ? (
                <span className="read-badge"><Icon name="check" /> Latihan selesai</span>
              ) : (
                <span className="lesson-time">Latihan belum tersedia</span>
              )}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <span className="empty-state-icon"><Icon name="book" /></span>
            <h2>Pilih materi untuk mulai belajar</h2>
            <p>Pilih salah satu materi dari daftar di samping.</p>
          </div>
        )}
      </article>
    </div>
  );
}

function Takeaways({ lesson }: { lesson: Lesson }) {
  return (
    <section className="takeaway-card">
      <div className="takeaway-title"><Icon name="book" /><h2>Rangkuman inti</h2></div>
      <ul>
        {lesson.keyTakeaways.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>
  );
}
