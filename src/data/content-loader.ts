import type { MicroLesson, Mission, Program, Step } from "../state/types";
import {
  missionFileSchema,
  programFileSchema,
  type MissionFile,
  type ProgramFile,
} from "./content-schema";

export interface ContentIssue {
  file: string;
  path: string;
  message: string;
}

export class ContentValidationError extends Error {
  readonly issues: ContentIssue[];

  constructor(issues: ContentIssue[]) {
    const summary = issues
      .map((i) => `${i.file} → ${i.path || "(root)"}: ${i.message}`)
      .join("\n");
    super(`Contenido JSON inválido:\n${summary}`);
    this.name = "ContentValidationError";
    this.issues = issues;
  }
}

export interface ProgramContentTables {
  programs: Program[];
  missions: Mission[];
  microLessons: MicroLesson[];
  steps: Step[];
}

function normalizePath(filePath: string): string {
  return filePath.replace(/\\/g, "/");
}

function zodIssuesToContentIssues(
  file: string,
  error: { issues: { path: PropertyKey[]; message: string }[] },
): ContentIssue[] {
  return error.issues.map((issue) => ({
    file: normalizePath(file),
    path: issue.path.map(String).join(".") || "(root)",
    message: issue.message,
  }));
}

/** Valida `program.json` y exige que `id` coincida con la carpeta del programa. */
export function parseProgramFile(
  data: unknown,
  filePath: string,
  expectedProgramId: string,
): ProgramFile {
  const parsed = programFileSchema.safeParse(data);
  if (!parsed.success) {
    throw new ContentValidationError(zodIssuesToContentIssues(filePath, parsed.error));
  }

  if (parsed.data.id !== expectedProgramId) {
    throw new ContentValidationError([
      {
        file: normalizePath(filePath),
        path: "id",
        message: `debe coincidir con la carpeta del programa ("${expectedProgramId}")`,
      },
    ]);
  }

  return parsed.data;
}

/** Valida un JSON de misión (con micro-lecciones y pasos anidados). */
export function parseMissionFile(
  data: unknown,
  filePath: string,
  expectedMissionId: string,
): MissionFile {
  const parsed = missionFileSchema.safeParse(data);
  if (!parsed.success) {
    throw new ContentValidationError(zodIssuesToContentIssues(filePath, parsed.error));
  }

  if (parsed.data.id !== expectedMissionId) {
    throw new ContentValidationError([
      {
        file: normalizePath(filePath),
        path: "id",
        message: `debe coincidir con el nombre del archivo ("${expectedMissionId}")`,
      },
    ]);
  }

  return parsed.data;
}

function flattenMission(
  programId: string,
  missionFile: MissionFile,
): Pick<ProgramContentTables, "missions" | "microLessons" | "steps"> {
  const mission: Mission = {
    id: missionFile.id,
    programId,
    title: missionFile.title,
    description: missionFile.description,
    order: missionFile.order,
  };

  const microLessons: MicroLesson[] = [];
  const steps: Step[] = [];

  for (const ml of missionFile.microLessons) {
    microLessons.push({
      id: ml.id,
      missionId: missionFile.id,
      title: ml.title,
      description: ml.description,
      durationLabel: ml.durationLabel,
      order: ml.order,
    });

    for (const step of ml.steps) {
      steps.push({
        id: step.id,
        microLessonId: ml.id,
        title: step.title,
        type: step.type,
        engineId: step.engineId,
        payload: step.payload,
        conceptIds: step.conceptIds,
        order: step.order,
        optional: step.optional,
        principleCard: step.principleCard,
      });
    }
  }

  return { missions: [mission], microLessons, steps };
}

export function assembleProgramContent(
  program: ProgramFile,
  missionFiles: MissionFile[],
): ProgramContentTables {
  const tables: ProgramContentTables = {
    programs: [
      {
        id: program.id,
        title: program.title,
        description: program.description,
        level: program.level,
        focus: program.focus,
        teacherId: program.teacherId,
        active: program.active,
        coverLabel: program.coverLabel,
      },
    ],
    missions: [],
    microLessons: [],
    steps: [],
  };

  for (const missionFile of missionFiles) {
    const flat = flattenMission(program.id, missionFile);
    tables.missions.push(...flat.missions);
    tables.microLessons.push(...flat.microLessons);
    tables.steps.push(...flat.steps);
  }

  assertUniqueIds(tables);
  return tables;
}

