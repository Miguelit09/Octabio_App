import { describe, expect, it } from "vitest";
import { planMediaView } from "./media-view";

describe("planMediaView", () => {
  it("planifica image, video y pdf con src permitido", () => {
    expect(
      planMediaView({ kind: "image", src: "/content/demo.svg" }),
    ).toEqual({ mode: "image", src: "/content/demo.svg" });

    expect(
      planMediaView({ kind: "video", src: "https://cdn.example.com/a.mp4" }),
    ).toEqual({ mode: "video", src: "https://cdn.example.com/a.mp4" });

    expect(
      planMediaView({ kind: "pdf", src: "/content/guia.pdf" }),
    ).toEqual({ mode: "pdf", src: "/content/guia.pdf" });
  });

  it("no planifica media embebible si el src no está permitido", () => {
    const plan = planMediaView({
      kind: "video",
      src: "javascript:alert(1)",
    });
    expect(plan.mode).toBe("unavailable");
    if (plan.mode !== "unavailable") throw new Error("expected unavailable");
    expect(plan.kind).toBe("video");
  });

  it("usa video como kind por defecto y unavailable sin src", () => {
    const plan = planMediaView({});
    expect(plan.mode).toBe("unavailable");
    if (plan.mode !== "unavailable") throw new Error("expected unavailable");
    expect(plan.kind).toBe("video");
  });

  it("nunca elige iframe ni html_document como modo", () => {
    const modes = [
      planMediaView({ kind: "image", src: "/content/a.svg" }).mode,
      planMediaView({ kind: "video", src: "https://example.com/a.mp4" }).mode,
      planMediaView({ kind: "pdf", src: "/content/a.pdf" }).mode,
      planMediaView({ kind: "pdf", src: "data:text/html,x" }).mode,
    ];
    expect(modes.every((m) => m !== "iframe" && m !== "html_document")).toBe(
      true,
    );
  });
});
