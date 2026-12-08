import { ContentValidationError, normalizeContentPath } from "./content-errors";

const PROGRAM_JSON = /content\/programs\/([^/]+)\/program\.json$/;
const MISSION_JSON = /content\/programs\/([^/]+)\/missions\/([^/]+)\.json$/;
const PROGRAM_FROM_MISSION = /content\/programs\/([^/]+)\/missions\//;

function matchOrThrow(
  filePath: string,
  pattern: RegExp,
  message: string,
): RegExpMatchArray {
  const normalized = normalizeContentPath(filePath);
  const match = normalized.match(pattern);
  if (!match) {
    throw new ContentValidationError([
      { file: normalized, path: "(root)", message },
    ]);
  }
  return match;
}

export function programIdFromProgramPath(filePath: string): string {
  return matchOrThrow(
    filePath,
    PROGRAM_JSON,
    "ruta esperada: content/programs/<program-id>/program.json",
  )[1];
}

export function missionIdFromMissionPath(filePath: string): string {
  return matchOrThrow(
    filePath,
    MISSION_JSON,
    "ruta esperada: content/programs/<program-id>/missions/<mission-id>.json",
  )[2];
}

export function programIdFromMissionPath(filePath: string): string {
  return matchOrThrow(
    filePath,
    PROGRAM_FROM_MISSION,
    "no se pudo inferir program-id desde la ruta de misión",
  )[1];
}
