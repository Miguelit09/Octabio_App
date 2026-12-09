import { el } from "../lib/dom";
import type { EngineAttemptResult, EngineMountContext } from "./types";

/** Región live compartida por motores que reportan correct/incorrect. */
export function createAttemptStatusRegion(): HTMLElement {
  return el("div", { className: "mt-3", "aria-live": "polite" });
}

/** Pinta feedback local y notifica al visor vía `onResult`. */
export function reportAttempt(
  statusEl: HTMLElement,
  onResult: EngineMountContext["onResult"],
  result: EngineAttemptResult,
  message: string,
): void {
  const tone =
    result.status === "incorrect" ? "text-error" : "text-success";
  statusEl.replaceChildren(
    el("p", { className: `text-sm font-medium ${tone}` }, [message]),
  );
  onResult(result);
}
