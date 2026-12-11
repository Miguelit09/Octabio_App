import { describe, expect, it } from "vitest";
import { gradeQuizAnswer } from "./quiz-grade";
import type { QuizPayload } from "./payloads";

const mc: QuizPayload = {
  mode: "multiple_choice",
  prompt: "¿Cuál?",
  options: [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
  ],
  correctOptionId: "b",
};

const tf: QuizPayload = {
  mode: "true_false",
  prompt: "¿Es cierto?",
  correctAnswer: false,
};

const numeric: QuizPayload = {
  mode: "numeric",
  prompt: "¿Resultado?",
  expectedValue: 6,
  tolerance: 0.5,
};

describe("gradeQuizAnswer", () => {
  it("marca correct/incorrect en opción múltiple", () => {
    expect(gradeQuizAnswer(mc, { mode: "multiple_choice", optionId: "b" })).toBe("correct");
    expect(gradeQuizAnswer(mc, { mode: "multiple_choice", optionId: "a" })).toBe("incorrect");
  });

  it("marca correct/incorrect en verdadero/falso", () => {
    expect(gradeQuizAnswer(tf, { mode: "true_false", value: false })).toBe("correct");
    expect(gradeQuizAnswer(tf, { mode: "true_false", value: true })).toBe("incorrect");
  });

  it("acepta numérico dentro de tolerancia", () => {
    expect(gradeQuizAnswer(numeric, { mode: "numeric", value: 6 })).toBe("correct");
    expect(gradeQuizAnswer(numeric, { mode: "numeric", value: 6.4 })).toBe("correct");
    expect(gradeQuizAnswer(numeric, { mode: "numeric", value: 7 })).toBe("incorrect");
  });

  it("rechaza respuesta de modo distinto al payload", () => {
    expect(gradeQuizAnswer(mc, { mode: "numeric", value: 1 })).toBe("incorrect");
  });
});
