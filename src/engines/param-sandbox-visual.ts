import type {
  ParamSandboxParameter,
  ParamSandboxPayload,
  ParamSandboxSuccessCriteria,
} from "./payloads";
import { meetsParamSandboxSuccess, type ParamSandboxValues } from "./param-sandbox-grade";

export interface TrajectoryPoint {
  /** Coordenada normalizada 0..1 (izquierda → derecha). */
  x: number;
  /** Coordenada normalizada 0..1 (abajo → arriba). */
  y: number;
}

/** Banda de éxito normalizada (criterio `range`). */
export interface SuccessBand {
  yMin: number;
  yMax: number;
}

/** Estado visual 2D derivado del parámetro del criterio de éxito. */
export interface ParamSandboxVisualState {
  points: TrajectoryPoint[];
  successMarker: TrajectoryPoint;
  /** Zona vertical de umbral cuando el criterio es `range`. */
  successBand?: SuccessBand;
  inSuccessZone: boolean;
}

const SAMPLE_COUNT = 25;

/**
 * Trayectoria parabólica 2D anclada al parámetro de `success.parameterId`
 * (no al primero de la lista).
 */
export function computeParamSandboxVisual(
  payload: ParamSandboxPayload,
  values: ParamSandboxValues,
): ParamSandboxVisualState {
  const param = resolveSuccessParameter(payload);
  const min = param?.min ?? 0;
  const max = param?.max ?? 1;
  const current = param ? (values[param.id] ?? param.initial) : 0.5;
  const peakNorm = normalize(current, min, max);

  const points: TrajectoryPoint[] = [];
  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const t = i / (SAMPLE_COUNT - 1);
    points.push({
      x: t,
      y: parabola(t, peakNorm),
    });
  }

  return {
    points,
    successMarker: {
      x: 0.5,
      y: successMarkerY(payload.success, min, max),
    },
    successBand: successBandFor(payload.success, min, max),
    inSuccessZone: meetsParamSandboxSuccess(payload, values),
  };
}

function resolveSuccessParameter(
  payload: ParamSandboxPayload,
): ParamSandboxParameter | undefined {
  const id = payload.success.parameterId;
  return payload.parameters.find((p) => p.id === id) ?? payload.parameters[0];
}

function successMarkerY(
  success: ParamSandboxSuccessCriteria,
  min: number,
  max: number,
): number {
  if (success.kind === "range") {
    return normalize((success.min + success.max) / 2, min, max);
  }
  return normalize(success.value, min, max);
}

function successBandFor(
  success: ParamSandboxSuccessCriteria,
  min: number,
  max: number,
): SuccessBand | undefined {
  if (success.kind !== "range") return undefined;
  const yMin = normalize(success.min, min, max);
  const yMax = normalize(success.max, min, max);
  return { yMin: Math.min(yMin, yMax), yMax: Math.max(yMin, yMax) };
}

function normalize(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

/** Parábola con pico en x=0.5 e altura `peak` (0..1). */
function parabola(t: number, peak: number): number {
  const height = Math.min(1, Math.max(0, peak));
  return 4 * height * t * (1 - t);
}
