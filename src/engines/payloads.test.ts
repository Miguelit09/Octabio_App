import { describe, expect, it } from "vitest";
import {
  readMediaPlayerPayload,
  readParamSandboxPayload,
  readQuizPayload,
  readStubPayload,
} from "./payloads";

describe("readQuizPayload", () => {
  it("lee el shape canónico del seed como multiple_choice", () => {
    const payload = readQuizPayload({
      prompt: "Un algoritmo es…",
      options: [
        { id: "a", label: "Secuencia" },
        { id: "b", label: "Solo Python" },
      ],
      correctOptionId: "a",
      feedbackCorrect: "Bien",
    });
    expect(payload.mode).toBe("multiple_choice");
    if (payload.mode !== "multiple_choice") throw new Error("expected multiple_choice");
    expect(payload.correctOptionId).toBe("a");
    expect(payload.options).toHaveLength(2);
    expect(payload.options[0]).toEqual({ id: "a", label: "Secuencia" });
    expect(payload.feedbackCorrect).toBe("Bien");
  });

  it("tolera payload vacío sin lanzar (defaults a multiple_choice)", () => {
    const payload = readQuizPayload({});
    expect(payload.mode).toBe("multiple_choice");
    if (payload.mode !== "multiple_choice") throw new Error("expected multiple_choice");
    expect(payload.options).toEqual([]);
    expect(payload.prompt).toBe("");
  });

  it("lee verdadero/falso con correctAnswer", () => {
    const payload = readQuizPayload({
      mode: "true_false",
      prompt: "¿Un algoritmo ordena pasos?",
      correctAnswer: true,
      feedbackIncorrect: "Revisa la definición.",
    });
    expect(payload).toEqual({
      mode: "true_false",
      prompt: "¿Un algoritmo ordena pasos?",
      correctAnswer: true,
      feedbackCorrect: undefined,
      feedbackIncorrect: "Revisa la definición.",
    });
  });

  it("lee valor numérico con tolerancia opcional", () => {
    const payload = readQuizPayload({
      mode: "numeric",
      prompt: "¿Cuánto queda?",
      expectedValue: 6,
      tolerance: 0,
      unit: "unidades",
    });
    expect(payload).toEqual({
      mode: "numeric",
      prompt: "¿Cuánto queda?",
      expectedValue: 6,
      tolerance: 0,
      unit: "unidades",
      feedbackCorrect: undefined,
      feedbackIncorrect: undefined,
    });
  });
});

describe("readParamSandboxPayload", () => {
  it("normaliza el shape legado (label/min/max/target) a parameters + success", () => {
    const payload = readParamSandboxPayload({
      label: "Velocidad",
      min: 1,
      max: 10,
      target: 5,
      step: 1,
      unit: "Hz",
    });
    expect(payload.prompt).toBeUndefined();
    expect(payload.parameters).toEqual([
      {
        id: "p0",
        label: "Velocidad",
        min: 1,
        max: 10,
        initial: 1,
        step: 1,
        unit: "Hz",
      },
    ]);
    expect(payload.success).toEqual({
      kind: "target",
      parameterId: "p0",
      value: 5,
      tolerance: undefined,
    });
  });

  it("lee parameters iniciales, rangos y criterio target con tolerancia", () => {
    const payload = readParamSandboxPayload({
      prompt: "Ajusta el muestreo",
      parameters: [
        {
          id: "rate",
          label: "Velocidad de muestreo",
          min: 1,
          max: 10,
          initial: 3,
          step: 1,
          unit: "Hz",
        },
      ],
      success: { kind: "target", parameterId: "rate", value: 5, tolerance: 0.5 },
    });
    expect(payload.prompt).toBe("Ajusta el muestreo");
    expect(payload.parameters).toHaveLength(1);
    expect(payload.parameters[0]).toEqual({
      id: "rate",
      label: "Velocidad de muestreo",
      min: 1,
      max: 10,
      initial: 3,
      step: 1,
      unit: "Hz",
    });
    expect(payload.success).toEqual({
      kind: "target",
      parameterId: "rate",
      value: 5,
      tolerance: 0.5,
    });
  });

  it("lee criterio de éxito por umbral (range)", () => {
    const payload = readParamSandboxPayload({
      parameters: [
        { id: "steps", label: "Pasos", min: 3, max: 12, initial: 8 },
      ],
      success: { kind: "range", parameterId: "steps", min: 3, max: 5 },
    });
    expect(payload.success).toEqual({
      kind: "range",
      parameterId: "steps",
      min: 3,
      max: 5,
    });
  });

  it("tolera payload vacío con un parámetro por defecto", () => {
    const payload = readParamSandboxPayload({});
    expect(payload.parameters).toHaveLength(1);
    expect(payload.parameters[0]?.id).toBe("p0");
    expect(payload.success.kind).toBe("target");
  });
});

describe("readMediaPlayerPayload", () => {
  it("acepta kind video y src HTTPS", () => {
    const payload = readMediaPlayerPayload({
      kind: "video",
      src: "https://example.com/demo.mp4",
      caption: "Intro",
    });
    expect(payload.kind).toBe("video");
    expect(payload.src).toBe("https://example.com/demo.mp4");
  });

  it("acepta src local bajo /content/", () => {
    expect(
      readMediaPlayerPayload({
        kind: "image",
        src: "/content/prog/demo.svg",
      }).src,
    ).toBe("/content/prog/demo.svg");
  });

  it("ignora kind desconocido", () => {
    expect(readMediaPlayerPayload({ kind: "flash" }).kind).toBeUndefined();
  });
});

describe("readStubPayload", () => {
  it("marca stub por defecto", () => {
    expect(readStubPayload({ prompt: "¿Cuál línea?" })).toEqual({
      stub: true,
      prompt: "¿Cuál línea?",
    });
  });
});
