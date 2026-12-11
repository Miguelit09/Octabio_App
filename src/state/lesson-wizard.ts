import type { EngineAttemptResult } from "../engines/types";
import type { AppData, Step, StepType } from "./types";

/** Pasos de una micro-lección en orden editorial. */
export function stepsInMicroLesson(data: AppData, microLessonId: string): Step[] {
  return data.steps
    .filter((s) => s.microLessonId === microLessonId)
    .sort((a, b) => a.order - b.order);
}

export interface WizardNeighbors {
  previousId: string | null;
  nextId: string | null;
}

export interface AdvanceOptions {
  /** El paso ya figura en `completedStepIds`. */
  alreadyCompleted: boolean;
  /** El motor (o UI de reconocimiento) satisfizo el criterio de este turno. */
  sessionSatisfied: boolean;
}

const CONTINUE_WITH_COMPLETED: ReadonlySet<StepType> = new Set([
  "observe",
  "media",
  "synthesize",
]);

const CONTINUE_WITH_CORRECT: ReadonlySet<StepType> = new Set([
  "predict",
  "challenge",
  "debug",
]);

/**
 * Un paso está desbloqueado si todos los pasos **requeridos** anteriores
 * de la misma micro-lección están completados. Los opcionales no bloquean.
 */
export function isStepUnlocked(
  steps: readonly Step[],
  completedStepIds: readonly string[],
  stepId: string,
): boolean {
  const index = steps.findIndex((s) => s.id === stepId);
  if (index < 0) return false;
  const completed = new Set(completedStepIds);
  for (let i = 0; i < index; i++) {
    const prev = steps[i]!;
    if (prev.optional) continue;
    if (!completed.has(prev.id)) return false;
  }
  return true;
}

/** Vecinos inmediatos dentro del orden de la micro-lección. */
export function wizardNeighbors(
  steps: readonly Step[],
  stepId: string,
): WizardNeighbors {
  const index = steps.findIndex((s) => s.id === stepId);
  if (index < 0) {
    return { previousId: null, nextId: null };
  }
  return {
    previousId: index > 0 ? steps[index - 1]!.id : null,
    nextId: index < steps.length - 1 ? steps[index + 1]!.id : null,
  };
}

/**
 * ¿Puede el alumno pulsar Continuar?
 * - Paso opcional: sí (no bloquea la lección).
 * - Ya completado o sesión satisfecha: sí.
 */
export function canAdvanceFromStep(step: Step, opts: AdvanceOptions): boolean {
  if (step.optional) return true;
  return opts.alreadyCompleted || opts.sessionSatisfied;
}

/**
 * Criterio de “continuar” según tipo de paso y resultado del motor.
 * `incorrect` nunca satisface; `optimize` acepta acierto o cierre.
 */
export function isSatisfyingEngineResult(
  step: Step,
  status: EngineAttemptResult["status"],
): boolean {
  if (status === "incorrect") return false;
  if (CONTINUE_WITH_COMPLETED.has(step.type)) {
    return status === "completed";
  }
  if (CONTINUE_WITH_CORRECT.has(step.type)) {
    return status === "correct";
  }
  return status === "correct" || status === "completed";
}
