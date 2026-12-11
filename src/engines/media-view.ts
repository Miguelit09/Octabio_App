import type { MediaKind } from "./payloads";
import { resolveAllowedMediaSrc } from "./media-src";

/**
 * Plan puro de presentación del media_player (#11).
 * El renderer monta DOM a partir de este plan; nunca HTML arbitrario ni iframe de lección.
 */
export type MediaViewPlan =
  | { mode: "image"; src: string }
  | { mode: "video"; src: string }
  | { mode: "pdf"; src: string }
  | { mode: "unavailable"; kind: MediaKind };

export function planMediaView(input: {
  kind?: MediaKind;
  src?: string;
}): MediaViewPlan {
  const kind: MediaKind = input.kind ?? "video";
  const allowed = resolveAllowedMediaSrc(input.src);
  if (!allowed) {
    return { mode: "unavailable", kind };
  }

  switch (kind) {
    case "image":
      return { mode: "image", src: allowed };
    case "pdf":
      return { mode: "pdf", src: allowed };
    case "video":
      return { mode: "video", src: allowed };
  }
}
