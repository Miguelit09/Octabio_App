import type { EngineId, StepType } from "../state/types";

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | boolean | number | undefined> = {},
  children: (Node | string | null | undefined)[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue;
    if (key === "className") {
      node.setAttribute("class", String(value));
    } else if (key === "checked" && value === true && node instanceof HTMLInputElement) {
      node.checked = true;
    } else if (key === "selected" && value === true && node instanceof HTMLOptionElement) {
      node.selected = true;
    } else if (key === "value" && "value" in node) {
      (node as HTMLInputElement).value = String(value);
    } else if (value === true) {
      node.setAttribute(key, "");
    } else {
      node.setAttribute(key, String(value));
    }
  }
  for (const child of children) {
    if (child == null) continue;
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

export function clear(root: HTMLElement): void {
  root.replaceChildren();
}

export function stepTypeLabel(type: StepType): string {
  const map: Record<StepType, string> = {
    observe: "Observar",
    predict: "Predecir",
    challenge: "Reto",
    debug: "Depurar",
    optimize: "Optimizar",
    synthesize: "Sintetizar",
    media: "Multimedia",
  };
  return map[type];
}

export function engineLabel(engineId: EngineId): string {
  const map: Record<EngineId, string> = {
    quiz: "Cuestionario",
    param_sandbox: "Sandbox de parámetros",
    block_workspace: "Espacio de bloques",
    spot_error: "Detectar error",
    media_player: "Reproductor",
  };
  return map[engineId];
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
