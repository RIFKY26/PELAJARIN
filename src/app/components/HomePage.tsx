import { findLesson, getSubjectsForLevel } from "../../domain/curriculum";
import { getUnitPracticeStatus } from "../../domain/practiceProgress";
import type {
  AppState,
  LearningUnit,
  Lesson,
  Subject,
} from "../../domain/models";
import type { AdaptiveUi } from "../../domain/adaptiveUi";
import Icon from "./Icon";

interface HomePageProps {
  state: AppState;
  onOpenLesson: (lesson: Lesson) => void;
  onOpenPractice: (unit: LearningUnit, questionIds: string[]) => void;
  onOpenProgress: () => void;
  onOpenSubject: (subjectId?: string) => void;
  adaptiveUi: AdaptiveUi;
}

export default function HomePage({
  state,
  onOpenLesson,
  onOpenPractice,
  onOpenProgress,
  onOpenSubject,
  adaptiveUi,
}: HomePageProps) {
  const subjects = getSubjectsForLevel(
    state.profile?.educationLevel ?? "SMP",
  );
  const lessons = subjects.flatMap((subject) =>
    subject.units.flatMap((unit) =>
      unit.lessons.map((lesson) => ({ subject, unit, lesson })),
    ),
  );
  const lastLesson = findLesson(state.progress.lastViewedLessonId);
  const selectedSubject =
    subjects.find((subject) => subject.id === lastLesson?.subject.id) ??
    subjects[0];
  const selectedSubjectLessons = selectedSubject
    ? selectedSubject.units.flatMap((unit) =>
        unit.lessons.map((lesson) => ({ subject: selectedSubject, unit, lesson })),
      )
    : [];
  const continueLesson =
    lastLesson && lastLesson.subject.level === state.profile?.educationLevel
      ? lastLesson.lesson
      : selectedSubjectLessons.find(({ lesson }) =>
          state.progress.readLessonIds.includes(lesson.id),
        )?.lesson ?? selectedSubjectLessons[0]?.lesson;
  const recommendedEntry = selectedSubjectLessons.find(
    ({ lesson }) => !state.progress.readLessonIds.includes(lesson.id),
  ) ?? selectedSubjectLessons[0];
  const dailyEntry =
    selectedSubjectLessons.find(
      ({ unit }) =>
        getUnitPracticeStatus(
          unit,
          state.progress.practiceQuestionProgress,
        ).reviewQuestionIds.length > 0,
    ) ??
    selectedSubjectLessons.find(
      ({ unit }) =>
        getUnitPracticeStatus(
          unit,
          state.progress.practiceQuestionProgress,
        ).unattemptedQuestionIds.length > 0,
    ) ??
    selectedSubjectLessons[0];
  const dailyPracticeStatus = dailyEntry
    ? getUnitPracticeStatus(
        dailyEntry.unit,
        state.progress.practiceQuestionProgress,
      )
    : null;
  const dailyPracticeQuestionIds =
    dailyPracticeStatus?.nextQuestionIds ?? [];
  const overallProgress =
    lessons.length === 0
      ? 0
      : Math.round(
          (lessons.filter(({ lesson }) =>
            state.progress.readLessonIds.includes(lesson.id),
          ).length /
            lessons.length) *
            100,
        );

  return (
    <div className="page-content">
      <section className="home-greeting">
        <div>
          <p className="eyebrow">Ruang belajarmu</p>
          <h1>Halo, {state.profile?.displayName}</h1>
          <p>Pelan-pelan, yang penting terus bertumbuh.</p>
        </div>
        <button className="streak-chip" onClick={onOpenProgress} type="button">
          <Icon className="inline-icon" name="chart" /> Progres belajarku
        </button>
      </section>

      {adaptiveUi.timeContext === "morning" && (
        <section className="adaptive-priority morning-priority">
          <div className="priority-icon"><Icon name="sun" /></div>
          <div className="priority-copy">
            <p className="eyebrow">Mulai hari dengan latihan</p>
            <h2>{dailyEntry?.unit.title ?? "Latihan harianmu"}</h2>
            <p>Latihan singkat untuk menghangatkan pikiran.</p>
          </div>
          <div className="priority-progress">
            <button
              className="primary-button"
              disabled={!dailyEntry || dailyPracticeQuestionIds.length === 0}
              onClick={() =>
                dailyEntry &&
                onOpenPractice(dailyEntry.unit, dailyPracticeQuestionIds)
              }
              type="button"
            >
              {dailyPracticeStatus?.actionLabel ?? "Latihan belum tersedia"}
              {dailyPracticeQuestionIds.length > 0 && (
                <Icon className="button-icon" name="arrow-right" />
              )}
            </button>
            <button className="priority-progress-link" onClick={onOpenProgress} type="button">
              Progres materi <strong>{overallProgress}%</strong>
            </button>
            <span className="priority-progress-track"><span style={{ width: `${overallProgress}%` }} /></span>
          </div>
        </section>
      )}

      {adaptiveUi.timeContext === "night" && recommendedEntry && (
        <section className="adaptive-priority night-priority">
          <div className="priority-icon"><Icon name="moon" /></div>
          <div className="priority-copy">
            <p className="eyebrow">Rangkuman ringan malam ini</p>
            <h2>{recommendedEntry.lesson.title}</h2>
            <p>{recommendedEntry.lesson.keyTakeaways[0]}</p>
          </div>
          <button
            className="secondary-button"
            onClick={() => onOpenLesson(recommendedEntry.lesson)}
            type="button"
          >
            Baca rangkuman <Icon className="button-icon" name="arrow-right" />
          </button>
        </section>
      )}

      {adaptiveUi.contextMode === "focus" && (
        <div className="micro-learning-banner">
          <Icon className="inline-icon" name="clock" />
          <p><strong>Sesi fokus singkat</strong> · Rangkuman inti dan kuis cepat, sekitar 5–10 menit.</p>
          {dailyEntry && (
            <button
              disabled={dailyPracticeQuestionIds.length === 0}
              onClick={() =>
                onOpenPractice(dailyEntry.unit, dailyPracticeQuestionIds)
              }
              type="button"
            >
              {dailyPracticeStatus?.actionLabel ?? "Latihan belum tersedia"}
              {dailyPracticeQuestionIds.length > 0 && (
                <Icon className="button-icon" name="arrow-right" />
              )}
            </button>
          )}
        </div>
      )}

      <section className="dashboard-highlight">
        <div className="highlight-copy">
          <span className="highlight-tag">Lanjutkan belajar</span>
          <h2>{continueLesson?.title ?? "Pilih materi pertamamu"}</h2>
          <p>
            {continueLesson
              ? "Satu langkah kecil hari ini membawamu lebih dekat ke tujuan."
              : "Materi yang sesuai jenjangmu sudah siap dipelajari."}
          </p>
          <button
            className="primary-button"
            disabled={!continueLesson}
            onClick={() => continueLesson && onOpenLesson(continueLesson)}
            type="button"
          >
            Lanjutkan belajar <Icon className="button-icon" name="arrow-right" />
          </button>
        </div>
        {continueLesson && (
          <div
            aria-label={`Progres belajar ${overallProgress}%`}
            className="highlight-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={overallProgress}
          >
            <span style={{ width: `${overallProgress}%` }} />
          </div>
        )}
      </section>

      <section className="recommendation-grid" aria-label="Rekomendasi belajar">
        <article className="recommendation-card">
          <span className="recommend-icon teal-icon"><Icon name="book" /></span>
          <p className="card-overline">Rekomendasi untukmu</p>
          <h3>{recommendedEntry?.lesson.title ?? "Materi pilihan"}</h3>
          <p className="recommend-description">
            {recommendedEntry?.subject.title} · Berdasarkan materi yang belum kamu baca
          </p>
          <button
            className="text-button"
            disabled={!recommendedEntry}
            onClick={() =>
              recommendedEntry && onOpenLesson(recommendedEntry.lesson)
            }
            type="button"
          >
            Lihat materi <Icon className="button-icon" name="arrow-right" />
          </button>
        </article>
        <article className="recommendation-card practice-promo">
          <span className="recommend-icon gold-icon"><Icon name="check" /></span>
          <p className="card-overline">Latihan hari ini</p>
          <h3>Uji pemahamanmu</h3>
          <p className="recommend-description">
            {dailyEntry
              ? `${dailyEntry.unit.title} · ${dailyPracticeStatus?.actionLabel.toLocaleLowerCase("id-ID") ?? "latihan tersedia"}`
              : "Latihan baru menantimu"}
          </p>
          <button
            className="text-button"
            disabled={!dailyEntry || dailyPracticeQuestionIds.length === 0}
            onClick={() =>
              dailyEntry &&
              onOpenPractice(dailyEntry.unit, dailyPracticeQuestionIds)
            }
            type="button"
          >
            {dailyPracticeStatus?.actionLabel ?? "Latihan belum tersedia"}
            {dailyPracticeQuestionIds.length > 0 && (
              <Icon className="button-icon" name="arrow-right" />
            )}
          </button>
        </article>
      </section>

      <section className="home-subjects">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Jalur belajar</p>
            <h2>Materi untuk jenjang {state.profile?.educationLevel}</h2>
          </div>
          <button className="text-button" onClick={() => onOpenSubject()} type="button">
            Lihat semua <Icon className="button-icon" name="arrow-right" />
          </button>
        </div>
        <div className="home-course-list">
          {subjects.map((subject) => (
            <SubjectPreview
              key={subject.id}
              onOpen={() => onOpenSubject(subject.id)}
              progress={getSubjectProgress(subject, state)}
              subject={subject}
            />
          ))}
        </div>
      </section>

      {adaptiveUi.contextMode === "explore" && (
        <ExplorationPanel
          onOpenProgress={onOpenProgress}
          state={state}
          subjects={subjects}
        />
      )}
    </div>
  );
}

