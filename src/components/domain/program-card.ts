import { el } from "../../lib/dom";
import type { Program } from "../../state/types";
import { surfaceCard } from "../cards";
import { progressLabeled } from "../progress";

export function programCard(opts: {
  program: Program;
  percent?: number;
  onClick?: () => void;
}): HTMLElement {
  const { program, percent, onClick } = opts;
  return surfaceCard({
    onClick,
    asButton: true,
    children: [
      el("p", { className: "label-caps text-primary-container" }, [
        `${program.level} · ${program.focus}`,
      ]),
      el("h3", { className: "mt-1 text-lg font-bold text-navy" }, [program.title]),
      el("p", { className: "mt-1 line-clamp-2 text-sm text-on-surface-variant" }, [
        program.description,
      ]),
      percent !== undefined
        ? el("div", { className: "mt-3" }, [
            progressLabeled({ label: "Progreso", percent, size: "xs" }),
          ])
        : null,
    ],
  });
}