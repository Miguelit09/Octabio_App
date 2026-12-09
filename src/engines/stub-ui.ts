import { surfaceCard } from "../components/cards";
import { el } from "../lib/dom";
import type { StubPayload } from "./payloads";

/** Card placeholder compartida por stubs (`block_workspace`, `spot_error`). */
export function mountStubPlaceholder(
  host: HTMLElement,
  opts: { title: string; defaultPrompt: string; payload: StubPayload },
): void {
  host.replaceChildren(
    surfaceCard({
      children: [
        el("p", { className: "label-caps mb-2" }, ["Próximamente"]),
        el("p", { className: "font-bold text-navy" }, [opts.title]),
        el("p", { className: "mt-2 text-sm text-on-surface-variant" }, [
          opts.payload.prompt ?? opts.defaultPrompt,
        ]),
      ],
    }),
  );
}
