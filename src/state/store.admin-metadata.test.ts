/**
 * Seam: API pública del store para metadatos de programa/misión
 * (CRUD ligero admin, issue #12).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

describe("store admin program/mission metadata", () => {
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

  it("actualiza metadatos de programa y los persiste en localStorage", async () => {
    const store = await loadStore();
    const programId = "prog-algo-sec";
    const before = store.getState().data.programs.find((p) => p.id === programId);
    expect(before).toBeTruthy();

    const saved = store.saveProgram({
      id: programId,
      title: "Algoritmos (demo admin)",
      description: "Descripción actualizada desde admin.",
      level: "secundaria",
      focus: "algoritmia-demo",
      active: false,
      coverLabel: "Algo demo",
    });

    expect(saved.id).toBe(programId);
    expect(saved.title).toBe("Algoritmos (demo admin)");
    expect(saved.active).toBe(false);
    expect(saved.focus).toBe("algoritmia-demo");

    const inState = store.getState().data.programs.find((p) => p.id === programId)!;
    expect(inState.title).toBe("Algoritmos (demo admin)");
    expect(inState.active).toBe(false);

    vi.resetModules();
    const { store: reloaded } = await import("./store");
    const afterReload = reloaded.getState().data.programs.find((p) => p.id === programId);
    expect(afterReload?.title).toBe("Algoritmos (demo admin)");
    expect(afterReload?.active).toBe(false);
    expect(afterReload?.focus).toBe("algoritmia-demo");
  });

  it("actualiza metadatos de misión existente y reordena el outline", async () => {
    const store = await loadStore();
    const programId = "prog-algo-sec";
    const outlineBefore = store.programOutline(programId);
    expect(outlineBefore.length).toBeGreaterThanOrEqual(2);

    const first = outlineBefore[0]!.mission;
    const second = outlineBefore[1]!.mission;

    const saved = store.saveMission({
      id: first.id,
      title: "Misión reordenada",
      description: "Metadatos de misión desde admin.",
      order: second.order + 10,
    });

    expect(saved.ok).toBe(true);
    if (!saved.ok) return;
    expect(saved.mission.id).toBe(first.id);
    expect(saved.mission.programId).toBe(programId);
    expect(saved.mission.title).toBe("Misión reordenada");
    expect(saved.mission.order).toBe(second.order + 10);

    const outlineAfter = store.programOutline(programId);
    const ids = outlineAfter.map((row) => row.mission.id);
    expect(ids.indexOf(first.id)).toBeGreaterThan(ids.indexOf(second.id));

    vi.resetModules();
    const { store: reloaded } = await import("./store");
    const mission = reloaded.getState().data.missions.find((m) => m.id === first.id);
    expect(mission?.title).toBe("Misión reordenada");
    expect(mission?.order).toBe(second.order + 10);
  });

  it("rechaza saveMission si la misión no existe", async () => {
    const store = await loadStore();
    const result = store.saveMission({
      id: "mis-inexistente",
      title: "X",
      description: "Y",
      order: 1,
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.length).toBeGreaterThan(0);
  });

  it("no crea misiones nuevas ni muta pasos al guardar metadatos", async () => {
    const store = await loadStore();
    const programId = "prog-algo-sec";
    const missionsBefore = store.getState().data.missions.filter((m) => m.programId === programId);
    const stepsBefore = store.getState().data.steps.map((s) => ({ ...s, payload: { ...s.payload } }));
    const mission = missionsBefore[0]!;

    store.saveMission({
      id: mission.id,
      title: "Solo título",
      description: mission.description,
      order: mission.order,
    });

    const missionsAfter = store.getState().data.missions.filter((m) => m.programId === programId);
    expect(missionsAfter).toHaveLength(missionsBefore.length);
    expect(store.getState().data.steps).toEqual(stepsBefore);
  });
});
