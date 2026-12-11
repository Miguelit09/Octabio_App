import { button } from "../components/buttons";
import { surfaceCard } from "../components/cards";
import { el } from "../lib/dom";
import type { StubPayload } from "./payloads";
import type { EngineAttemptResult } from "./types";

/** Card placeholder compartida por stubs (`block_workspace`, `spot_error`). */
export function mountStubPlaceholder(
  host: HTMLElement,
  opts: {
    title: string;
    defaultPrompt: string;
    payload: StubPayload;
    /** Permite avanzar el wizard hasta que el motor real exista. */
    onResult?: (result: EngineAttemptResult) => void;
  },
): void {
  const children: HTMLElement[] = [
    el("p", { className: "label-caps mb-2" }, ["Próximamente"]),
    el("p", { className: "font-bold text-navy" }, [opts.title]),
    el("p", { className: "mt-2 text-sm text-on-surface-variant" }, [
      opts.payload.prompt ?? opts.defaultPrompt,
    ]),
  ];

  if (opts.onResult) {
    children.push(
      button({
        variant: "secondary",
        label: "Marcar como revisado",
        className: "mt-4",
        onClick: () => {
          opts.onResult!({
            status: "correct",
            feedback: "Paso de borrador marcado como revisado.",
          });
        },
      }),
    );
  }

  host.replaceChildren(surfaceCard({ children }));
}
