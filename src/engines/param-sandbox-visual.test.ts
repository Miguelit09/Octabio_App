import { describe, expect, it } from "vitest";
import type { ParamSandboxPayload } from "./payloads";
import { computeParamSandboxVisual } from "./param-sandbox-visual";

const payload: ParamSandboxPayload = {
  parameters: [
    {
      id: "rate",
      label: "Velocidad",
      min: 1,
      max: 10,
      initial: 1,
    },
  ],
  success: { kind: "target", parameterId: "rate", value: 5 },
};

describe("computeParamSandboxVisual", () => {
  it("devuelve una trayectoria 2D con al menos 2 puntos", () => {
    const visual = computeParamSandboxVisual(payload, { rate: 5 });
    expect(visual.points.length).toBeGreaterThanOrEqual(2);
    for (const point of visual.points) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(1);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(1);
    }
  });

  it("coloca el marcador de éxito en el pico correspondiente al objetivo", () => {
    const visual = computeParamSandboxVisual(payload, { rate: 1 });
    expect(visual.successMarker.x).toBeCloseTo(0.5, 5);
    // target 5 en [1,10] → (5-1)/(10-1) = 4/9
    expect(visual.successMarker.y).toBeCloseTo(4 / 9, 5);
  });

  it("marca inSuccessZone cuando los valores cumplen el criterio", () => {
    expect(computeParamSandboxVisual(payload, { rate: 5 }).inSuccessZone).toBe(true);
    expect(computeParamSandboxVisual(payload, { rate: 2 }).inSuccessZone).toBe(false);
  });

  it("eleva el pico de la trayectoria según el valor actual del parámetro", () => {
    const low = computeParamSandboxVisual(payload, { rate: 1 });
    const high = computeParamSandboxVisual(payload, { rate: 10 });
    const lowPeak = Math.max(...low.points.map((p) => p.y));
    const highPeak = Math.max(...high.points.map((p) => p.y));
    expect(highPeak).toBeGreaterThan(lowPeak);
  });

  it("ancla la trayectoria al parameterId del success, no al primer parámetro", () => {
    const multi: ParamSandboxPayload = {
      parameters: [
        { id: "noise", label: "Ruido", min: 0, max: 10, initial: 10 },
        { id: "rate", label: "Velocidad", min: 1, max: 10, initial: 1 },
      ],
      success: { kind: "target", parameterId: "rate", value: 5 },
    };
    const visual = computeParamSandboxVisual(multi, { noise: 10, rate: 5 });
    const peak = Math.max(...visual.points.map((p) => p.y));
    expect(peak).toBeCloseTo(4 / 9, 5);
    expect(visual.successMarker.y).toBeCloseTo(4 / 9, 5);
  });

  it("expone banda de umbral para criterio range", () => {
    const rangePayload: ParamSandboxPayload = {
      parameters: [{ id: "steps", label: "Pasos", min: 3, max: 12, initial: 8 }],
      success: { kind: "range", parameterId: "steps", min: 3, max: 5 },
    };
    const visual = computeParamSandboxVisual(rangePayload, { steps: 4 });
    expect(visual.successBand).toEqual({
      yMin: 0,
      yMax: (5 - 3) / (12 - 3),
    });
  });
});
