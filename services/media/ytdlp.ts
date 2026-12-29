import fs from "fs"
import { YTDLP_BIN, FFMPEG_BIN } from "./binaries"
import { run } from "./runner"
import { DownloadOptions, MediaMetadata } from "@/lib/platforms/types"
import { info } from "@/lib/logger"

/**
 * Extrae metadata de una URL usando `yt-dlp --dump-json --no-download`.
 * No descarga nada; solo inspecciona.
 */
export async function getMediaMetadata(
  url: string,
  options: DownloadOptions = {}
): Promise<MediaMetadata> {
  const { timeoutMs, signal } = options

  const { stdout, stderr, code } = await run(
    YTDLP_BIN,
    ["--dump-json", "--no-download", url],
    { timeoutMs, signal, maxBufferMB: 10 }
  )

  if (code !== 0 || !stdout) {
    throw new Error(
      `yt-dlp falló para ${url} (código ${code}): ${stderr || stdout}`
    )
  }

  const raw = JSON.parse(stdout) as Record<string, unknown>

  const formats = Array.isArray(raw.formats)
    ? raw.formats.map((f: Record<string, unknown>) => ({
        format_id: String(f.format_id ?? ""),
        ext: String(f.ext ?? ""),
        acodec: String(f.acodec ?? ""),
        vcodec: String(f.vcodec ?? ""),
        height: typeof f.height === "number" ? f.height : undefined,
        width: typeof f.width === "number" ? f.width : undefined,
        filesize: typeof f.filesize === "number" ? f.filesize : undefined,
        fps: typeof f.fps === "number" ? f.fps : undefined,
        tbr: typeof f.tbr === "number" ? f.tbr : undefined,
      }))
    : []

  return {
    platform: "pinterest",
    url,
    id: typeof raw.id === "string" ? raw.id : undefined,
    title: typeof raw.title === "string" ? raw.title : undefined,
    uploader: typeof raw.uploader === "string" ? raw.uploader : undefined,
    duration: typeof raw.duration === "number" ? raw.duration : undefined,
    thumbnail: typeof raw.thumbnail === "string" ? raw.thumbnail : undefined,
    width: typeof raw.width === "number" ? raw.width : undefined,
    height: typeof raw.height === "number" ? raw.height : undefined,
    formats,
  }
}

/**
 * Descarga y convierte media dentro de `jobDir` usando `yt-dlp`.
 * Devuelve el nombre del archivo descargado dentro del jobDir.
 * El llamador es responsable de limpiar `jobDir` con `safeRemove`.
 */
export async function downloadToJobDir(
  url: string,
  jobDir: string,
  options: DownloadOptions = {}
): Promise<string> {
  const { timeoutMs, signal, format } = options

  const outputTemplate = `${jobDir}/%(title)s.%(ext)s`

  const args = [
    "--no-playlist",
    "--output",
    outputTemplate,
    "--ffmpeg-location",
    FFMPEG_BIN,
  ]

  if (format) {
    args.push("--format", format)
  }

  args.push(url)

  const { code, stderr } = await run(YTDLP_BIN, args, {
    timeoutMs,
    signal,
    maxBufferMB: 50,
  })

  if (code !== 0) {
    throw new Error(
      `yt-dlp falló al descargar ${url} (código ${code}): ${stderr}`
    )
  }

  const entries = fs.readdirSync(jobDir)
  if (entries.length === 0) {
    throw new Error(`yt-dlp no produjo ningún archivo en ${jobDir}`)
  }

  const fileName = entries[0]
  info(`[ytdlp] descarga lista en ${jobDir}/${fileName}`)

  return fileName
}
