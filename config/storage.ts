import { join } from "path"

export const TEMP_DIR = process.env.TEMP_DIR ?? "./storage/tmp"
export const CLEANUP_MAX_AGE_MINUTES = Number(
  process.env.CLEANUP_MAX_AGE_MINUTES ?? "1440"
)
export const CLEANUP_INTERVAL_MINUTES = Number(
  process.env.CLEANUP_INTERVAL_MINUTES ?? "60"
)

export const DEFAULT_TMP_PREFIX = "elamixed-"

/**
 * Ruta absoluta del directorio temporal, normalizada desde TEMP_DIR.
 */
export function tempDirRoot(): string {
  return join(/*turbopackIgnore: true*/ process.cwd(), TEMP_DIR)
}
