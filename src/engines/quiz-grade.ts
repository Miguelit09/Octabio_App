import type { QuizPayload } from "./payloads";

/** Respuesta del alumno alineada al modo del payload. */
export type QuizAnswer =
  | { mode: "multiple_choice"; optionId: string }
  | { mode: "true_false"; value: boolean }
  | { mode: "numeric"; value: number };

/**
 * Evalúa una respuesta contra el payload tipado del quiz.
 * Independiente del DOM: el renderer solo traduce UI → QuizAnswer.
 */
export function gradeQuizAnswer(
  payload: QuizPayload,
  answer: QuizAnswer,
): "correct" | "incorrect" {
  switch (payload.mode) {
    case "multiple_choice": {
      if (answer.mode !== "multiple_choice") return "incorrect";
      return answer.optionId === payload.correctOptionId ? "correct" : "incorrect";
    }
    case "true_false": {
      if (answer.mode !== "true_false") return "incorrect";
      return answer.value === payload.correctAnswer ? "correct" : "incorrect";
    }
    case "numeric": {
      if (answer.mode !== "numeric") return "incorrect";
      const tolerance = payload.tolerance ?? 0;
      return Math.abs(answer.value - payload.expectedValue) <= tolerance
        ? "correct"
        : "incorrect";
    }
  }
}
