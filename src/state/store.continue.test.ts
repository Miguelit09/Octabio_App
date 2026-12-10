/**
 * Seam: API pública del store para continuación del estudiante
 * (issue #7: siguiente micro-lección pendiente).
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

describe("store nextPendingStep", () => {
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

  it("abre la siguiente micro-lección pendiente del seed demo", async () => {
    const store = await loadStore();
    const login = store.login("estudiante@octabio.test", DEMO_PASSWORD);
    expect(login.ok).toBe(true);

    const session = store.getSession();
    expect(session).toBeTruthy();

    // Seed: st-1 y st-2 completados → siguiente micro-lección empieza en st-3.
    const pending = store.nextPendingStep(session!.id, "prog-algo-sec");
    expect(pending).not.toBeNull();
    expect(pending!.step.id).toBe("st-3");
    expect(pending!.microLesson.id).toBe("ml-2");
  });
});