function ExplorationPanel({
  state,
  subjects,
  onOpenProgress,
}: {
  state: AppState;
  subjects: Subject[];
  onOpenProgress: () => void;
}) {
  const unitRows = subjects
    .flatMap((subject) =>
      subject.units.map((unit) => {
        const attempts = state.progress.practiceHistory.filter(
          (record) => record.unitId === unit.id,
        );
        const bestScore =
          attempts.length === 0
            ? null
            : Math.max(...attempts.map((record) => record.score));
        return { unit, bestScore, attempts: attempts.length };
      }),
    )
    .sort((left, right) => (right.bestScore ?? -1) - (left.bestScore ?? -1));

  return (
    <section className="exploration-panel">
      <div className="section-heading">
        <div><p className="eyebrow">Ruang eksplorasi</p><h2>Statistik & papan progres</h2></div>
        <button className="text-button" onClick={onOpenProgress} type="button">
          Detail progres <Icon className="button-icon" name="arrow-right" />
        </button>
      </div>
      <div className="exploration-stat-row">
        <article className="exploration-stat">
          <span className="stat-icon teal-icon"><Icon name="book" /></span>
          <div><strong>{state.progress.readLessonIds.length}</strong><small>materi sudah dibaca</small></div>
        </article>
        <article className="exploration-stat">
          <span className="stat-icon gold-icon"><Icon name="check" /></span>
          <div><strong>{state.progress.practiceHistory.length}</strong><small>latihan diselesaikan</small></div>
        </article>
        <article className="exploration-stat">
          <span className="stat-icon blue-icon"><Icon name="chart" /></span>
          <div><strong>{getBestScore(state)}</strong><small>skor terbaik</small></div>
        </article>
      </div>
      <div className="personal-leaderboard">
        <div className="leaderboard-heading">
          <div><strong>Papan progres unit</strong><small>Peringkat dari skor terbaikmu</small></div>
          <span className="personal-label">Pribadi</span>
        </div>
        {unitRows.map((row, index) => (
          <div className="leaderboard-row" key={row.unit.id}>
            <span className={`leaderboard-rank ${index === 0 ? "top-rank" : ""}`}>{index + 1}</span>
            <span className="leaderboard-unit">{row.unit.title}</span>
            <span className="leaderboard-attempts">{row.attempts} latihan</span>
            <strong>{row.bestScore === null ? "—" : `${row.bestScore}%`}</strong>
          </div>
        ))}
        <p className="leaderboard-disclaimer">Peringkat ini membandingkan unit pada progres pribadimu, bukan antar siswa.</p>
      </div>
    </section>
  );
}

