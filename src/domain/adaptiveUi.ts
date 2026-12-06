import type {
  ContextMode,
  TextScale,
  ThemePreference,
  TimeMode,
  UserPreferences,
} from "./models";

export type TimeContext = "morning" | "night";
export type NavigationLayout = "bottom" | "side";

export interface AdaptiveUi {
  theme: ThemePreference;
  textScale: TextScale;
  contextMode: ContextMode;
  timeContext: TimeContext;
  navigationLayout: NavigationLayout;
  homePriority: "practice" | "summary";
  suggestDarkTheme: boolean;
}

export function resolveTimeContext(
  timeMode: TimeMode,
  currentHour: number,
): TimeContext {
  if (timeMode === "morning" || timeMode === "night") return timeMode;
  return currentHour >= 18 || currentHour < 6 ? "night" : "morning";
}

export function resolveAdaptiveUi(
  preferences: UserPreferences,
  currentHour: number,
  orientation: "portrait" | "landscape",
  viewportWidth: number,
): AdaptiveUi {
  const timeContext = resolveTimeContext(preferences.timeMode, currentHour);
  return {
    theme: preferences.theme,
    textScale: preferences.textScale,
    contextMode: preferences.contextMode,
    timeContext,
    navigationLayout:
      orientation === "landscape" || viewportWidth > 740 ? "side" : "bottom",
    homePriority: timeContext === "night" ? "summary" : "practice",
    suggestDarkTheme: timeContext === "night" && preferences.theme === "light",
  };
}
