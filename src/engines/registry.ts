import type { EngineId } from "../state/types";
import { ENGINE_IDS } from "../state/types";
import { blockWorkspaceEngine } from "./block-workspace";
import { mediaPlayerEngine } from "./media-player";
import { paramSandboxEngine } from "./param-sandbox";
import { quizEngine } from "./quiz";
import { spotErrorEngine } from "./spot-error";
import type { EngineRenderer, ResolveEngineResult } from "./types";

/** Mapa `engineId → renderer` (contrato issue #4). */
export const engineRegistry: Record<EngineId, EngineRenderer> = {
  quiz: quizEngine,
  param_sandbox: paramSandboxEngine,
  media_player: mediaPlayerEngine,
  block_workspace: blockWorkspaceEngine,
  spot_error: spotErrorEngine,
};

const knownIds = new Set<string>(ENGINE_IDS);

/**
 * Resuelve un `engineId` al renderer registrado.
 * IDs desconocidos no lanzan: el visor puede pintar un fallo controlado.
 */
export function resolveEngine(engineId: string): ResolveEngineResult {
  if (!knownIds.has(engineId)) {
    return { ok: false, engineId, reason: "unknown_engine" };
  }
  const id = engineId as EngineId;
  return { ok: true, engineId: id, renderer: engineRegistry[id] };
}
