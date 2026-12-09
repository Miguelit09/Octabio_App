export type Role = "estudiante" | "docente" | "admin";

/** Fuente única de literales de dominio (Zod reutiliza estos tuples). */
export const PROGRAM_LEVELS = ["primaria", "secundaria"] as const;
export type ProgramLevel = (typeof PROGRAM_LEVELS)[number];

export const STEP_TYPES = [
  "observe",
  "predict",
  "challenge",
  "debug",
  "optimize",
  "synthesize",
  "media",
] as const;
export type StepType = (typeof STEP_TYPES)[number];

export const ENGINE_IDS = [
  "quiz",
  "param_sandbox",
  "block_workspace",
  "spot_error",
  "media_player",
] as const;
export type EngineId = (typeof ENGINE_IDS)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  active: boolean;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Program {
  id: string;
  title: string;
  description: string;
  level: ProgramLevel;
  /** Enfoque temático (p. ej. algoritmia, aeroespacial). */
  focus: string;
  active: boolean;
  coverLabel: string;
}
export interface Mission {
  id: string;
  programId: string;
  title: string;
  description: string;
  order: number;
}
export interface MicroLesson {
  id: string;
  missionId: string;
  title: string;
  description: string;
  /** Duración objetivo en UI, p. ej. "5 min". */
  durationLabel?: string;
  order: number;
}
/** Tarjeta de principio en pasos `synthesize` (contrato editorial; sin colección KnowledgeCard aún). */
export interface PrincipleCard {
  title: string;
  body: string;
}

export interface Step {
  id: string;
  microLessonId: string;
  title: string;
  type: StepType;
  engineId: EngineId;
  /** Payload JSON del motor; formas tipadas en `src/engines/payloads.ts` / docs/engines.md. */
  payload: Record<string, unknown>;
  conceptIds: string[];
  order: number;
  /**
   * Si es true, no es requisito para completar la micro-lección.
   * Usar en pasos `optimize` (criterio del issue #2).
   */
  optional?: boolean;
  /** Solo válido cuando `type` es `synthesize`. */
  principleCard?: PrincipleCard;
}

/** Resultado evaluable de un intento (no incluye cierre `completed` de media). */
export type AttemptOutcome = "correct" | "incorrect";

/**
 * Telemetría de intento por paso (preparación SRS V1.1).
 * Completar el paso no borra estos registros.
 */
export interface StepAttempt {
  stepId: string;
  /** ISO-8601 */
  timestamp: string;
  outcome: AttemptOutcome;
  /** 1-based, ilimitados reintentos por paso dentro de la inscripción. */
  attemptNumber: number;
}

export interface Enrollment {
  id: string;
  userId: string;
  programId: string;
  completedStepIds: string[];
  /** Historial de intentos; sobrevive a `completeStep`. */
  stepAttempts: StepAttempt[];
}
export interface Group {
  id: string;
  name: string;
  programId: string;
  teacherId: string;
  studentIds: string[];
}
export interface AppData {
  users: User[];
  categories: Category[];
  programs: Program[];
  missions: Mission[];
  microLessons: MicroLesson[];
  steps: Step[];
  enrollments: Enrollment[];
  groups: Group[];
}
export interface AppState {
  data: AppData;
  sessionUserId: string | null;
}
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}
