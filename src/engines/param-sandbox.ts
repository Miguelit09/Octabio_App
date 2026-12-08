import { button } from "../components/buttons";
import { surfaceCard } from "../components/cards";
import { el } from "../lib/dom";
import { readParamSandboxPayload } from "./payloads";
import type { EngineRenderer } from "./types";

export const paramSandboxEngine: EngineRenderer = {
  mount(host, ctx) {
    const payload = readParamSandboxPayload(ctx.step.payload);
    const step = payload.step ?? 1;
    let value = payload.min;
    let statusEl: HTMLElement | null = null;
    let valueLabel: HTMLElement | null = null;

    const input = el("input", {
      type: "range",
      min: String(payload.min),
      max: String(payload.max),
      step: String(step),
      value: String(value),
      className: "mt-4 w-full accent-primary",
      "aria-label": payload.label,
    }) as HTMLInputElement;

    valueLabel = el("p", { className: "mt-2 text-sm text-on-surface-variant" }, [
      formatValue(value, payload.unit),
    ]);

    input.addEventListener("input", () => {
      value = Number(input.value);
      valueLabel!.replaceChildren(document.createTextNode(formatValue(value, payload.unit)));
    });

    const check = button({
      variant: "secondary",
      label: "Comprobar valor",
      className: "mt-4",
      onClick: () => {
        if (value === payload.target) {
          statusEl!.replaceChildren(
            el("p", { className: "text-sm font-medium text-success" }, [
              "Parámetro en el objetivo.",
            ]),
          );
          ctx.onResult({ status: "correct" });
        } else {
          statusEl!.replaceChildren(
            el("p", { className: "text-sm font-medium text-error" }, [
              "Aún no coincide con el objetivo. Ajusta el control.",
            ]),
          );
          ctx.onResult({ status: "incorrect" });
        }
      },
    });

    statusEl = el("div", { className: "mt-3", "aria-live": "polite" });

    host.replaceChildren(
      surfaceCard({
        children: [
          el("p", { className: "font-bold text-navy" }, ["Sandbox de parámetros"]),
          el("p", { className: "mt-2 text-sm text-on-surface-variant" }, [payload.label]),
          input,
          valueLabel,
          check,
          statusEl,
        ],
      }),
    );
  },
};

function formatValue(value: number, unit?: string): string {
  return unit ? `${value} ${unit}` : String(value);
}
