/**
 * Seam: API pública del store para telemetría de intentos por paso
 * (preparación SRS V1.1, issue #6).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_PASSWORD } from "../data/seed";

const memory = new Map<string, string>();

function installLocalStorage(): void {
  memory.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memory.set(key, value);
    },
    removeItem: (key: string) => {
      memory.delete(key);
    },
    clear: () => memory.clear(),
    get length() {
      return memory.size;
    },
    key: (index: number) => [...memory.keys()][index] ?? null,
  });
}

describe("store step attempt telemetry", () => {
  beforeEach(() => {
    installLocalStorage();
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  async function loadStore() {
    const { store } = await import("./store");
    store.resetDemo();
    return store;
  }

  it("registra intentos por paso con timestamp, outcome e índice de intento", async () => {
    const store = await loadStore();
    const login = store.login("estudiante@octabio.test", DEMO_PASSWORD);
    expect(login.ok).toBe(true);

    const programId = "prog-algo-sec";
    const stepId = store.stepsForProgram(programId)[0]?.id;
    expect(stepId).toBeTruthy();

    const first = store.recordStepAttempt(programId, stepId!, "incorrect");
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    expect(first.attempt.stepId).toBe(stepId);
    expect(first.attempt.outcome).toBe("incorrect");
    expect(first.attempt.attemptNumber).toBe(1);
    expect(Number.isNaN(Date.parse(first.attempt.timestamp))).toBe(false);

    const second = store.recordStepAttempt(programId, stepId!, "correct");
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.attempt.attemptNumber).toBe(2);
    expect(second.attempt.outcome).toBe("correct");

    const session = store.getSession();
    expect(session).toBeTruthy();
    const history = store.stepAttemptsFor(session!.id, programId, stepId!);
    expect(history).toHaveLength(2);
    expect(history.map((a) => a.attemptNumber)).toEqual([1, 2]);
  });

  it("completar un paso no borra el historial de intentos", async () => {
    const store = await loadStore();
    store.login("estudiante@octabio.test", DEMO_PASSWORD);

    const programId = "prog-algo-sec";
    const stepId = store.stepsForProgram(programId)[0]?.id!;

    store.recordStepAttempt(programId, stepId, "incorrect");
    store.recordStepAttempt(programId, stepId, "correct");

    const completed = store.completeStep(programId, stepId);
    expect(completed.ok).toBe(true);

    const session = store.getSession()!;
    expect(store.stepAttemptsFor(session.id, programId, stepId)).toHaveLength(2);
  });

  it("persiste los intentos tras recargar el estado desde localStorage", async () => {
    const store = await loadStore();
    store.login("estudiante@octabio.test", DEMO_PASSWORD);

    const programId = "prog-algo-sec";
    const stepId = store.stepsForProgram(programId)[0]?.id!;
    store.recordStepAttempt(programId, stepId, "incorrect");

    vi.resetModules();
    const { store: reloaded } = await import("./store");
    const session = reloaded.getSession();
    expect(session).toBeTruthy();
    expect(reloaded.stepAttemptsFor(session!.id, programId, stepId)).toEqual([
      expect.objectContaining({
        stepId,
        outcome: "incorrect",
        attemptNumber: 1,
      }),
    ]);
  });
});
