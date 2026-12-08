import { surfaceCard } from "../components/cards";
import { el } from "../lib/dom";
import { readStubPayload } from "./payloads";
import type { EngineRenderer } from "./types";

/** Stub visible: sin workspace de bloques real (fuera de alcance del issue #4). */
export const blockWorkspaceEngine: EngineRenderer = {
  mount(host, ctx) {
    const payload = readStubPayload(ctx.step.payload);
    host.replaceChildren(
      surfaceCard({
        children: [
          el("p", { className: "label-caps mb-2" }, ["Próximamente"]),
          el("p", { className: "font-bold text-navy" }, ["Espacio de bloques"]),
          el("p", { className: "mt-2 text-sm text-on-surface-variant" }, [
            payload.prompt ??
              "Este motor mostrará un workspace de bloques. Por ahora es un marcador de posición.",
          ]),
        ],
      }),
    );
  },
};
