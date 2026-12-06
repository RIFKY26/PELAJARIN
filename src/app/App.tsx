import { useEffect, useMemo, useState } from "react";
import AdaptationControls from "./components/AdaptationControls";
import Icon, { type IconName } from "./components/Icon";
import HomePage from "./components/HomePage";
import LearnPage from "./components/LearnPage";
import Onboarding from "./components/Onboarding";
import PracticePage from "./components/PracticePage";
import ProfilePage from "./components/ProfilePage";
import ProgressPage from "./components/ProgressPage";
import { findLesson, findUnit, getSubjectsForLevel } from "../domain/curriculum";
import { resolveAdaptiveUi } from "../domain/adaptiveUi";
import type {
  LearningUnit,
  Lesson,
  PracticeRecord,
  UserPreferences,
  TextScale,
  ThemePreference,
  UserProfile,
} from "../domain/models";
import type { ReactNode } from "react";
import { useAppState } from "./state/AppStateContext";

type Page = "home" | "learn" | "progress" | "profile" | "practice";
type PracticeReturnPage = "home" | "learn" | "progress";

export default function App() {
  const { state, dispatch, storageWarning } = useAppState();
  const [page, setPage] = useState<Page>("home");
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    state.progress.lastViewedLessonId,
  );
  const [practiceUnitId, setPracticeUnitId] = useState<string | null>(null);
  const [practiceQuestionIds, setPracticeQuestionIds] = useState<string[] | null>(
    null,
  );
  const [practiceReturnPage, setPracticeReturnPage] =
    useState<PracticeReturnPage>("home");
  const [notice, setNotice] = useState("");
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [viewport, setViewport] = useState(readViewport);

  useEffect(() => {
    const timerId = window.setInterval(() => setCurrentTime(new Date()), 60_000);
    return () => window.clearInterval(timerId);
  }, []);

  useEffect(() => {
    function updateViewport() {
      setViewport(readViewport());
    }

    window.addEventListener("resize", updateViewport);
    window.addEventListener("orientationchange", updateViewport);
    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("orientationchange", updateViewport);
    };
  }, []);

  const subjects = getSubjectsForLevel(
    state.profile?.educationLevel ?? "SMP",
  );
  const adaptiveUi = resolveAdaptiveUi(
    state.preferences,
    currentTime.getHours(),
    viewport.orientation,
    viewport.width,
  );
  const practiceUnit = findUnit(practiceUnitId);
  const practiceQuestions = useMemo(
    () => {
      const questions =
        practiceUnit?.unit.lessons.flatMap((lesson) => lesson.questions) ?? [];
      return practiceQuestionIds
        ? questions.filter((question) => practiceQuestionIds.includes(question.id))
        : questions;
    },
    [practiceUnit, practiceQuestionIds],
  );

  function openLesson(lesson: Lesson) {
    setSelectedLessonId(lesson.id);
    dispatch({ type: "lesson/read", lessonId: lesson.id });
    setPage("learn");
  }

  function updatePreferences(changes: Partial<UserPreferences>) {
    dispatch({ type: "preferences/updated", changes });
  }

  function openLearning() {
    const selectedLesson = findLesson(selectedLessonId);
    if (
      !selectedLesson ||
      !subjects.some((subject) => subject.id === selectedLesson.subject.id)
    ) {
      const firstLesson = subjects[0]?.units[0]?.lessons[0];
      if (firstLesson) openLesson(firstLesson);
      else setPage("learn");
    } else {
      setPage("learn");
    }
  }

  function openSubject(subjectId: string) {
    const subject = subjects.find((item) => item.id === subjectId);
    const firstLesson = subject?.units[0]?.lessons[0];
    if (firstLesson) openLesson(firstLesson);
  }

  function openPractice(
    unit: LearningUnit,
    questionIds?: string[],
    returnPage: PracticeReturnPage = "home",
  ) {
    setPracticeUnitId(unit.id);
    setPracticeQuestionIds(questionIds ?? null);
    setPracticeReturnPage(returnPage);
    setPage("practice");
  }

  function saveProfile(
    profile: UserProfile,
    preferences: { theme: ThemePreference; textScale: TextScale },
  ) {
    dispatch({ type: "profile/onboarded", profile });
    dispatch({ type: "preferences/updated", changes: preferences });
    setNotice("Preferensi berhasil disimpan.");
    setPage("home");
    window.setTimeout(() => setNotice(""), 3000);
  }

  if (!state.profile) {
    return (
      <>
        {storageWarning && <p className="storage-warning onboarding-warning" role="status">{storageWarning}</p>}
        <Onboarding
          onComplete={(profile, preferences) => saveProfile(profile, preferences)}
        />
      </>
    );
  }

  function readViewport(): {
    width: number;
    orientation: "portrait" | "landscape";
  } {
    const orientation = window.matchMedia("(orientation: landscape)").matches
      ? "landscape"
      : "portrait";
    return { width: window.innerWidth, orientation };
  }

  if (page === "practice" && practiceUnit) {
    return (
      <AppFrame
        activePage={page}
        onNavigate={setPage}
        profile={state.profile}
        state={state}
        adaptiveUi={adaptiveUi}
        onPreferencesChange={updatePreferences}
        storageWarning={storageWarning}
        notice={notice}
      >
        <PracticePage
          key={`${practiceUnit.unit.id}:${practiceQuestionIds?.join(",") ?? "all"}`}
          onComplete={(record: PracticeRecord) => dispatch({ type: "practice/completed", record })}
          onExit={() => setPage(practiceReturnPage)}
          onQuestionAnswered={(questionId, correct) =>
            dispatch({ type: "practice/question-answered", questionId, correct })
          }
          questions={practiceQuestions}
          unitId={practiceUnit.unit.id}
          unitTitle={practiceUnit.unit.title}
        />
      </AppFrame>
    );
  }

  return (
    <AppFrame
      activePage={page}
      onNavigate={(target) => {
        if (target === "learn") openLearning();
        else setPage(target);
      }}
      profile={state.profile}
      state={state}
      adaptiveUi={adaptiveUi}
      onPreferencesChange={updatePreferences}
      storageWarning={storageWarning}
      notice={notice}
    >
      {page === "home" && (
        <HomePage
          onOpenLesson={openLesson}
          onOpenPractice={(unit, questionIds) =>
            openPractice(unit, questionIds, "home")
          }
          onOpenProgress={() => setPage("progress")}
          onOpenSubject={(subjectId) =>
            subjectId ? openSubject(subjectId) : openLearning()
          }
          adaptiveUi={adaptiveUi}
          state={state}
        />
      )}
      {page === "learn" && (
        <LearnPage
          onSelectLesson={openLesson}
          onSelectSubject={openSubject}
          onStartPractice={(unitId, questionIds) => {
            const unit = findUnit(unitId);
            if (unit) openPractice(unit.unit, questionIds, "learn");
          }}
          practiceQuestionProgress={state.progress.practiceQuestionProgress}
          readLessonIds={state.progress.readLessonIds}
          contextMode={adaptiveUi.contextMode}
          notes={state.progress.lessonNotes}
          onSaveNote={(lessonId, note) =>
            dispatch({ type: "lesson/note-updated", lessonId, note })
          }
          selectedLessonId={selectedLessonId}
          subjects={subjects}
        />
      )}
      {page === "progress" && (
        <ProgressPage
          onPractice={(unitId, questionIds) => {
            const unit = findUnit(unitId);
            if (unit) openPractice(unit.unit, questionIds, "progress");
          }}
          state={state}
          subjects={subjects}
        />
      )}
      {page === "profile" && (
        <ProfilePage
          onSave={saveProfile}
          profile={state.profile}
          textScale={state.preferences.textScale}
          theme={state.preferences.theme}
        />
      )}
    </AppFrame>
  );
}

