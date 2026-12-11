import { button } from "../components/buttons";
import { surfaceCard } from "../components/cards";
import { el } from "../lib/dom";
import { createAttemptStatusRegion, reportAttempt } from "./attempt-ui";
import { readQuizPayload, type QuizPayload } from "./payloads";
import { gradeQuizAnswer, type QuizAnswer } from "./quiz-grade";
import type { EngineMountContext, EngineRenderer } from "./types";

type OnResult = EngineMountContext["onResult"];

const OPTION_CLASS =
  "w-full rounded-xl border border-outline-variant/40 bg-surface-container-lowest px-4 py-3 text-left text-sm text-navy transition hover:border-primary";

export const quizEngine: EngineRenderer = {
  mount(host, ctx) {
    const payload = readQuizPayload(ctx.step.payload);
    const statusEl = createAttemptStatusRegion();
    const promptText = payload.prompt || ctx.step.title;
    const promptId = `quiz-prompt-${ctx.step.id}`;

    const promptEl = el(
      "p",
      {
        id: promptId,
        className: "mt-2 text-on-surface-variant",
      },
      [promptText],
    );

    const body =
      payload.mode === "numeric"
        ? mountNumeric(payload, ctx.step.id, statusEl, ctx.onResult)
        : mountChoiceGroup(payload, promptId, statusEl, ctx.onResult);

    host.replaceChildren(
      surfaceCard({
        children: [
          el("p", { className: "font-bold text-navy" }, ["Cuestionario"]),
          promptEl,
          body,
          statusEl,
        ],
      }),
    );
  },
};

function mountChoiceGroup(
  payload: Extract<QuizPayload, { mode: "multiple_choice" | "true_false" }>,
  promptId: string,
  statusEl: HTMLElement,
  onResult: OnResult,
): HTMLElement {
  const choices =
    payload.mode === "true_false"
      ? [
          { id: "true", label: "Verdadero" },
          { id: "false", label: "Falso" },
        ]
      : payload.options.map((option) => ({
          id: option.id,
          label: option.label,
        }));

  let selectedId: string | null = null;

  const optionsHost = el("div", {
    className: "mt-4 flex flex-col gap-2",
    role: "radiogroup",
    "aria-labelledby": promptId,
  });

  const optionButtons: HTMLButtonElement[] = [];

  for (const [index, choice] of choices.entries()) {
    const optBtn = el(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": "false",
        tabindex: index === 0 ? "0" : "-1",
        className: OPTION_CLASS,
        "data-option-id": choice.id,
      },
      [choice.label],
    ) as HTMLButtonElement;

    optBtn.addEventListener("click", () => selectOption(choice.id));
    optBtn.addEventListener("keydown", (event) => {
      handleRadioKeydown(event, optionButtons, (nextId) => selectOption(nextId));
    });
    optionButtons.push(optBtn);
    optionsHost.append(optBtn);
  }

  function selectOption(optionId: string): void {
    selectedId = optionId;
    for (const child of optionButtons) {
      const active = child.dataset.optionId === optionId;
      child.setAttribute("aria-checked", active ? "true" : "false");
      child.tabIndex = active ? 0 : -1;
      child.classList.toggle("border-primary", active);
      child.classList.toggle("bg-primary/5", active);
    }
  }

  const check = button({
    variant: "secondary",
    label: "Comprobar",
    className: "mt-4",
    onClick: () => {
      if (!selectedId) {
        statusEl.replaceChildren(
          el("p", { className: "text-sm text-on-surface-variant" }, [
            "Elige una opción antes de comprobar.",
          ]),
        );
        return;
      }

      const answer: QuizAnswer =
        payload.mode === "true_false"
          ? { mode: "true_false", value: selectedId === "true" }
          : { mode: "multiple_choice", optionId: selectedId };

      reportGradedAttempt(payload, answer, statusEl, onResult);
    },
  });

  return el("div", {}, [optionsHost, check]);
}

function mountNumeric(
  payload: Extract<QuizPayload, { mode: "numeric" }>,
  stepId: string,
  statusEl: HTMLElement,
  onResult: OnResult,
): HTMLElement {
  const inputId = `quiz-numeric-${stepId}`;
  const unitSuffix = payload.unit ? ` (${payload.unit})` : "";

  const input = el("input", {
    id: inputId,
    type: "number",
    className:
      "mt-4 w-full rounded-xl border border-outline-variant/40 bg-surface-container-lowest px-4 py-3 text-sm text-navy",
    "aria-label": `Respuesta numérica${unitSuffix}`,
  }) as HTMLInputElement;

  const submit = (): void => {
    const raw = input.value.trim();
    if (raw === "" || Number.isNaN(Number(raw))) {
      statusEl.replaceChildren(
        el("p", { className: "text-sm text-on-surface-variant" }, [
          "Escribe un número antes de comprobar.",
        ]),
      );
      return;
    }
    reportGradedAttempt(
      payload,
      { mode: "numeric", value: Number(raw) },
      statusEl,
      onResult,
    );
  };

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
    }
  });

  const check = button({
    variant: "secondary",
    label: "Comprobar",
    className: "mt-4",
    onClick: submit,
  });

  return el("div", {}, [
    el(
      "label",
      {
        for: inputId,
        className: "mt-4 block text-sm font-medium text-navy",
      },
      [`Tu respuesta${unitSuffix}`],
    ),
    input,
    check,
  ]);
}

function reportGradedAttempt(
  payload: QuizPayload,
  answer: QuizAnswer,
  statusEl: HTMLElement,
  onResult: OnResult,
): void {
  const status = gradeQuizAnswer(payload, answer);
  if (status === "correct") {
    reportAttempt(
      statusEl,
      onResult,
      { status: "correct", feedback: payload.feedbackCorrect },
      payload.feedbackCorrect ?? "Respuesta correcta.",
    );
  } else {
    reportAttempt(
      statusEl,
      onResult,
      { status: "incorrect", feedback: payload.feedbackIncorrect },
      payload.feedbackIncorrect ?? "Respuesta incorrecta. Intenta de nuevo.",
    );
  }
}

/** Navegación básica de radiogroup (flechas + Home/End). */
function handleRadioKeydown(
  event: KeyboardEvent,
  buttons: HTMLButtonElement[],
  onSelect: (optionId: string) => void,
): void {
  if (buttons.length === 0) return;

  const currentIndex = buttons.indexOf(event.currentTarget as HTMLButtonElement);
  if (currentIndex < 0) return;

  let nextIndex = currentIndex;
  switch (event.key) {
    case "ArrowDown":
    case "ArrowRight":
      nextIndex = (currentIndex + 1) % buttons.length;
      break;
    case "ArrowUp":
    case "ArrowLeft":
      nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
      break;
    case "Home":
      nextIndex = 0;
      break;
    case "End":
      nextIndex = buttons.length - 1;
      break;
    case " ":
    case "Enter": {
      const id = buttons[currentIndex]?.dataset.optionId;
      if (id) {
        event.preventDefault();
        onSelect(id);
      }
      return;
    }
    default:
      return;
  }

  event.preventDefault();
  const next = buttons[nextIndex];
  if (!next) return;
  const nextId = next.dataset.optionId;
  if (!nextId) return;
  onSelect(nextId);
  next.focus();
}
