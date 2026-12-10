import type { AppData, MicroLesson, Mission, Step } from "./types";

export interface MicroLessonBranch {
  microLesson: MicroLesson;
  steps: Step[];
}

export interface MissionBranch {
  mission: Mission;
  microLessons: MicroLessonBranch[];
}

/** Siguiente paso requerido incompleto (y su micro-lección/misión) en orden del programa. */
export interface PendingStepRef {
  mission: Mission;
  microLesson: MicroLesson;
  step: Step;
}

/** Jerarquía ordenada de un programa (misiones → micro-lecciones → pasos). */
export function programOutline(data: AppData, programId: string): MissionBranch[] {
  return data.missions
    .filter((m) => m.programId === programId)
    .sort((a, b) => a.order - b.order)
    .map((mission) => ({
      mission,
      microLessons: data.microLessons
        .filter((ml) => ml.missionId === mission.id)
        .sort((a, b) => a.order - b.order)
        .map((microLesson) => ({
          microLesson,
          steps: data.steps
            .filter((s) => s.microLessonId === microLesson.id)
            .sort((a, b) => a.order - b.order),
        })),
    }));
}

export function stepsForProgram(data: AppData, programId: string): Step[] {
  return programOutline(data, programId).flatMap((branch) =>
    branch.microLessons.flatMap((ml) => ml.steps),
  );
}

export function requiredStepIdsInMicroLesson(data: AppData, microLessonId: string): string[] {
  return data.steps
    .filter((s) => s.microLessonId === microLessonId && !s.optional)
    .sort((a, b) => a.order - b.order)
    .map((s) => s.id);
}

export function requiredStepIdsInMission(data: AppData, missionId: string): string[] {
  const microIds = data.microLessons
    .filter((ml) => ml.missionId === missionId)
    .map((ml) => ml.id);
  return data.steps
    .filter((s) => microIds.includes(s.microLessonId) && !s.optional)
    .map((s) => s.id);
}

export function requiredStepIdsInProgram(data: AppData, programId: string): string[] {
  return programOutline(data, programId).flatMap((branch) =>
    branch.microLessons.flatMap((ml) =>
      ml.steps.filter((s) => !s.optional).map((s) => s.id),
    ),
  );
}

/**
 * Primera micro-lección pendiente vía su primer paso requerido incompleto.
 * Los pasos `optional` no cuentan para la continuación.
 */
export function nextPendingStep(
  data: AppData,
  programId: string,
  completedStepIds: string[],
): PendingStepRef | null {
  const completed = new Set(completedStepIds);
  for (const { mission, microLessons } of programOutline(data, programId)) {
    for (const { microLesson, steps } of microLessons) {
      for (const step of steps) {
        if (step.optional) continue;
        if (!completed.has(step.id)) {
          return { mission, microLesson, step };
        }
      }
    }
  }
  return null;
}