function assertUniqueIds(tables: ProgramContentTables): void {
  const issues: ContentIssue[] = [];

  function check(kind: string, ids: string[]): void {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) {
        issues.push({
          file: `content/programs/${tables.programs[0]?.id ?? "?"}`,
          path: kind,
          message: `id duplicado: "${id}"`,
        });
      }
      seen.add(id);
    }
  }

  check("missions", tables.missions.map((m) => m.id));
  check("microLessons", tables.microLessons.map((m) => m.id));
  check("steps", tables.steps.map((s) => s.id));

  if (issues.length > 0) {
    throw new ContentValidationError(issues);
  }
}

function programIdFromProgramPath(filePath: string): string {
  const normalized = normalizePath(filePath);
  const match = normalized.match(/content\/programs\/([^/]+)\/program\.json$/);
  if (!match) {
    throw new ContentValidationError([
      {
        file: normalized,
        path: "(root)",
        message: "ruta esperada: content/programs/<program-id>/program.json",
      },
    ]);
  }
  return match[1];
}

function missionIdFromMissionPath(filePath: string): string {
  const normalized = normalizePath(filePath);
  const match = normalized.match(
    /content\/programs\/([^/]+)\/missions\/([^/]+)\.json$/,
  );
  if (!match) {
    throw new ContentValidationError([
      {
        file: normalized,
        path: "(root)",
        message: "ruta esperada: content/programs/<program-id>/missions/<mission-id>.json",
      },
    ]);
  }
  return match[2];
}

function programIdFromMissionPath(filePath: string): string {
  const normalized = normalizePath(filePath);
  const match = normalized.match(/content\/programs\/([^/]+)\/missions\//);
  if (!match) {
    throw new ContentValidationError([
      {
        file: normalized,
        path: "(root)",
        message: "no se pudo inferir program-id desde la ruta de misión",
      },
    ]);
  }
  return match[1];
}

/**
 * Carga todos los programas bajo `content/programs/` vía glob de Vite.
 * Falla con ContentValidationError si algún JSON es inválido.
 */
export function loadAllPrograms(): ProgramContentTables {
  const programModules = import.meta.glob("../../content/programs/*/program.json", {
    eager: true,
    import: "default",
  }) as Record<string, unknown>;

  const missionModules = import.meta.glob(
    "../../content/programs/*/missions/*.json",
    {
      eager: true,
      import: "default",
    },
  ) as Record<string, unknown>;

  const merged: ProgramContentTables = {
    programs: [],
    missions: [],
    microLessons: [],
    steps: [],
  };

  const programIds = Object.keys(programModules)
    .map((path) => programIdFromProgramPath(path))
    .sort();

  for (const programId of programIds) {
    const programPath =
      Object.keys(programModules).find(
        (p) => programIdFromProgramPath(p) === programId,
      ) ?? `content/programs/${programId}/program.json`;

    const program = parseProgramFile(
      programModules[programPath],
      programPath,
      programId,
    );

    const missionPaths = Object.keys(missionModules)
      .filter((p) => programIdFromMissionPath(p) === programId)
      .sort();

    if (missionPaths.length === 0) {
      throw new ContentValidationError([
        {
          file: `content/programs/${programId}`,
          path: "missions",
          message: "el programa debe tener al menos un archivo en missions/",
        },
      ]);
    }

    const missionFiles = missionPaths.map((path) =>
      parseMissionFile(missionModules[path], path, missionIdFromMissionPath(path)),
    );

    const tables = assembleProgramContent(program, missionFiles);
    merged.programs.push(...tables.programs);
    merged.missions.push(...tables.missions);
    merged.microLessons.push(...tables.microLessons);
    merged.steps.push(...tables.steps);
  }

  if (merged.programs.length === 0) {
    throw new ContentValidationError([
      {
        file: "content/programs",
        path: "(root)",
        message: "no se encontró ningún program.json",
      },
    ]);
  }

  return merged;
}
