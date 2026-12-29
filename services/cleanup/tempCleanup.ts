import fs from "fs"
import path from "path"
import { assertWithin } from "@/lib/path"
import { info, error } from "@/lib/logger"
import { TEMP_DIR, CLEANUP_MAX_AGE_MINUTES } from "@/config/storage"

const fsPromises = fs.promises

/**
 * Crea un directorio temporal aislado para un trabajo de descarga/conversión.
 * El directorio queda dentro de `storage/tmp/` (o TEMP_DIR configurado).
 */
export async function createJobDir(jobId: string): Promise<string> {
  const root = path.resolve(TEMP_DIR)
  await fsPromises.mkdir(root, { recursive: true })

  const jobDir = path.join(root, jobId)
  await fsPromises.mkdir(jobDir, { recursive: true })

  info(`[tempCleanup] job dir creado: ${jobDir}`)
  return jobDir
}

/**
 * Elimina un archivo o carpeta dentro de `storage/tmp/` de forma segura.
 * Lanza si el objetivo escapara del directorio temporal (protección traversal).
 * Diseñado para usarse en un `finally`.
 */
export async function safeRemove(targetPath: string): Promise<void> {
  const root = path.resolve(TEMP_DIR)
  const resolved = assertWithin(root, targetPath)

  try {
    await fsPromises.rm(resolved, { recursive: true, force: true })
    info(`[tempCleanup] eliminado: ${resolved}`)
  } catch (err) {
    error(`[tempCleanup] falló al eliminar ${resolved}`, err instanceof Error ? err : String(err))
  }
}

/**
 * Barrido de archivos y carpetas huérfanas más viejas que
 * `CLEANUP_MAX_AGE_MINUTES` dentro de `storage/tmp/`.
 * Devuelve la lista de rutas eliminadas.
 */
export async function sweepOrphans(maxAgeMinutes: number = CLEANUP_MAX_AGE_MINUTES): Promise<string[]> {
  const root = path.resolve(TEMP_DIR)
  const removed: string[] = []
  const cutoff = Date.now() - maxAgeMinutes * 60 * 1000

  try {
    await fsPromises.access(root)
  } catch {
    return removed
  }

  const entries = await fsPromises.readdir(root, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(root, entry.name)

    try {
      const stat = await fsPromises.stat(fullPath)
      if (stat.mtimeMs < cutoff) {
        await fsPromises.rm(fullPath, { recursive: true, force: true })
        removed.push(fullPath)
        info(`[tempCleanup] huérfano eliminado: ${fullPath}`)
      }
    } catch (err) {
      error(`[tempCleanup] falló al procesar ${fullPath}`, err instanceof Error ? err : String(err))
    }
  }

  return removed
}
