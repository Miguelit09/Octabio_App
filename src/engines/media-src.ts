/**
 * Allowlist de `src` para `media_player` (#11).
 * Solo rutas bajo `/content/...` (servidas desde `public/content/`) o URL HTTPS.
 */

export function resolveAllowedMediaSrc(src: string | undefined): string | undefined {
  if (src === undefined) return undefined;
  const trimmed = src.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith("/content/")) {
    // Bloquea traversal: no `..` en el path local.
    if (trimmed.includes("..")) return undefined;
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol === "https:") return trimmed;
  } catch {
    return undefined;
  }

  return undefined;
}
