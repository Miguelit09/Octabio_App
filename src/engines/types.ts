import type { EngineId, Step } from "../state/types";

/**
 * Resultado de un intento o cierre del motor (contrato issue #4).
 * - `correct` / `incorrect`: evaluación (quiz, sandbox, …)
 * - `completed`: cierre sin acierto/fallo (p. ej. media «visto»)
 * Reportar resultado y completar pasan por `onResult`; el visor decide el progreso.
 */
export type EngineAttemptResult =
  | { status: "correct"; feedback?: string }
  | { status: "incorrect"; feedback?: string }
  | { status: "completed"; feedback?: string };

export interface EngineMountContext {
  step: Step;
  /** Intentos (`correct`/`incorrect`) o cierre (`completed`); el visor decide el progreso. */
  onResult: (result: EngineAttemptResult) => void;
}

/**
 * Contrato común: montar UI, reportar intentos y completar vía `ctx.onResult`.
 * Los stubs pueden montar sin emitir resultado todavía.
 */
export interface EngineRenderer {
  mount(host: HTMLElement, ctx: EngineMountContext): void;
}

export type ResolveEngineResult =
  | { ok: true; engineId: EngineId; renderer: EngineRenderer }
  | { ok: false; engineId: string; reason: "unknown_engine" };
