import { describe, expect, it } from "vitest";
import {
  readMediaPlayerPayload,
  readParamSandboxPayload,
  readQuizPayload,
  readStubPayload,
} from "./payloads";

describe("readQuizPayload", () => {
  it("lee el shape canónico del seed", () => {
    const payload = readQuizPayload({
      prompt: "Un algoritmo es…",
      options: [
        { id: "a", label: "Secuencia" },
        { id: "b", label: "Solo Python" },
      ],
      correctOptionId: "a",
    });
    expect(payload.correctOptionId).toBe("a");
    expect(payload.options).toHaveLength(2);
    expect(payload.options[0]).toEqual({ id: "a", label: "Secuencia" });
  });

  it("tolera payload vacío sin lanzar", () => {
    const payload = readQuizPayload({});
    expect(payload.options).toEqual([]);
    expect(payload.prompt).toBe("");
  });
});

describe("readParamSandboxPayload", () => {
  it("lee min/max/target del seed", () => {
    const payload = readParamSandboxPayload({
      label: "Velocidad",
      min: 1,
      max: 10,
      target: 5,
    });
    expect(payload).toMatchObject({ label: "Velocidad", min: 1, max: 10, target: 5 });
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
