/**
 * Seam: progreso de continuación en la jerarquía Programa → Misión → Micro-lección → Paso
 * (issue #7: aula/continuación abre la siguiente micro-lección pendiente).
 */
import { describe, expect, it } from "vitest";
import { nextPendingStep } from "./program-tree";
import type { AppData, MicroLesson, Mission, Program, Step } from "./types";

function fixture(): AppData {
  const program: Program = {
    id: "prog-1",
    title: "Demo",
    description: "d",
    level: "secundaria",
    focus: "algoritmia",
    active: true,
    coverLabel: "Demo",
  };
  const mission: Mission = {
    id: "mis-1",
    programId: "prog-1",
    title: "Misión 1",
    description: "d",
    order: 1,
  };
  const ml1: MicroLesson = {
    id: "ml-1",
    missionId: "mis-1",
    title: "Micro 1",
    description: "d",
    order: 1,
  };
  const ml2: MicroLesson = {
    id: "ml-2",
    missionId: "mis-1",
    title: "Micro 2",
    description: "d",
    order: 2,
  };
  const steps: Step[] = [
    {
      id: "st-1",
      microLessonId: "ml-1",
      title: "Paso 1",
      type: "observe",
      engineId: "media_player",
      payload: {},
      conceptIds: [],
      order: 1,
    },
    {
      id: "st-2",
      microLessonId: "ml-1",
      title: "Paso 2",
      type: "challenge",
      engineId: "quiz",
      payload: {},
      conceptIds: [],
      order: 2,
    },
    {
      id: "st-opt",
      microLessonId: "ml-1",
      title: "Optimizar",
      type: "optimize",
      engineId: "param_sandbox",
      payload: {},
      conceptIds: [],
      order: 3,
      optional: true,
    },
    {
      id: "st-3",
      microLessonId: "ml-2",
      title: "Paso 3",
      type: "predict",
      engineId: "quiz",
      payload: {},
      conceptIds: [],
      order: 1,
    },
  ];

  return {
    categories: [],
    users: [],
    programs: [program],
    missions: [mission],
    microLessons: [ml1, ml2],
    steps,
    enrollments: [],
    groups: [],
  };
}

describe("nextPendingStep", () => {
  it("devuelve el primer paso requerido incompleto y su micro-lección", () => {
    const data = fixture();
    const pending = nextPendingStep(data, "prog-1", []);
    expect(pending).not.toBeNull();
    expect(pending!.step.id).toBe("st-1");
    expect(pending!.microLesson.id).toBe("ml-1");
    expect(pending!.mission.id).toBe("mis-1");
  });

  it("salta pasos requeridos ya completados y abre la siguiente micro-lección", () => {
    const data = fixture();
    const pending = nextPendingStep(data, "prog-1", ["st-1", "st-2"]);
    expect(pending).not.toBeNull();
    expect(pending!.step.id).toBe("st-3");
    expect(pending!.microLesson.id).toBe("ml-2");
  });

  it("ignora pasos opcionales al decidir la continuación", () => {
    const data = fixture();
    const pending = nextPendingStep(data, "prog-1", ["st-1", "st-2", "st-3"]);
    expect(pending).toBeNull();
  });

  it("continúa dentro de la misma micro-lección si queda un paso requerido", () => {
    const data = fixture();
    const pending = nextPendingStep(data, "prog-1", ["st-1"]);
    expect(pending).not.toBeNull();
    expect(pending!.step.id).toBe("st-2");
    expect(pending!.microLesson.id).toBe("ml-1");
  });
});
