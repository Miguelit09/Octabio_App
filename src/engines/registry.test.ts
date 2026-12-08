import { describe, expect, it } from "vitest";
import { ENGINE_IDS } from "../state/types";
import { resolveEngine } from "./registry";

describe("resolveEngine", () => {
  it("resuelve cada engineId conocido a un renderer con mount", () => {
    for (const engineId of ENGINE_IDS) {
      const result = resolveEngine(engineId);
      expect(result.ok).toBe(true);
      if (!result.ok) continue;
      expect(result.engineId).toBe(engineId);
      expect(typeof result.renderer.mount).toBe("function");
    }
  });

  it("falla de forma controlada ante un engineId desconocido", () => {
    const result = resolveEngine("html_freeform");
    expect(result).toEqual({
      ok: false,
      engineId: "html_freeform",
      reason: "unknown_engine",
    });
  });
});
