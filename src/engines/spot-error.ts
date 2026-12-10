import { readStubPayload } from "./payloads";
import { mountStubPlaceholder } from "./stub-ui";
import type { EngineRenderer } from "./types";

/** Stub visible: sin spot-the-error real (fuera de alcance del issue #4). */
export const spotErrorEngine: EngineRenderer = {
  mount(host, ctx) {
    mountStubPlaceholder(host, {
      title: "Detectar error",
      defaultPrompt:
        "Este motor pedirá señalar el fallo. Por ahora es un marcador de posición.",
      payload: readStubPayload(ctx.step.payload),
      onResult: ctx.onResult,
    });
  },
};
