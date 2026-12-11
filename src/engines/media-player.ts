import { button } from "../components/buttons";
import { surfaceCard } from "../components/cards";
import { el } from "../lib/dom";
import { planMediaView, type MediaViewPlan } from "./media-view";
import { readMediaPlayerPayload } from "./payloads";
import type { EngineRenderer } from "./types";

/**
 * Motor `media_player` (#11): image / video / pdf desde `/content/...` o HTTPS.
 * Completar: «Marcar como visto» → `onResult({ status: "completed" })`.
 * No monta HTML arbitrario ni iframes de lección generada por IA.
 */
export const mediaPlayerEngine: EngineRenderer = {
  mount(host, ctx) {
    const payload = readMediaPlayerPayload(ctx.step.payload);
    const caption = payload.caption ?? ctx.step.title;
    const plan = planMediaView({ kind: payload.kind, src: payload.src });
    const media = renderMediaPlan(plan, caption);

    const markSeen = button({
      variant: "secondary",
      label: "Marcar como visto",
      className: "mt-4 w-full sm:w-auto",
      onClick: () => {
        ctx.onResult({ status: "completed" });
      },
    });

    host.replaceChildren(
      surfaceCard({
        children: [
          el("p", { className: "font-bold text-navy" }, ["Reproductor"]),
          media,
          markSeen,
        ],
      }),
    );
  },
};

function renderMediaPlan(plan: MediaViewPlan, caption: string): HTMLElement {
  switch (plan.mode) {
    case "image":
      return el("div", { className: "mt-3" }, [
        el("img", {
          src: plan.src,
          alt: caption,
          className:
            "max-h-72 w-full rounded-xl object-contain bg-surface-container",
        }),
        captionEl(caption),
      ]);

    case "video": {
      const video = el("video", {
        controls: true,
        playsInline: true,
        className: "mt-3 aspect-video w-full rounded-xl bg-navy",
        "aria-label": caption,
      }) as HTMLVideoElement;
      video.src = plan.src;
      return el("div", {}, [video, captionEl(caption)]);
    }

    case "pdf":
      // Mobile-first: CTA de apertura primero; <object> como vista embebida opcional
      // (muchos móviles no renderizan PDF inline). Sin iframe de lección HTML.
      return el("div", { className: "mt-3 flex flex-col gap-3" }, [
        captionEl(caption),
        el("a", {
          href: plan.src,
          target: "_blank",
          rel: "noopener noreferrer",
          className:
            "inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-center text-sm font-semibold text-on-primary sm:w-auto",
        }, ["Abrir PDF"]),
        el("object", {
          data: plan.src,
          type: "application/pdf",
          className:
            "hidden h-72 w-full rounded-xl bg-surface-container sm:block",
          "aria-label": caption,
        }),
      ]);

    case "unavailable":
      return el(
        "div",
        {
          className:
            "mt-3 flex min-h-40 items-center justify-center rounded-xl bg-navy p-4 text-center text-on-primary",
          role: "status",
        },
        [
          el("div", {}, [
            el("p", { className: "text-3xl", "aria-hidden": "true" }, [
              plan.kind === "pdf" ? "PDF" : plan.kind === "image" ? "IMG" : "▶",
            ]),
            captionEl(caption, "mt-2 text-sm opacity-80"),
          ]),
        ],
      );
  }
}

function captionEl(caption: string, className = "mt-2 text-sm text-on-surface-variant"): HTMLElement {
  return el("p", { className }, [caption]);
}
