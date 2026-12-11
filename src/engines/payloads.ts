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

/** Motor `param_sandbox` — un parámetro con rango y objetivo (#4 / #10). */
export interface ParamSandboxPayload {
  label: string;
  min: number;
  max: number;
  /** Valor que cuenta como éxito cuando el alumno lo alcanza. */
  target: number;
  /** Incremento del control (atributo HTML `step` del range). */
  step?: number;
  unit?: string;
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
  const min = asNumber(raw.min) ?? 0;
  const max = asNumber(raw.max) ?? Math.max(min, 1);
  return {
    label: asString(raw.label) ?? "Parámetro",
    min,
    max,
    target: asNumber(raw.target) ?? min,
    step: asNumber(raw.step),
    unit: asString(raw.unit),
  };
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
