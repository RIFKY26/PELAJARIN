import { describe, expect, it } from "vitest";
import { resolveAdaptiveUi, resolveTimeContext } from "./adaptiveUi";
import type { UserPreferences } from "./models";

const preferences: UserPreferences = {
  theme: "light",
  textScale: "normal",
  contextMode: "focus",
  timeMode: "auto",
};

describe("adaptive UI rules", () => {
  it("uses morning from 6 AM and switches to night at 6 PM", () => {
    expect(resolveTimeContext("auto", 6)).toBe("morning");
    expect(resolveTimeContext("auto", 17)).toBe("morning");
    expect(resolveTimeContext("auto", 18)).toBe("night");
    expect(resolveTimeContext("auto", 2)).toBe("night");
  });

  it("respects simulated time and keeps theme changes under explicit user control", () => {
    const night = resolveAdaptiveUi(
      { ...preferences, timeMode: "night" },
      11,
      "portrait",
      390,
    );
    const optedInDark = resolveAdaptiveUi(
      { ...preferences, timeMode: "night", theme: "dark" },
      11,
      "portrait",
      390,
    );

    expect(night.homePriority).toBe("summary");
    expect(night.suggestDarkTheme).toBe(true);
    expect(night.theme).toBe("light");
    expect(optedInDark.suggestDarkTheme).toBe(false);
    expect(optedInDark.theme).toBe("dark");
  });

  it("uses side navigation on landscape and bottom navigation on narrow portrait screens", () => {
    expect(resolveAdaptiveUi(preferences, 12, "landscape", 667).navigationLayout)
      .toBe("side");
    expect(resolveAdaptiveUi(preferences, 12, "portrait", 390).navigationLayout)
      .toBe("bottom");
  });
});