function getBestScore(state: AppState): string {
  if (state.progress.practiceHistory.length === 0) return "—";
  return `${Math.max(...state.progress.practiceHistory.map((record) => record.score))}%`;
}

function SubjectPreview({
  subject,
  progress,
  onOpen,
}: {
  subject: Subject;
  progress: number;
  onOpen: () => void;
}) {
  return (
    <button className="home-course-card" onClick={onOpen} type="button">
      <span className={`course-symbol ${subject.level === "SMP" ? "course-smp" : "course-sma"}`}>
        <Icon name="book" />
      </span>
      <span className="course-copy">
        <strong>{subject.title}</strong>
        <small>{subject.units.length} unit · {subject.units.reduce((n, unit) => n + unit.lessons.length, 0)} materi</small>
        <span className="mini-progress"><span style={{ width: `${progress}%` }} /></span>
      </span>
      <span className="course-progress">{progress}%</span>
      <Icon className="subject-arrow" name="arrow-right" />
    </button>
  );
}

export function getSubjectProgress(subject: Subject, state: AppState): number {
  const lessonIds = subject.units.flatMap((unit) =>
    unit.lessons.map((lesson) => lesson.id),
  );
  if (lessonIds.length === 0) return 0;
  const readCount = lessonIds.filter((id) =>
    state.progress.readLessonIds.includes(id),
  ).length;
  return Math.round((readCount / lessonIds.length) * 100);
}
