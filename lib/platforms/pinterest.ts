/**
 * Validación de URLs de Pinterest con protección contra SSRF e inyección.
 * Solo permite hosts oficiales: pinterest.* y pin.it.
 */

const PINTEREST_HOST_RE =
  /^(?:(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+pinterest\.[a-z]{2,}|pin\.it)$/i

export function isPinterestUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return PINTEREST_HOST_RE.test(parsed.hostname)
  } catch {
    return false
  }
}

/**
 * Rechaza URLs peligrosas antes de pasarlas a yt-dlp:
 * - No debe ser una URL válida de Pinterest.
 * - No debe iniciar con `-` (evitar que yt-dlp lo interprete como bandera).
 * - Solo permite esquemas http/https.
 */
export function validatePinterestUrl(url: string): { ok: true } | { ok: false; reason: string } {
  if (!url || typeof url !== "string") {
    return { ok: false, reason: "URL requerida" }
  }

  if (url.startsWith("-")) {
    return { ok: false, reason: "URL no válida" }
  }

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return { ok: false, reason: "URL no válida" }
  }

  if (!/^https?:$/i.test(parsed.protocol)) {
    return { ok: false, reason: "Solo se permiten http y https" }
  }

  if (!PINTEREST_HOST_RE.test(parsed.hostname)) {
    return { ok: false, reason: "Host no permitido para Pinterest" }
  }

  return { ok: true }
}

export function pinterestHosts(): string[] {
  return ["pinterest.com", "pinterest.cl", "pinterest.co.uk", "pinterest.ca", "pinterest.com.au", "pinterest.de", "pinterest.fr", "pinterest.es", "pinterest.it", "pinterest.jp", "pinterest.br", "pinterest.in", "pin.it"]
}
