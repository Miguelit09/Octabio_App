import { describe, expect, it } from "vitest";
import { loadAllPrograms } from "./content-loader";

describe("seed MVP secundaria (loadAllPrograms)", () => {
  it("carga programas secundaria con motores reales, tipos avanzados y conceptIds", () => {
    const tables = loadAllPrograms();

    expect(tables.programs.length).toBeGreaterThanOrEqual(1);
    expect(tables.programs.every((p) => p.level === "secundaria")).toBe(true);

    expect(tables.missions.length).toBeGreaterThanOrEqual(1);
    expect(tables.microLessons.length).toBeGreaterThanOrEqual(2);
    expect(tables.steps.length).toBeGreaterThanOrEqual(1);

    const engineIds = new Set(tables.steps.map((s) => s.engineId));
    expect(engineIds.has("quiz")).toBe(true);
    expect(engineIds.has("param_sandbox")).toBe(true);
    expect(engineIds.has("media_player")).toBe(true);

    const stepTypes = new Set(tables.steps.map((s) => s.type));
    expect(
      stepTypes.has("debug") ||
        stepTypes.has("optimize") ||
        stepTypes.has("synthesize"),
    ).toBe(true);

    expect(tables.steps.every((s) => s.conceptIds.length > 0)).toBe(true);

    const mediaWithSrc = tables.steps.filter(
      (s) =>
        s.engineId === "media_player" &&
        typeof s.payload.src === "string" &&
        s.payload.src.length > 0,
    );
    expect(mediaWithSrc.length).toBeGreaterThanOrEqual(1);

    const mediaKinds = new Set(
      mediaWithSrc.map((s) => s.payload.kind).filter((k) => typeof k === "string"),
    );
    expect(mediaKinds.has("image")).toBe(true);
    expect(mediaKinds.has("pdf")).toBe(true);
    expect(mediaKinds.has("video")).toBe(true);

    const hasLocalContent = mediaWithSrc.some(
      (s) => typeof s.payload.src === "string" && s.payload.src.startsWith("/content/"),
    );
    const hasHttps = mediaWithSrc.some(
      (s) => typeof s.payload.src === "string" && s.payload.src.startsWith("https://"),
    );
    expect(hasLocalContent).toBe(true);
    expect(hasHttps).toBe(true);

    const quizChallenge = tables.steps.find((s) => s.id === "st-2");
    expect(quizChallenge?.engineId).toBe("quiz");
    expect(quizChallenge?.type).toBe("challenge");
    expect(quizChallenge?.payload.mode).toBe("multiple_choice");

    const quizPredict = tables.steps.find((s) => s.id === "st-3");
    expect(quizPredict?.engineId).toBe("quiz");
    expect(quizPredict?.type).toBe("predict");
    expect(quizPredict?.payload.mode).toBe("numeric");
    expect(quizPredict?.payload.expectedValue).toBe(6);

    const sandboxObserve = tables.steps.find((s) => s.id === "st-3b");
    expect(sandboxObserve?.engineId).toBe("param_sandbox");
    expect(sandboxObserve?.type).toBe("observe");
    expect(Array.isArray(sandboxObserve?.payload.parameters)).toBe(true);

    const sandboxChallenge = tables.steps.find((s) => s.id === "st-4");
    expect(sandboxChallenge?.engineId).toBe("param_sandbox");
    expect(sandboxChallenge?.type).toBe("challenge");
    expect(sandboxChallenge?.payload.success).toMatchObject({
      kind: "target",
      parameterId: "rate",
      value: 5,
    });
  });
});
