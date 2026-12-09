import { button } from "../components/buttons";
import { surfaceCard } from "../components/cards";
import { el } from "../lib/dom";
import { readMediaPlayerPayload } from "./payloads";
import type { EngineRenderer } from "./types";

export const mediaPlayerEngine: EngineRenderer = {
  mount(host, ctx) {
    const payload = readMediaPlayerPayload(ctx.step.payload);
    const kind = payload.kind ?? "video";
    const caption = payload.caption ?? ctx.step.title;
    const media = renderMedia(kind, payload.src, caption);

    const markSeen = button({
      variant: "secondary",
      label: "Marcar como visto",
      className: "mt-4",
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

function renderMedia(
  kind: "video" | "pdf" | "image",
  src: string | undefined,
  caption: string,
): HTMLElement {
  if (kind === "image" && src) {
    return el("div", { className: "mt-3" }, [
      el("img", {
        src,
        alt: caption,
        className: "max-h-64 w-full rounded-xl object-contain bg-surface-container",
      }),
      el("p", { className: "mt-2 text-sm text-on-surface-variant" }, [caption]),
    ]);
  }

  if (kind === "video" && src) {
    const video = el("video", {
      controls: true,
      className: "mt-3 aspect-video w-full rounded-xl bg-navy",
      "aria-label": caption,
    }) as HTMLVideoElement;
    video.src = src;
    return el("div", {}, [
      video,
      el("p", { className: "mt-2 text-sm text-on-surface-variant" }, [caption]),
    ]);
  }

  // PDF o src ausente: placeholder seguro (sin iframe/HTML arbitrario).
  return el(
    "div",
    {
      className:
        "mt-3 flex aspect-video items-center justify-center rounded-xl bg-navy p-4 text-center text-on-primary",
    },
    [
      el("div", {}, [
        el("p", { className: "text-3xl", "aria-hidden": "true" }, [
          kind === "pdf" ? "PDF" : "▶",
        ]),
        el("p", { className: "mt-2 text-sm opacity-80" }, [caption]),
        src
          ? el("a", {
              href: src,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "mt-3 inline-block text-sm underline",
            }, ["Abrir recurso"])
          : null,
      ]),
    ],
  );
}
