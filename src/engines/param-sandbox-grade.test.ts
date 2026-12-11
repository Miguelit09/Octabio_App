import { describe, expect, it } from "vitest";
import type { ParamSandboxPayload } from "./payloads";
import {
  gradeParamSandbox,
  meetsParamSandboxSuccess,
  paramSandboxAttemptStatus,
} from "./param-sandbox-grade";

const targetPayload: ParamSandboxPayload = {
  parameters: [
    {
      id: "rate",
      label: "Velocidad",
      min: 1,
      max: 10,
      initial: 1,
      step: 1,
      unit: "Hz",
    },
  ],
  success: { kind: "target", parameterId: "rate", value: 5, tolerance: 0 },
};

const rangePayload: ParamSandboxPayload = {
  parameters: [
    {
      id: "steps",
      label: "Pasos",
      min: 3,
      max: 12,
      initial: 8,
    },
  ],
  success: { kind: "range", parameterId: "steps", min: 3, max: 5 },
};

describe("meetsParamSandboxSuccess", () => {
  it("acepta el valor objetivo exacto", () => {
    expect(meetsParamSandboxSuccess(targetPayload, { rate: 5 })).toBe(true);
    expect(meetsParamSandboxSuccess(targetPayload, { rate: 4 })).toBe(false);
  });

  it("respeta tolerancia en criterio target", () => {
    const withTol: ParamSandboxPayload = {
      ...targetPayload,
      success: { kind: "target", parameterId: "rate", value: 5, tolerance: 0.5 },
    };
    expect(meetsParamSandboxSuccess(withTol, { rate: 5.4 })).toBe(true);
    expect(meetsParamSandboxSuccess(withTol, { rate: 5.6 })).toBe(false);
  });

  it("acepta valores dentro del umbral range", () => {
    expect(meetsParamSandboxSuccess(rangePayload, { steps: 4 })).toBe(true);
    expect(meetsParamSandboxSuccess(rangePayload, { steps: 3 })).toBe(true);
    expect(meetsParamSandboxSuccess(rangePayload, { steps: 5 })).toBe(true);
    expect(meetsParamSandboxSuccess(rangePayload, { steps: 6 })).toBe(false);
  });
});

describe("gradeParamSandbox", () => {
  it("marca correct/incorrect según el criterio", () => {
    expect(gradeParamSandbox(targetPayload, { rate: 5 })).toBe("correct");
    expect(gradeParamSandbox(targetPayload, { rate: 2 })).toBe("incorrect");
  });
});

describe("paramSandboxAttemptStatus", () => {
  it("continue completa sin exigir ganar", () => {
    expect(paramSandboxAttemptStatus(false, "continue")).toBe("completed");
    expect(paramSandboxAttemptStatus(true, "continue")).toBe("completed");
  });

  it("check solo marca correct si cumple el criterio", () => {
    expect(paramSandboxAttemptStatus(true, "check")).toBe("correct");
    expect(paramSandboxAttemptStatus(false, "check")).toBe("incorrect");
  });
});
