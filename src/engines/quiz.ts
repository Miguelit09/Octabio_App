import { button } from "../components/buttons";
import { surfaceCard } from "../components/cards";
import { el } from "../lib/dom";
import { readQuizPayload } from "./payloads";
import type { EngineRenderer } from "./types";

export const quizEngine: EngineRenderer = {
  mount(host, ctx) {
    const payload = readQuizPayload(ctx.step.payload);
    let selectedId: string | null = null;
    let statusEl: HTMLElement | null = null;

    const optionsHost = el("div", {
      className: "mt-4 flex flex-col gap-2",
      role: "radiogroup",
      "aria-label": "Opciones del cuestionario",
    });

    for (const option of payload.options) {
      const optBtn = el(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": "false",
          className:
            "w-full rounded-xl border border-outline-variant/40 bg-surface-container-lowest px-4 py-3 text-left text-sm text-navy transition hover:border-primary",
          "data-option-id": option.id,
        },
        [option.label],
      );
      optBtn.addEventListener("click", () => {
        selectedId = option.id;
        for (const child of Array.from(optionsHost.children)) {
          if (!(child instanceof HTMLElement)) continue;
          const active = child.dataset.optionId === option.id;
          child.setAttribute("aria-checked", active ? "true" : "false");
          child.classList.toggle("border-primary", active);
          child.classList.toggle("bg-primary/5", active);
        }
      });
      optionsHost.append(optBtn);
    }

    const check = button({
      variant: "secondary",
      label: "Comprobar",
      className: "mt-4",
      onClick: () => {
        if (!selectedId) {
          statusEl!.replaceChildren(
            el("p", { className: "text-sm text-on-surface-variant" }, [
              "Elige una opción antes de comprobar.",
            ]),
          );
          return;
        }
        const correct = selectedId === payload.correctOptionId;
        if (correct) {
          statusEl!.replaceChildren(
            el("p", { className: "text-sm font-medium text-success" }, [
              payload.feedbackCorrect ?? "Respuesta correcta.",
            ]),
          );
          ctx.onResult({
            status: "correct",
            feedback: payload.feedbackCorrect,
          });
        } else {
          statusEl!.replaceChildren(
            el("p", { className: "text-sm font-medium text-error" }, [
              payload.feedbackIncorrect ?? "Respuesta incorrecta. Intenta de nuevo.",
            ]),
          );
          ctx.onResult({
            status: "incorrect",
            feedback: payload.feedbackIncorrect,
          });
        }
      },
    });

    statusEl = el("div", { className: "mt-3", "aria-live": "polite" });

    host.replaceChildren(
      surfaceCard({
        children: [
          el("p", { className: "font-bold text-navy" }, ["Cuestionario"]),
          el("p", { className: "mt-2 text-on-surface-variant" }, [
            payload.prompt || ctx.step.title,
          ]),
          optionsHost,
          check,
          statusEl,
        ],
      }),
    );
  },
};
