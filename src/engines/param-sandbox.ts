import { button } from "../components/buttons";
import { surfaceCard } from "../components/cards";
import { el } from "../lib/dom";
import type { StepType } from "../state/types";
import { createAttemptStatusRegion, reportAttempt } from "./attempt-ui";
import {
  gradeParamSandbox,
  paramSandboxAttemptStatus,
  type ParamSandboxValues,
} from "./param-sandbox-grade";
import {
  computeParamSandboxVisual,
  type ParamSandboxVisualState,
} from "./param-sandbox-visual";
import {
  readParamSandboxPayload,
  type ParamSandboxParameter,
  type ParamSandboxPayload,
} from "./payloads";
import type { EngineMountContext, EngineRenderer } from "./types";

type OnResult = EngineMountContext["onResult"];

export const paramSandboxEngine: EngineRenderer = {
  mount(host, ctx) {
    const payload = readParamSandboxPayload(ctx.step.payload);
    const statusEl = createAttemptStatusRegion();

    const values: ParamSandboxValues = Object.fromEntries(
      payload.parameters.map((param) => [param.id, param.initial]),
    );

    const canvas = el("canvas", {
      width: "320",
      height: "160",
      className: "mt-3 w-full max-w-md rounded-xl bg-surface-container",
      "aria-label": "Trayectoria 2D según los parámetros",
    }) as HTMLCanvasElement;

    const controls = el("div", { className: "mt-4 flex flex-col gap-4" });
    for (const param of payload.parameters) {
      controls.append(mountSlider(param, values, () => redraw()));
    }

    const actions = mountActions(ctx.step.type, payload, values, statusEl, ctx.onResult);

    const promptText = payload.prompt ?? "Ajusta los parámetros y observa el resultado.";

    host.replaceChildren(
      surfaceCard({
        children: [
          el("p", { className: "font-bold text-navy" }, ["Sandbox de parámetros"]),
          el("p", { className: "mt-2 text-sm text-on-surface-variant" }, [promptText]),
          canvas,
          controls,
          actions,
          statusEl,
        ],
      }),
    );

    function redraw(): void {
      paintTrajectory(canvas, computeParamSandboxVisual(payload, values));
    }

    redraw();
  },
};

function mountSlider(
  param: ParamSandboxParameter,
  values: ParamSandboxValues,
  onChange: () => void,
): HTMLElement {
  const rangeStep = param.step ?? 1;
  const valueLabel = el("span", { className: "text-sm text-on-surface-variant" }, [
    formatValue(values[param.id] ?? param.initial, param.unit),
  ]);

  const input = el("input", {
    type: "range",
    min: String(param.min),
    max: String(param.max),
    step: String(rangeStep),
    value: String(values[param.id] ?? param.initial),
    className: "mt-2 w-full accent-primary",
    "aria-label": param.label,
  }) as HTMLInputElement;

  input.addEventListener("input", () => {
    const next = Number(input.value);
    values[param.id] = next;
    valueLabel.replaceChildren(document.createTextNode(formatValue(next, param.unit)));
    onChange();
  });

  return el("div", {}, [
    el("div", { className: "flex items-center justify-between gap-2" }, [
      el("p", { className: "text-sm font-medium text-navy" }, [param.label]),
      valueLabel,
    ]),
    input,
  ]);
}

function mountActions(
  stepType: StepType,
  payload: ParamSandboxPayload,
  values: ParamSandboxValues,
  statusEl: HTMLElement,
  onResult: OnResult,
): HTMLElement {
  const children: HTMLElement[] = [];

  if (stepType === "observe") {
    children.push(
      button({
        variant: "secondary",
        label: "Continuar explorando",
        className: "mt-2",
        onClick: () => {
          const meets = gradeParamSandbox(payload, values) === "correct";
          const status = paramSandboxAttemptStatus(meets, "continue");
          reportAttempt(
            statusEl,
            onResult,
            { status },
            "Exploración registrada. Puedes continuar.",
          );
        },
      }),
    );
  } else {
    // challenge / optimize (y demás): el éxito exige cumplir el criterio.
    children.push(
      button({
        variant: "secondary",
        label: "Comprobar",
        className: "mt-2",
        onClick: () => {
          const meets = gradeParamSandbox(payload, values) === "correct";
          const status = paramSandboxAttemptStatus(meets, "check");
          if (status === "correct") {
            reportAttempt(
              statusEl,
              onResult,
              { status: "correct" },
              "Parámetros en la zona de éxito.",
            );
          } else {
            reportAttempt(
              statusEl,
              onResult,
              { status: "incorrect" },
              "Aún fuera del criterio. Ajusta los controles.",
            );
          }
        },
      }),
    );
  }

  return el("div", { className: "flex flex-wrap gap-2" }, children);
}

function paintTrajectory(canvas: HTMLCanvasElement, visual: ParamSandboxVisualState): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const pad = 16;

  ctx.clearRect(0, 0, w, h);

  // Fondo / suelo
  ctx.strokeStyle = "rgba(15, 23, 42, 0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, h - pad);
  ctx.lineTo(w - pad, h - pad);
  ctx.stroke();

  const toX = (x: number) => pad + x * (w - pad * 2);
  const toY = (y: number) => h - pad - y * (h - pad * 2);

  // Banda de umbral (criterio range)
  if (visual.successBand) {
    const top = toY(visual.successBand.yMax);
    const bottom = toY(visual.successBand.yMin);
    ctx.fillStyle = visual.inSuccessZone
      ? "rgba(22, 163, 74, 0.12)"
      : "rgba(234, 179, 8, 0.12)";
    ctx.fillRect(pad, top, w - pad * 2, Math.max(1, bottom - top));
  }

  // Zona de éxito (marcador)
  const mx = toX(visual.successMarker.x);
  const my = toY(visual.successMarker.y);
  ctx.fillStyle = visual.inSuccessZone ? "rgba(22, 163, 74, 0.25)" : "rgba(234, 179, 8, 0.25)";
  ctx.beginPath();
  ctx.arc(mx, my, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = visual.inSuccessZone ? "rgb(22, 163, 74)" : "rgb(202, 138, 4)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Trayectoria
  if (visual.points.length === 0) return;
  ctx.strokeStyle = visual.inSuccessZone ? "rgb(22, 163, 74)" : "rgb(30, 64, 175)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const first = visual.points[0]!;
  ctx.moveTo(toX(first.x), toY(first.y));
  for (let i = 1; i < visual.points.length; i += 1) {
    const p = visual.points[i]!;
    ctx.lineTo(toX(p.x), toY(p.y));
  }
  ctx.stroke();
}

function formatValue(value: number, unit?: string): string {
  return unit ? `${value} ${unit}` : String(value);
}
