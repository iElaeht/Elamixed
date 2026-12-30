import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { getFfmpegPath, getYtDlpPath } from "@/utils/media-binaries";
import { writeLog } from "@/utils/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const execFileAsync = promisify(execFile);
const EXTRACT_TIMEOUT_MS = 60_000;

const ALLOWED_SOURCE_HOSTS = [
  "pinterest.com",
  "pin.it",
  "pinimg.com",
  "tiktok.com",
  "youtube.com",
  "youtu.be",
  "instagram.com",
];

function isAllowedSourceUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_SOURCE_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`)
    );
  } catch {
    return false;
  }
}

function sanitizeFileName(raw?: string | null): string {
  const base = (raw || "elamixed_audio")
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 64);
  return `${base || "elamixed_audio"}.mp3`;
}

export async function POST(request: NextRequest) {
  let tempDir: string | null = null;

  try {
    const body = (await request.json().catch(() => null)) as {
      url?: string;
      filename?: string;
    } | null;

    const targetUrl = body?.url?.trim() || "";
    if (!targetUrl || !isAllowedSourceUrl(targetUrl)) {
      return NextResponse.json(
        { success: false, message: "URL de origen no permitida." },
        { status: 400 }
      );
    }

    const downloadName = sanitizeFileName(body?.filename);
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "elamixed-mp3-"));
    const outputTemplate = path.join(tempDir, "audio.%(ext)s");
    const outputMp3 = path.join(tempDir, "audio.mp3");

    const ytdlp = getYtDlpPath();
    const ffmpeg = getFfmpegPath();

    const args = [
      "--no-playlist",
      "--no-warnings",
      "-x",
      "--audio-format",
      "mp3",
      "--audio-quality",
      "192K",
      "-o",
      outputTemplate,
    ];

    if (ffmpeg) {
      args.push("--ffmpeg-location", ffmpeg);
    }

    args.push(targetUrl);

    writeLog({
      scope: "AudioMP3",
      level: "info",
      message: "Extrayendo audio MP3 con yt-dlp",
      meta: { archivo: downloadName },
    });

    await execFileAsync(ytdlp, args, {
      timeout: EXTRACT_TIMEOUT_MS,
      windowsHide: true,
      maxBuffer: 4 * 1024 * 1024,
    });

    const mp3Buffer = await fs.readFile(outputMp3);

    return new NextResponse(mp3Buffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(mp3Buffer.byteLength),
        "Content-Disposition": `attachment; filename="${downloadName}"; filename*=UTF-8''${encodeURIComponent(downloadName)}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      ("killed" in error || /timed out/i.test(error.message));

    writeLog({
      scope: "AudioMP3",
      level: "error",
      message: isTimeout
        ? "Tiempo de espera agotado al convertir a MP3"
        : "Error al extraer MP3 con yt-dlp",
      meta: {
        detalle: error instanceof Error ? error.message : "Error desconocido",
      },
    });

    return NextResponse.json(
      {
        success: false,
        message: isTimeout
          ? "La conversión a MP3 tardó demasiado. Intenta nuevamente."
          : "No se pudo extraer el audio MP3 de este video.",
      },
      { status: isTimeout ? 504 : 500 }
    );
  } finally {
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    }
  }
}