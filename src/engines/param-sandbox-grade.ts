import type { ParamSandboxPayload, ParamSandboxSuccessCriteria } from "./payloads";
import type { EngineAttemptResult } from "./types";

export type ParamSandboxValues = Record<string, number>;

export type ParamSandboxAction = "check" | "continue";

/**
 * ¿Los valores actuales cumplen el criterio de éxito del payload?
 * Independiente del DOM: el renderer solo traduce sliders → valores.
 */
export function meetsParamSandboxSuccess(
  payload: ParamSandboxPayload,
  values: ParamSandboxValues,
): boolean {
  return evaluateSuccess(payload.success, values);
}

/** Evalúa el intento: correct si cumple el criterio, incorrect si no. */
export function gradeParamSandbox(
  payload: ParamSandboxPayload,
  values: ParamSandboxValues,
): "correct" | "incorrect" {
  return meetsParamSandboxSuccess(payload, values) ? "correct" : "incorrect";
}

/**
 * Traduce la acción UI al status que el wizard espera.
 * - "continue" (observe) → completed sin exigir ganar.
 * - "check" (challenge/optimize) → correct solo si cumple el criterio.
 * El renderer elige qué acciones ofrecer según `step.type`.
 */
export function paramSandboxAttemptStatus(
  meetsCriteria: boolean,
  action: ParamSandboxAction,
): EngineAttemptResult["status"] {
  if (action === "continue") return "completed";
  return meetsCriteria ? "correct" : "incorrect";
}

function evaluateSuccess(
  success: ParamSandboxSuccessCriteria,
  values: ParamSandboxValues,
): boolean {
  const value = values[success.parameterId];
  if (typeof value !== "number" || !Number.isFinite(value)) return false;

  if (success.kind === "range") {
    return value >= success.min && value <= success.max;
  }

  const tolerance = success.tolerance ?? 0;
  return Math.abs(value - success.value) <= tolerance;
}
