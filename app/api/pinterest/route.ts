import { NextResponse } from "next/server";
import { writeLog } from "@/utils/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const REQUEST_TIMEOUT_MS = 15000;

const ALLOWED_PINTEREST_HOSTS = new Set([
  "pinterest.com",
  "www.pinterest.com",
  "pin.it",
]);

const ALLOWED_MEDIA_HOSTS = new Set(["pinimg.com"]);

function isAllowedHost(hostname: string, allowed: Set<string>): boolean {
  const host = hostname.toLowerCase();
  if (allowed.has(host)) return true;
  return [...allowed].some((domain) => host.endsWith(`.${domain}`));
}

function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    });
}

function parseAndNormalizePinterestUrl(
  rawUrl: unknown
): { valid: true; cleanUrl: string; isShortLink: boolean } | { valid: false } {
  if (typeof rawUrl !== "string") return { valid: false };
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return { valid: false };

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { valid: false };
    }

    const host = parsed.hostname.toLowerCase();
    if (!isAllowedHost(host, ALLOWED_PINTEREST_HOSTS)) {
      return { valid: false };
    }

    return {
      valid: true,
      cleanUrl:
        host === "pin.it" ? parsed.toString() : `${parsed.origin}${parsed.pathname}`,
      isShortLink: host === "pin.it",
    };
  } catch {
    return { valid: false };
  }
}

function extractMetaContent(html: string, property: string): string | null {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["'][^>]*>|<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`,
    "i"
  );
  const match = html.match(regex);
  const raw = (match?.[1] || match?.[2] || "").trim();
  if (!raw) return null;
  return decodeHtmlEntities(raw);
}

function isSafeMediaUrl(urlString: string | null): boolean {
  if (!urlString) return false;
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    return isAllowedHost(parsed.hostname, ALLOWED_MEDIA_HOSTS);
  } catch {
    return false;
  }
}

function extractMp4Candidates(html: string): string[] {
  const normalized = html.replace(/\\u002F/g, "/").replace(/\\\//g, "/");
  const matches =
    normalized.match(
      /https?:\/\/(?:v|v1|i)\.pinimg\.com\/videos\/[^"'\s<>]+\.mp4(?:\?[^"'\s<>]*)?/gi
    ) || [];

  const unique = Array.from(new Set(matches.map((u) => decodeHtmlEntities(u))));
  return unique.sort((a, b) => {
    const score = (u: string) =>
      (u.includes("720") ? 20 : 0) +
      (u.includes("orig") ? 10 : 0) +
      (u.includes("480") ? 5 : 0);
    return score(b) - score(a);
  });
}

function extractHlsCandidate(html: string): string | null {
  const normalized = html.replace(/\\u002F/g, "/").replace(/\\\//g, "/");
  const match = normalized.match(
    /https?:\/\/v\.pinimg\.com\/videos\/[^"'\s<>]+\.m3u8(?:\?[^"'\s<>]*)?/i
  );
  return match ? decodeHtmlEntities(match[0]) : null;
}

function extractAuthor(html: string): string {
  const match =
    html.match(/"username"\s*:\s*"([^"]{1,60})"/i) ||
    html.match(/"full_name"\s*:\s*"([^"]{1,60})"/i);
  if (!match?.[1]) return "pinterest";
  return decodeHtmlEntities(match[1]).replace(/^@+/, "").trim() || "pinterest";
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Solicitud inválida." },
        { status: 400 }
      );
    }

    const rawUrl =
      typeof body === "object" && body !== null && "url" in body
        ? (body as { url?: unknown }).url
        : undefined;

    const parsed = parseAndNormalizePinterestUrl(rawUrl);
    if (!parsed.valid) {
      return NextResponse.json(
        {
          success: false,
          message: "Por favor, ingresa un enlace válido de Pinterest.",
        },
        { status: 400 }
      );
    }

    const pageResponse = await fetch(parsed.cleanUrl, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "es-PE,es;q=0.9,en-US;q=0.8,en;q=0.7",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const resolvedUrl = pageResponse.url || parsed.cleanUrl;
    const resolvedHost = new URL(resolvedUrl).hostname;
    if (!isAllowedHost(resolvedHost, ALLOWED_PINTEREST_HOSTS)) {
      return NextResponse.json(
        { success: false, message: "Destino de redirección no permitido." },
        { status: 403 }
      );
    }

    if (!pageResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          message: "Pinterest bloqueó o no encontró el pin solicitado.",
        },
        { status: pageResponse.status === 404 ? 404 : 502 }
      );
    }

    const html = await pageResponse.text();

    const title =
      extractMetaContent(html, "og:title") ||
      extractMetaContent(html, "twitter:title") ||
      "Pin de Pinterest";
    const author = extractAuthor(html);

    const ogImage =
      extractMetaContent(html, "og:image") ||
      extractMetaContent(html, "twitter:image");
    const safeCover = isSafeMediaUrl(ogImage) ? ogImage : null;

    const ogVideo =
      extractMetaContent(html, "og:video:secure_url") ||
      extractMetaContent(html, "og:video");
    const mp4Candidates = extractMp4Candidates(html).filter(isSafeMediaUrl);
    const bestVideo =
      (isSafeMediaUrl(ogVideo) && ogVideo?.includes(".mp4") ? ogVideo : null) ||
      mp4Candidates[0] ||
      null;

    if (bestVideo) {
      writeLog({
        scope: "Pinterest",
        level: "success",
        message: "Pin de video procesado",
        meta: { autor: `@${author}`, url: resolvedUrl },
      });

      return NextResponse.json(
        {
          success: true,
          data: {
            platform: "pinterest",
            type: "video",
            title,
            author,
            cover: safeCover,
            downloadUrl: bestVideo,
            hdUrl: bestVideo,
          },
        },
        { status: 200 }
      );
    }

    const hlsUrl = extractHlsCandidate(html);
    if (hlsUrl && isSafeMediaUrl(hlsUrl)) {
      writeLog({
        scope: "Pinterest",
        level: "warn",
        message: "Pin de video solo expone HLS (.m3u8) sin MP4 directo",
        meta: { autor: `@${author}`, url: resolvedUrl },
      });

      return NextResponse.json(
        {
          success: false,
          message:
            "Este video de Pinterest solo entrega stream HLS (.m3u8) y aún no tiene soporte de descarga directa MP4.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Este enlace de Pinterest no contiene un video MP4 descargable (solo se admiten videos públicos).",
      },
      { status: 404 }
    );
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    writeLog({
      scope: "Pinterest",
      level: "error",
      message: "Error al procesar enlace de Pinterest",
      meta: {
        detalle: error instanceof Error ? error.message : "Error desconocido",
      },
    });

    return NextResponse.json(
      {
        success: false,
        message: isTimeout
          ? "La consulta tardó demasiado. Intenta nuevamente."
          : "No se pudo procesar el enlace de Pinterest.",
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}