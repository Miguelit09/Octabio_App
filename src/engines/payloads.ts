/**
 * Contratos de `payload` por `engineId` (issue #4).
 * La tabla narrativa vive en `docs/engines.md`; aquí están los tipos canónicos.
 */

export interface QuizOption {
  id: string;
  label: string;
}

export type QuizMode = "multiple_choice" | "true_false" | "numeric";

interface QuizFeedback {
  prompt: string;
  feedbackCorrect?: string;
  feedbackIncorrect?: string;
}

/** Opción múltiple (legado del seed sin `mode` → este modo). */
export interface QuizMultipleChoicePayload extends QuizFeedback {
  mode: "multiple_choice";
  options: QuizOption[];
  correctOptionId: string;
}

/** Verdadero / falso. */
export interface QuizTrueFalsePayload extends QuizFeedback {
  mode: "true_false";
  correctAnswer: boolean;
}

/** Valor numérico con tolerancia opcional. */
export interface QuizNumericPayload extends QuizFeedback {
  mode: "numeric";
  expectedValue: number;
  tolerance?: number;
  unit?: string;
}

/** Motor `quiz` — modos MVP (issues #4 / #9). */
export type QuizPayload =
  | QuizMultipleChoicePayload
  | QuizTrueFalsePayload
  | QuizNumericPayload;

/** Un control del sandbox: rango, valor inicial e incremento. */
export interface ParamSandboxParameter {
  id: string;
  label: string;
  min: number;
  max: number;
  /** Valor inicial del control al montar. */
  initial: number;
  /** Incremento del control (atributo HTML `step` del range). */
  step?: number;
  unit?: string;
}

/** Criterio de éxito declarable en el payload (#10). */
export type ParamSandboxSuccessCriteria =
  | {
      kind: "target";
      parameterId: string;
      value: number;
      tolerance?: number;
    }
  | {
      kind: "range";
      parameterId: string;
      min: number;
      max: number;
    };

/**
 * Motor `param_sandbox` — parámetros, rangos y criterio de éxito (#4 / #10).
 * El shape legado `{ label, min, max, target }` se normaliza en `readParamSandboxPayload`.
 */
export interface ParamSandboxPayload {
  prompt?: string;
  parameters: ParamSandboxParameter[];
  success: ParamSandboxSuccessCriteria;
}

export type MediaKind = "video" | "pdf" | "image";

/** Motor `media_player` — src local (`/content/...`) o HTTPS (#4 / #11). */
export interface MediaPlayerPayload {
  kind?: MediaKind;
  src?: string;
  caption?: string;
}

/**
 * Payload compartido de stubs MVP.
 * `stub` es marcador editorial en el JSON; la UI de stub no lo ramifica.
 */
export interface StubPayload {
  stub?: boolean;
  prompt?: string;
}

export type BlockWorkspacePayload = StubPayload;
export type SpotErrorPayload = StubPayload;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function asNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function asBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

/**
 * Interpreta payload de quiz (opción múltiple / V-F / numérico).
 * Campos ausentes → defaults tolerantes (el visor no crashea; validación estricta → loader/Zod).
 */
export function readQuizPayload(raw: Record<string, unknown>): QuizPayload {
  const prompt = asString(raw.prompt) ?? "";
  const feedbackCorrect = asString(raw.feedbackCorrect);
  const feedbackIncorrect = asString(raw.feedbackIncorrect);
  const modeRaw = asString(raw.mode);

  if (modeRaw === "true_false") {
    return {
      mode: "true_false",
      prompt,
      correctAnswer: asBoolean(raw.correctAnswer) ?? false,
      feedbackCorrect,
      feedbackIncorrect,
    };
  }

  if (modeRaw === "numeric") {
    return {
      mode: "numeric",
      prompt,
      expectedValue: asNumber(raw.expectedValue) ?? 0,
      tolerance: asNumber(raw.tolerance),
      unit: asString(raw.unit),
      feedbackCorrect,
      feedbackIncorrect,
    };
  }

  const optionsRaw = Array.isArray(raw.options) ? raw.options : [];
  const options: QuizOption[] = optionsRaw.flatMap((item) => {
    if (!isRecord(item)) return [];
    const id = asString(item.id);
    const label = asString(item.label);
    if (!id || !label) return [];
    return [{ id, label }];
  });
  return {
    mode: "multiple_choice",
    prompt,
    options,
    correctOptionId: asString(raw.correctOptionId) ?? "",
    feedbackCorrect,
    feedbackIncorrect,
  };
}

export function readParamSandboxPayload(raw: Record<string, unknown>): ParamSandboxPayload {
  const prompt = asString(raw.prompt);
  const fromList = readParamSandboxParameters(raw.parameters);
  if (fromList.length > 0) {
    return {
      prompt,
      parameters: fromList,
      success: readParamSandboxSuccess(raw.success, fromList[0]!.id),
    };
  }

  // Shape legado del seed (#4): un solo parámetro plano.
  const min = asNumber(raw.min) ?? 0;
  const max = asNumber(raw.max) ?? Math.max(min, 1);
  const initial = clamp(asNumber(raw.initial) ?? min, min, max);
  const parameter: ParamSandboxParameter = {
    id: "p0",
    label: asString(raw.label) ?? "Parámetro",
    min,
    max,
    initial,
    step: asNumber(raw.step),
    unit: asString(raw.unit),
  };
  const target = asNumber(raw.target) ?? min;
  return {
    prompt,
    parameters: [parameter],
    success: {
      kind: "target",
      parameterId: parameter.id,
      value: target,
      tolerance: asNumber(raw.tolerance),
    },
  };
}

function readParamSandboxParameters(raw: unknown): ParamSandboxParameter[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item, index) => {
    if (!isRecord(item)) return [];
    const min = asNumber(item.min) ?? 0;
    const max = asNumber(item.max) ?? Math.max(min, 1);
    const id = asString(item.id) ?? `p${index}`;
    const label = asString(item.label) ?? `Parámetro ${index + 1}`;
    const initial = clamp(asNumber(item.initial) ?? min, min, max);
    return [
      {
        id,
        label,
        min,
        max,
        initial,
        step: asNumber(item.step),
        unit: asString(item.unit),
      },
    ];
  });
}

function readParamSandboxSuccess(
  raw: unknown,
  fallbackParameterId: string,
): ParamSandboxSuccessCriteria {
  if (!isRecord(raw)) {
    return { kind: "target", parameterId: fallbackParameterId, value: 0 };
  }
  const parameterId = asString(raw.parameterId) ?? fallbackParameterId;
  if (asString(raw.kind) === "range") {
    const min = asNumber(raw.min) ?? 0;
    const max = asNumber(raw.max) ?? min;
    return { kind: "range", parameterId, min, max };
  }
  return {
    kind: "target",
    parameterId,
    value: asNumber(raw.value) ?? 0,
    tolerance: asNumber(raw.tolerance),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function readMediaPlayerPayload(raw: Record<string, unknown>): MediaPlayerPayload {
  const kindRaw = asString(raw.kind);
  const kind: MediaKind | undefined =
    kindRaw === "video" || kindRaw === "pdf" || kindRaw === "image" ? kindRaw : undefined;
  return {
    kind,
    src: asString(raw.src),
    caption: asString(raw.caption),
  };
}

export function readStubPayload(raw: Record<string, unknown>): StubPayload {
  return {
    stub: asBoolean(raw.stub) ?? true,
    prompt: asString(raw.prompt),
  };
}
