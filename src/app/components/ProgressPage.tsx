import { findUnit } from "../../domain/curriculum";
import { getUnitPracticeStatus } from "../../domain/practiceProgress";
import type { AppState, Subject } from "../../domain/models";
import { getSubjectProgress } from "./HomePage";
import Icon from "./Icon";

interface ProgressPageProps {
  state: AppState;
  subjects: Subject[];
  onPractice: (unitId: string, questionIds: string[]) => void;
}

export default function ProgressPage({
  state,
  subjects,
  onPractice,
}: ProgressPageProps) {
  const allQuestions = subjects.flatMap((subject) =>
    subject.units.flatMap((unit) =>
      unit.lessons.flatMap((lesson) => lesson.questions),
    ),
  );
  const questionMastery = state.progress.practiceQuestionProgress;
  const masteredCount = allQuestions.filter(
    (question) => questionMastery[question.id]?.mastered,
  ).length;
  const reviewCount = allQuestions.filter((question) => {
    const progress = questionMastery[question.id];
    return progress !== undefined && !progress.mastered;
  }).length;
  const attemptedCount = allQuestions.filter(
    (question) => questionMastery[question.id]?.attempts,
  ).length;
  const firstTryCorrectCount = allQuestions.filter(
    (question) => questionMastery[question.id]?.firstTryCorrect === true,
  ).length;
  const unattemptedCount = allQuestions.length - masteredCount - reviewCount;
  const masteryPercent = allQuestions.length
    ? Math.round((masteredCount / allQuestions.length) * 100)
    : 0;
  const firstTryAccuracy = attemptedCount
    ? Math.round((firstTryCorrectCount / attemptedCount) * 100)
    : null;
  const suggestion = subjects
    .flatMap((subject) =>
      subject.units.flatMap((unit) =>
        unit.lessons.map((lesson) => ({ subject, lesson })),
      ),
    )
    .find(({ lesson }) => !state.progress.readLessonIds.includes(lesson.id));

  return (
    <div className="page-content">
      <section className="page-title-block">
        <p className="eyebrow">Langkah kecil, kemajuan besar</p>
        <h1>Progres belajarmu</h1>
        <p>Jawaban benar membantu menguasai soal; jawaban yang belum tepat bisa diperbaiki dengan mencoba lagi.</p>
      </section>

      <section className="stats-grid mastery-stats" aria-label="Ringkasan penguasaan soal">
        <article className="stat-card">
          <span className="stat-icon teal-icon"><Icon name="check" /></span>
          <span className="stat-value">{masteryPercent}<small>%</small></span>
          <span className="stat-label">Penguasaan materi</span>
          <span className="stat-detail">{masteredCount} dari {allQuestions.length} soal dikuasai</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon gold-icon"><Icon name="edit" /></span>
          <span className="stat-value">{reviewCount}</span>
          <span className="stat-label">Perlu diperbaiki</span>
          <span className="stat-detail">Jawab lagi sampai benar</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon blue-icon"><Icon name="book" /></span>
          <span className="stat-value">{unattemptedCount}</span>
          <span className="stat-label">Belum dicoba</span>
          <span className="stat-detail">Soal yang belum dijawab</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon teal-icon"><Icon name="chart" /></span>
          <span className="stat-value">{firstTryAccuracy === null ? "—" : `${firstTryAccuracy}`}<small>{firstTryAccuracy === null ? "" : "%"}</small></span>
          <span className="stat-label">Akurasi percobaan pertama</span>
          <span className="stat-detail">{attemptedCount} soal sudah pernah dicoba</span>
        </article>
      </section>

      <section className="mastery-section" aria-labelledby="mastery-chart-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Peta penguasaan</p>
            <h2 id="mastery-chart-title">Penguasaan soal per unit</h2>
          </div>
        </div>
        <div className="mastery-legend" aria-label="Keterangan diagram">
          <span><i className="mastery-swatch mastered" /> Dikuasai</span>
          <span><i className="mastery-swatch needs-review" /> Perlu penguatan</span>
          <span><i className="mastery-swatch unattempted" /> Belum dicoba</span>
        </div>
        <div className="mastery-subject-list">
          {subjects.map((subject) => {
            const subjectQuestions = subject.units.flatMap((unit) =>
              unit.lessons.flatMap((lesson) => lesson.questions),
            );
            const subjectMasteredCount = subjectQuestions.filter(
              (question) => questionMastery[question.id]?.mastered,
            ).length;
            const subjectReviewCount = subjectQuestions.filter((question) => {
              const progress = questionMastery[question.id];
              return progress !== undefined && !progress.mastered;
            }).length;
            const subjectUnattemptedCount =
              subjectQuestions.length - subjectMasteredCount - subjectReviewCount;

            return (
              <details className="mastery-subject" key={subject.id}>
                <summary className="mastery-subject-summary">
                  <span className="mastery-subject-copy">
                    <strong>{subject.title}</strong>
                    <span>{subject.units.length} unit · {subjectMasteredCount}/{subjectQuestions.length} soal dikuasai · {subjectReviewCount} perlu penguatan</span>
                  </span>
                  <span
                    aria-label={`${subject.title}: ${subjectMasteredCount} dikuasai, ${subjectReviewCount} perlu penguatan, ${subjectUnattemptedCount} belum dicoba`}
                    className="mastery-meter mastery-subject-meter"
                    role="img"
                  >
                    <span
                      className="mastery-meter-mastered"
                      style={{ width: `${(subjectMasteredCount / subjectQuestions.length) * 100}%` }}
                    />
                    <span
                      className="mastery-meter-review"
                      style={{ width: `${(subjectReviewCount / subjectQuestions.length) * 100}%` }}
                    />
                    <span
                      className="mastery-meter-unattempted"
                      style={{ width: `${(subjectUnattemptedCount / subjectQuestions.length) * 100}%` }}
                    />
                  </span>
                  <span className="mastery-subject-toggle">
                    Lihat unit <Icon name="chevron-down" />
                  </span>
                </summary>
                <div className="mastery-units">
                  {subject.units.map((unit) => {
                    const unitProgress = getUnitPracticeStatus(unit, questionMastery);
                    const unattemptedCount =
                      unitProgress.unattemptedQuestionIds.length;

                    return (
                      <article className="mastery-unit" key={unit.id}>
                        <div className="mastery-unit-heading">
                          <strong>{unit.title}</strong>
                          <span>{unitProgress.masteredCount}/{unitProgress.totalQuestions} dikuasai</span>
                        </div>
                        <div
                          aria-label={`${unit.title}: ${unitProgress.masteredCount} dikuasai, ${unitProgress.reviewQuestionIds.length} perlu penguatan, ${unattemptedCount} belum dicoba`}
                          className="mastery-meter"
                          role="img"
                        >
                          <span
                            className="mastery-meter-mastered"
                            style={{ width: `${(unitProgress.masteredCount / unitProgress.totalQuestions) * 100}%` }}
                          />
                          <span
                            className="mastery-meter-review"
                            style={{ width: `${(unitProgress.reviewQuestionIds.length / unitProgress.totalQuestions) * 100}%` }}
                          />
                          <span
                            className="mastery-meter-unattempted"
                            style={{ width: `${(unattemptedCount / unitProgress.totalQuestions) * 100}%` }}
                          />
                        </div>
                        <div className="mastery-unit-footer">
                          <span>
                            {unitProgress.masteredCount} dikuasai · {unitProgress.reviewQuestionIds.length} perlu penguatan · {unattemptedCount} belum dicoba
                          </span>
                          {unitProgress.nextQuestionIds.length > 0 ? (
                            <button
                              className="text-button"
                              onClick={() => onPractice(unit.id, unitProgress.nextQuestionIds)}
                              type="button"
                            >
                              {unitProgress.actionLabel} <Icon className="button-icon" name="arrow-right" />
                            </button>
                          ) : (
                            <span className="read-badge">
                              <Icon name="check" /> {unitProgress.actionLabel}
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>
      </section>

      <section className="progress-section">
        <div className="section-heading">
          <div><p className="eyebrow">Ketuntasan membaca</p><h2>Materi per mata pelajaran</h2></div>
        </div>
        <div className="progress-subject-list">
          {subjects.map((subject) => {
            const progress = getSubjectProgress(subject, state);
            return (
              <article className="progress-subject-card" key={subject.id}>
                <span className={`course-symbol ${subject.level === "SMP" ? "course-smp" : "course-sma"}`}>
                  <Icon name="book" />
                </span>
                <div className="progress-subject-content">
                  <div className="progress-subject-heading">
                    <strong>{subject.title}</strong><span>{progress}%</span>
                  </div>
                  <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
                  <small>{subject.units.reduce((total, unit) => total + unit.lessons.filter((lesson) => state.progress.readLessonIds.includes(lesson.id)).length, 0)} dari {subject.units.reduce((total, unit) => total + unit.lessons.length, 0)} materi selesai dibaca</small>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="progress-lower-grid">
        <article className="history-panel">
          <div className="section-heading">
            <div><p className="eyebrow">Latihan terakhir</p><h2>Riwayat nilai</h2></div>
          </div>
          {state.progress.practiceHistory.length === 0 ? (
            <div className="inline-empty">
              <Icon className="inline-icon" name="edit" />
              <p>Belum ada latihan selesai. Jawaban tetap tercatat untuk melihat penguasaan soal.</p>
            </div>
          ) : (
            <div className="history-list">
              {[...state.progress.practiceHistory].reverse().map((record) => {
                const unit = findUnit(record.unitId);
                return (
                  <article className="history-row" key={record.id}>
                    <div className="history-subject-icon">{unit?.subject.title.slice(0, 1) ?? "?"}</div>
                    <div className="history-details">
                      <strong>{unit?.unit.title ?? "Materi latihan"}</strong>
                      <small>{new Date(record.completedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} · {record.totalQuestions} soal · nilai percobaan pertama</small>
                    </div>
                    <span className={`history-score ${record.score >= 80 ? "score-good" : ""}`}>{record.score}%</span>
                  </article>
                );
              })}
            </div>
          )}
        </article>

        <aside className="next-step-card">
          <span className="next-step-icon"><Icon name="book" /></span>
          <p className="eyebrow">Langkah selanjutnya</p>
          {reviewCount > 0 ? (
            <>
              <h2>Perkuat soal yang belum dikuasai</h2>
              <p>Ada <strong>{reviewCount} soal</strong> yang pernah dijawab salah. Pilih tombol perbaikan pada unit di atas, lalu jawab lagi sampai benar.</p>
            </>
          ) : suggestion ? (
            <>
              <h2>Yuk lanjutkan belajar</h2>
              <p>Materi berikutnya yang bisa kamu pelajari adalah <strong>{suggestion.lesson.title}</strong> di {suggestion.subject.title}.</p>
            </>
          ) : (
            <>
              <h2>Semua materi sudah dibaca!</h2>
              <p>Hebat. Coba ulangi latihan untuk memperkuat pemahamanmu.</p>
            </>
          )}
        </aside>
      </section>
    </div>
  );
}
