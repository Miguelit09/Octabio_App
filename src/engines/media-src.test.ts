import { describe, expect, it } from "vitest";
import { resolveAllowedMediaSrc } from "./media-src";

describe("resolveAllowedMediaSrc", () => {
  it("acepta rutas absolutas bajo /content/", () => {
    expect(resolveAllowedMediaSrc("/content/prog/demo.svg")).toBe(
      "/content/prog/demo.svg",
    );
  });

  it("acepta URL HTTPS", () => {
    expect(resolveAllowedMediaSrc("https://cdn.example.com/clip.mp4")).toBe(
      "https://cdn.example.com/clip.mp4",
    );
  });

  it("rechaza http en claro, data, javascript y rutas fuera de /content/", () => {
    expect(resolveAllowedMediaSrc("http://example.com/a.mp4")).toBeUndefined();
    expect(resolveAllowedMediaSrc("data:text/html,<h1>x</h1>")).toBeUndefined();
    expect(resolveAllowedMediaSrc("javascript:alert(1)")).toBeUndefined();
    expect(resolveAllowedMediaSrc("/assets/secret.png")).toBeUndefined();
    expect(resolveAllowedMediaSrc("../content/escape.svg")).toBeUndefined();
    expect(resolveAllowedMediaSrc("/content/../etc/passwd")).toBeUndefined();
  });

  it("tolera undefined y strings vacíos", () => {
    expect(resolveAllowedMediaSrc(undefined)).toBeUndefined();
    expect(resolveAllowedMediaSrc("")).toBeUndefined();
    expect(resolveAllowedMediaSrc("   ")).toBeUndefined();
  });
});
