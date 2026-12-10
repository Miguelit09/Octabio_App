/**
 * Seam: navegación lineal de micro-lección (issue #8).
 * Contrato público: desbloqueo, vecinos atrás/adelante y criterio para Continuar.
 */
import { describe, expect, it } from "vitest";
import {
  canAdvanceFromStep,
  isSatisfyingEngineResult,
  isStepUnlocked,
  wizardNeighbors,
} from "./lesson-wizard";
import type { Step } from "./types";

function step(partial: Partial<Step> & Pick<Step, "id" | "order">): Step {
  return {
    microLessonId: "ml-1",
    title: partial.id,
    type: "observe",
    engineId: "media_player",
    payload: {},
    conceptIds: ["c1"],
    ...partial,
  };
}

const ordered: Step[] = [
  step({ id: "a", order: 1, type: "observe" }),
  step({ id: "b", order: 2, type: "challenge" }),
  step({ id: "opt", order: 3, type: "optimize", optional: true }),
  step({ id: "c", order: 4, type: "synthesize" }),
];

describe("isStepUnlocked", () => {
  it("deja libre el primer paso sin progreso", () => {
    expect(isStepUnlocked(ordered, [], "a")).toBe(true);
  });

  it("bloquea un paso futuro si el requerido anterior no está completo", () => {
    expect(isStepUnlocked(ordered, [], "b")).toBe(false);
    expect(isStepUnlocked(ordered, ["a"], "b")).toBe(true);
  });

  it("no exige completar un optimize opcional para desbloquear el siguiente", () => {
    expect(isStepUnlocked(ordered, ["a", "b"], "c")).toBe(true);
    expect(isStepUnlocked(ordered, ["a", "b"], "opt")).toBe(true);
  });

  it("permite revisitar pasos ya alcanzables (atrás)", () => {
    expect(isStepUnlocked(ordered, ["a", "b"], "a")).toBe(true);
  });
});

describe("wizardNeighbors", () => {
  it("devuelve anterior y siguiente en orden de la micro-lección", () => {
    expect(wizardNeighbors(ordered, "b")).toEqual({
      previousId: "a",
      nextId: "opt",
    });
    expect(wizardNeighbors(ordered, "a")).toEqual({
      previousId: null,
      nextId: "b",
    });
    expect(wizardNeighbors(ordered, "c")).toEqual({
      previousId: "opt",
      nextId: null,
    });
  });
});

describe("canAdvanceFromStep", () => {
  it("permite Continuar si el paso ya está completado", () => {
    expect(
      canAdvanceFromStep(ordered[1]!, {
        alreadyCompleted: true,
        sessionSatisfied: false,
      }),
    ).toBe(true);
  });

  it("exige satisfacción de sesión en un paso obligatorio incompleto", () => {
    expect(
      canAdvanceFromStep(ordered[1]!, {
        alreadyCompleted: false,
        sessionSatisfied: false,
      }),
    ).toBe(false);
    expect(
      canAdvanceFromStep(ordered[1]!, {
        alreadyCompleted: false,
        sessionSatisfied: true,
      }),
    ).toBe(true);
  });

  it("permite saltar un optimize opcional sin completarlo", () => {
    expect(
      canAdvanceFromStep(ordered[2]!, {
        alreadyCompleted: false,
        sessionSatisfied: false,
      }),
    ).toBe(true);
  });
});

describe("isSatisfyingEngineResult", () => {
  it("observe/media/synthesize se satisfacen con completed", () => {
    expect(isSatisfyingEngineResult(ordered[0]!, "completed")).toBe(true);
    expect(isSatisfyingEngineResult(ordered[0]!, "correct")).toBe(false);
    expect(isSatisfyingEngineResult(ordered[3]!, "completed")).toBe(true);
  });

  it("predict/challenge/debug se satisfacen con correct", () => {
    const challenge = ordered[1]!;
    expect(isSatisfyingEngineResult(challenge, "correct")).toBe(true);
    expect(isSatisfyingEngineResult(challenge, "incorrect")).toBe(false);
    expect(isSatisfyingEngineResult(challenge, "completed")).toBe(false);
  });

  it("optimize acepta correct o completed", () => {
    const opt = ordered[2]!;
    expect(isSatisfyingEngineResult(opt, "correct")).toBe(true);
    expect(isSatisfyingEngineResult(opt, "completed")).toBe(true);
  });
});
