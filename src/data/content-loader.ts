import type { MicroLesson, Mission, Program, Step } from "../state/types";
import {
  ContentValidationError,
  normalizeContentPath,
  zodIssuesToContentIssues,
  type ContentIssue,
} from "./content-errors";
import {
  missionIdFromMissionPath,
  programIdFromMissionPath,
  programIdFromProgramPath,
} from "./content-paths";
import {
  missionFileSchema,
  programFileSchema,
  type MissionFile,
  type ProgramFile,
} from "./content-schema";

export type { ContentIssue } from "./content-errors";
export { ContentValidationError } from "./content-errors";

export interface ProgramContentTables {
  programs: Program[];
  missions: Mission[];
  microLessons: MicroLesson[];
  steps: Step[];
}

/** Misión validada junto a su archivo de origen (errores accionables). */
export interface SourcedMissionFile {
  file: string;
  data: MissionFile;
}

interface IdRef {
  kind: "missions" | "microLessons" | "steps";
  id: string;
  file: string;
  path: string;
}

function parseWithIdMatch<T>(opts: {
  schema: { safeParse: (data: unknown) => { success: true; data: T } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } } };
  data: unknown;
  filePath: string;
  expectedId: string;
  idMismatchMessage: string;
}): T {
  const parsed = opts.schema.safeParse(opts.data);
  if (!parsed.success) {
    throw new ContentValidationError(
      zodIssuesToContentIssues(opts.filePath, parsed.error),
    );
  }

  const data = parsed.data as T & { id: string };
  if (data.id !== opts.expectedId) {
    throw new ContentValidationError([
      {
        file: normalizeContentPath(opts.filePath),
        path: "id",
        message: opts.idMismatchMessage,
      },
    ]);
  }

  return parsed.data;
}

/** Valida `program.json` y exige que `id` coincida con la carpeta del programa. */
export function parseProgramFile(
  data: unknown,
  filePath: string,
  expectedProgramId: string,
): ProgramFile {
  return parseWithIdMatch({
    schema: programFileSchema,
    data,
    filePath,
    expectedId: expectedProgramId,
    idMismatchMessage: `debe coincidir con la carpeta del programa ("${expectedProgramId}")`,
  });
}

/** Valida un JSON de misión (con micro-lecciones y pasos anidados). */
export function parseMissionFile(
  data: unknown,
  filePath: string,
  expectedMissionId: string,
): MissionFile {
  return parseWithIdMatch({
    schema: missionFileSchema,
    data,
    filePath,
    expectedId: expectedMissionId,
    idMismatchMessage: `debe coincidir con el nombre del archivo ("${expectedMissionId}")`,
  });
}

function flattenMission(
  programId: string,
  sourced: SourcedMissionFile,
): {
  missions: Mission[];
  microLessons: MicroLesson[];
  steps: Step[];
  idRefs: IdRef[];
} {
  const file = normalizeContentPath(sourced.file);
  const missionFile = sourced.data;
  const idRefs: IdRef[] = [
    { kind: "missions", id: missionFile.id, file, path: "id" },
  ];

  const mission: Mission = {
    id: missionFile.id,
    programId,
    title: missionFile.title,
    description: missionFile.description,
    order: missionFile.order,
  };

  const microLessons: MicroLesson[] = [];
  const steps: Step[] = [];

  missionFile.microLessons.forEach((ml, mlIndex) => {
    idRefs.push({
      kind: "microLessons",
      id: ml.id,
      file,
      path: `microLessons.${mlIndex}.id`,
    });

    microLessons.push({
      id: ml.id,
      missionId: missionFile.id,
      title: ml.title,
      description: ml.description,
      durationLabel: ml.durationLabel,
      order: ml.order,
    });

    ml.steps.forEach((step, stepIndex) => {
      idRefs.push({
        kind: "steps",
        id: step.id,
        file,
        path: `microLessons.${mlIndex}.steps.${stepIndex}.id`,
      });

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
    });
  });

  return { missions: [mission], microLessons, steps, idRefs };
}

export function assembleProgramContent(
  program: ProgramFile,
  missionFiles: SourcedMissionFile[],
): ProgramContentTables {
  const tables: ProgramContentTables = {
    programs: [
      {
        id: program.id,
        title: program.title,
        description: program.description,
        level: program.level,
        focus: program.focus,
        active: program.active,
        coverLabel: program.coverLabel,
      },
    ],
    missions: [],
    microLessons: [],
    steps: [],
  };

  const idRefs: IdRef[] = [];
  for (const sourced of missionFiles) {
    const flat = flattenMission(program.id, sourced);
    tables.missions.push(...flat.missions);
    tables.microLessons.push(...flat.microLessons);
    tables.steps.push(...flat.steps);
    idRefs.push(...flat.idRefs);
  }

  assertUniqueIds(idRefs);
  return tables;
}

function assertUniqueIds(idRefs: IdRef[]): void {
  const seen = new Map<string, IdRef>();
  const issues: ContentIssue[] = [];

  for (const ref of idRefs) {
    const key = `${ref.kind}:${ref.id}`;
    const first = seen.get(key);
    if (first) {
      issues.push({
        file: ref.file,
        path: ref.path,
        message: `id duplicado "${ref.id}" (también en ${first.file} → ${first.path})`,
      });
    } else {
      seen.set(key, ref);
    }
  }

  if (issues.length > 0) {
    throw new ContentValidationError(issues);
  }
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

    const missionFiles: SourcedMissionFile[] = missionPaths.map((path) => ({
      file: path,
      data: parseMissionFile(
        missionModules[path],
        path,
        missionIdFromMissionPath(path),
      ),
    }));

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