const navigationItems: { id: Exclude<Page, "practice">; label: string; icon: IconName }[] = [
  { id: "home", label: "Beranda", icon: "home" },
  { id: "learn", label: "Belajar", icon: "book" },
  { id: "progress", label: "Progres", icon: "chart" },
  { id: "profile", label: "Profil", icon: "user" },
];

function AppFrame({
  activePage,
  onNavigate,
  profile,
  state,
  adaptiveUi,
  onPreferencesChange,
  storageWarning,
  notice,
  children,
}: {
  activePage: Page;
  onNavigate: (page: Exclude<Page, "practice">) => void;
  profile: UserProfile;
  state: ReturnType<typeof useAppState>["state"];
  adaptiveUi: ReturnType<typeof resolveAdaptiveUi>;
  onPreferencesChange: (changes: Partial<UserPreferences>) => void;
  storageWarning: string | null;
  notice: string;
  children: ReactNode;
}) {
  const activeItem = navigationItems.find((item) => item.id === activePage);
  const [dismissedNightSuggestion, setDismissedNightSuggestion] = useState(false);

  return (
    <div
      className={`app-layout ${adaptiveUi.contextMode === "focus" ? "mode-focus" : "mode-explore"}`}
      data-context-mode={adaptiveUi.contextMode}
      data-layout-mode={adaptiveUi.navigationLayout}
      data-text-scale={adaptiveUi.textScale}
      data-theme={adaptiveUi.theme}
      data-time-context={adaptiveUi.timeContext}
    >
      <aside className="app-sidebar">
        <a className="brand" href="/" aria-label="PELAJARIN">
          <span className="brand-mark">P</span><span>PELAJARIN</span>
        </a>
        <p className="sidebar-caption">Ruang belajar</p>
        <nav aria-label="Navigasi utama" className="side-nav">
          {navigationItems.map((item) => (
            <button
              aria-current={activePage === item.id ? "page" : undefined}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              key={item.id}
              onClick={() => onNavigate(item.id)}
              type="button"
            >
              <Icon className="nav-icon" name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Icon className="sidebar-tip-icon" name="lightbulb" />
            <strong>Belajar sedikit, rutin.</strong>
            <small>Langkah kecil tetap berarti.</small>
          </div>
          <button className="sidebar-profile" onClick={() => onNavigate("profile")} type="button">
            <span className="avatar">{profile.displayName.slice(0, 1).toUpperCase()}</span>
            <span><strong>{profile.displayName}</strong><small>{profile.educationLevel}</small></span>
          </button>
        </div>
      </aside>
      <div className="app-main">
        <header className="app-topbar">
          <div>
            <span className="mobile-brand"><span className="brand-mark">P</span> PELAJARIN</span>
            <span className="desktop-breadcrumb">Ruang belajar <span>/</span> {activeItem?.label ?? "Latihan"}</span>
          </div>
          <div className="topbar-actions">
            <AdaptationControls
              onChange={onPreferencesChange}
              preferences={state.preferences}
              timeContext={adaptiveUi.timeContext}
            />
            <button className="top-profile-button" onClick={() => onNavigate("profile")} type="button">
              <span className="avatar">{profile.displayName.slice(0, 1).toUpperCase()}</span>
              <span>{profile.displayName}</span>
              <Icon className="profile-chevron" name="chevron-down" />
            </button>
          </div>
        </header>
        {adaptiveUi.suggestDarkTheme && !dismissedNightSuggestion && (
          <div className="night-suggestion" role="status">
            <Icon className="night-suggestion-icon" name="moon" />
            <span>Malam hari bisa lebih nyaman dengan tema gelap.</span>
            <button onClick={() => onPreferencesChange({ theme: "dark" })} type="button">
              Aktifkan tema gelap
            </button>
            <button
              aria-label="Tutup saran tema gelap"
              className="dismiss-suggestion"
              onClick={() => setDismissedNightSuggestion(true)}
              type="button"
            >
              <Icon className="dismiss-icon" name="close" />
            </button>
          </div>
        )}
        {(storageWarning || notice) && (
          <div className={storageWarning ? "storage-warning app-notice" : "success-notice"} role="status">
            {storageWarning ?? notice}
          </div>
        )}
        {children}
        <nav aria-label="Navigasi bawah" className="bottom-nav">
          {navigationItems.map((item) => (
            <button
              aria-current={activePage === item.id ? "page" : undefined}
              className={`bottom-nav-item ${activePage === item.id ? "active" : ""}`}
              key={item.id}
              onClick={() => onNavigate(item.id)}
              type="button"
            >
              <Icon className="bottom-nav-icon" name={item.icon} /><small>{item.label}</small>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
