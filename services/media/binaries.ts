import { execFileSync } from "child_process"

/**
 * Resuelve la ruta de un binario externo.
 * Prioridad: variable de entorno indicada en `envKey` → nombre directo (PATH del sistema).
 */
export function resolveBinary(envKey?: string, fallbackName = ""): string {
  if (envKey && process.env[envKey]) {
    return process.env[envKey]!
  }
  return fallbackName
}

export const YTDLP_BIN = resolveBinary("YTDLP_PATH", "yt-dlp")
export const FFMPEG_BIN = resolveBinary("FFMPEG_PATH", "ffmpeg")

/**
 * Ejecuta `binary --version` y devuelve la versión recortada o un error.
 * Nunca lanza: devuelve `{ available: false, error }` si falla.
 */
export function checkBinaryVersion(binary: string): {
  available: boolean
  version?: string
  error?: string
} {
  try {
    const output = execFileSync(binary, ["--version"], {
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    })
    const version = output.toString().trim().split("\n")[0]
    return { available: true, version }
  } catch (err) {
    return {
      available: false,
      error: err instanceof Error ? err.message : String(err),
    }
  }
}
