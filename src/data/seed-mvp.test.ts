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
  });
});
