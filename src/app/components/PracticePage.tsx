import { useMemo, useState } from "react";
import type { PracticeQuestion, PracticeRecord } from "../../domain/models";
import { isCorrectAnswer } from "../../domain/practice";
import Icon from "./Icon";

interface PracticePageProps {
  unitId: string;
  unitTitle: string;
  questions: PracticeQuestion[];
  onExit: () => void;
  onQuestionAnswered: (questionId: string, correct: boolean) => void;
  onComplete: (record: PracticeRecord) => void;
}

export default function PracticePage({
  unitId,
  unitTitle,
  questions,
  onExit,
  onQuestionAnswered,
  onComplete,
}: PracticePageProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedQuestionIds, setMissedQuestionIds] = useState<string[]>([]);
  const [retryQuestionIds, setRetryQuestionIds] = useState<string[] | null>(null);
  const [finished, setFinished] = useState(false);
  const activeQuestions = retryQuestionIds
    ? questions.filter((item) => retryQuestionIds.includes(item.id))
    : questions;
  const question = activeQuestions[questionIndex];

  const score = useMemo(
    () => Math.round((correctCount / Math.max(1, activeQuestions.length)) * 100),
    [activeQuestions.length, correctCount],
  );

  if (finished) {
    const mastery =
      score >= 80
        ? { label: "Materi dikuasai", detail: "Hebat! Kamu sudah memahami unit ini.", className: "mastery-high" }
        : score >= 50
          ? { label: "Terus berlatih", detail: "Kamu sudah memahami sebagian besar konsep. Coba ulas kembali rangkuman.", className: "mastery-medium" }
          : { label: "Perlu mengulang", detail: "Tidak apa-apa. Baca kembali materi lalu coba latihan sekali lagi.", className: "mastery-low" };

    return (
      <div className="page-content practice-page">
        <section className="result-card">
          <p className="eyebrow">Latihan selesai</p>
          <h1>Usaha yang bagus!</h1>
          <div className="score-display"><strong>{score}%</strong><span>skor latihan</span></div>
          <p className="score-caption">{correctCount} dari {activeQuestions.length} benar pada percobaan pertama</p>
          <p className="score-caption" role="status">
            {missedQuestionIds.length > 0
              ? `${missedQuestionIds.length} soal belum tepat. Kamu bisa mengulang soal tersebut saja.`
              : "Semua soal dijawab benar. Hebat!"}
          </p>
          <div className={`mastery-banner ${mastery.className}`}>
            <strong>{mastery.label}</strong>
            <span>{mastery.detail}</span>
          </div>
          <div className="result-actions">
            <button className="secondary-button" onClick={onExit} type="button">Kembali belajar</button>
            {missedQuestionIds.length > 0 && (
              <button
                className="primary-button"
                onClick={() => {
                  setRetryQuestionIds(missedQuestionIds);
                  setMissedQuestionIds([]);
                  setQuestionIndex(0);
                  setAnswer("");
                  setSubmitted(false);
                  setCorrectCount(0);
                  setFinished(false);
                }}
                type="button"
              >
                Ulangi {missedQuestionIds.length} soal yang salah
                <Icon className="button-icon" name="arrow-right" />
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="page-content">
        <section className="empty-state">
          <h2>Latihan belum tersedia</h2>
          <p>Belum ada soal untuk unit ini.</p>
          <button className="secondary-button" onClick={onExit} type="button">Kembali</button>
        </section>
      </div>
    );
  }

  const isCorrect = submitted && isCorrectAnswer(question, answer);

  function submitAnswer() {
    if (!answer.trim() || submitted) return;
    const correct = isCorrectAnswer(question, answer);
    if (correct) {
      setCorrectCount((count) => count + 1);
    } else {
      setMissedQuestionIds((ids) =>
        ids.includes(question.id) ? ids : [...ids, question.id],
      );
    }
    onQuestionAnswered(question.id, correct);
    setSubmitted(true);
  }

  function moveForward() {
    if (questionIndex === activeQuestions.length - 1) {
      const finalCorrectCount = correctCount;
      onComplete({
        id: crypto.randomUUID(),
        unitId,
        score: Math.round((finalCorrectCount / activeQuestions.length) * 100),
        totalQuestions: activeQuestions.length,
        completedAt: new Date().toISOString(),
      });
      setFinished(true);
      return;
    }

    setQuestionIndex((index) => index + 1);
    setAnswer("");
    setSubmitted(false);
  }

  return (
    <div className="page-content practice-page">
      <div className="practice-topline">
        <button className="back-button" onClick={onExit} type="button">
          <Icon className="button-icon" name="arrow-left" /> Keluar latihan
        </button>
        <span>{unitTitle}</span>
      </div>
      <section className="question-card">
        <div className="question-meta">
          <p className="eyebrow">Latihan pemahaman</p>
          <span>Soal {questionIndex + 1} dari {activeQuestions.length}</span>
        </div>
        <div className="question-progress">
          <span style={{ width: `${((questionIndex + 1) / activeQuestions.length) * 100}%` }} />
        </div>
        <h1>{question.prompt}</h1>

        {question.type === "multiple-choice" ? (
          <div className="answer-options" role="group" aria-label="Pilihan jawaban">
            {question.choices.map((choice, index) => {
              const isSelected = answer === choice;
              const isRightAnswer = submitted && choice === question.answer;
              return (
                <button
                  aria-pressed={isSelected}
                  className={`answer-option ${isSelected ? "selected" : ""} ${isRightAnswer ? "correct" : ""} ${submitted && isSelected && !isCorrect ? "incorrect" : ""}`}
                  disabled={submitted}
                  key={choice}
                  onClick={() => setAnswer(choice)}
                  type="button"
                >
                  <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                  <span>{choice}</span>
                  {isRightAnswer && <Icon className="answer-mark" name="check" />}
                </button>
              );
            })}
          </div>
        ) : (
          <label className="field-label answer-field" htmlFor="short-answer">
            Jawabanmu
            <input
              autoComplete="off"
              className={`text-input ${submitted ? (isCorrect ? "input-correct" : "input-incorrect") : ""}`}
              disabled={submitted}
              id="short-answer"
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !submitted) submitAnswer();
              }}
              placeholder="Ketik jawaban di sini"
              value={answer}
            />
          </label>
        )}

        {submitted && (
          <div className={`feedback-box ${isCorrect ? "feedback-correct" : "feedback-incorrect"}`} role="status">
            <strong>{isCorrect ? "Tepat sekali!" : "Belum tepat, yuk pahami bersama."}</strong>
            {!isCorrect && <span>Jawaban yang benar: {question.answer}</span>}
            <p>{question.explanation}</p>
          </div>
        )}

        <div className="question-actions">
          {!submitted ? (
            <button
              className="primary-button"
              disabled={!answer.trim()}
              onClick={submitAnswer}
              type="button"
            >
              Periksa jawaban <Icon className="button-icon" name="arrow-right" />
            </button>
          ) : (
            <button className="primary-button" onClick={moveForward} type="button">
              {questionIndex === activeQuestions.length - 1 ? "Lihat hasil" : "Soal berikutnya"}
              <Icon className="button-icon" name="arrow-right" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
