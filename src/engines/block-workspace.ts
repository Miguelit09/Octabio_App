import { readStubPayload } from "./payloads";
import { mountStubPlaceholder } from "./stub-ui";
import type { EngineRenderer } from "./types";

/** Stub visible: sin workspace de bloques real (fuera de alcance del issue #4). */
export const blockWorkspaceEngine: EngineRenderer = {
  mount(host, ctx) {
    mountStubPlaceholder(host, {
      title: "Espacio de bloques",
      defaultPrompt:
        "Este motor mostrará un workspace de bloques. Por ahora es un marcador de posición.",
      payload: readStubPayload(ctx.step.payload),
      onResult: ctx.onResult,
    });
  },
};
