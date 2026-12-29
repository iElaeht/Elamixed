import fs from "fs"
import path from "path"
import { assertWithin } from "@/lib/path"
import { safeRemove } from "@/services/cleanup/tempCleanup"

/**
 * Devuelve una Response que transmite `filePath` como adjunto con
 * `Content-Disposition: attachment`. Siempre ejecuta `safeRemove(jobDir)`
 * cuando el cuerpo se cierra, se cancela o falla.
 *
 * `filePath` debe residir dentro de `jobDir` (protección anti-traversal).
 */
export async function streamResponse({
  filePath,
  jobDir,
  fileName,
  contentType = "application/octet-stream",
}: {
  filePath: string
  jobDir: string
  fileName?: string
  contentType?: string
}): Promise<Response> {
  const root = path.resolve(/*turbopackIgnore: true*/ process.env.TEMP_DIR ?? "./storage/tmp")
  const resolvedFile = assertWithin(jobDir, filePath)

  const stat = await fs.promises.stat(resolvedFile)
  if (!stat.isFile()) {
    throw new Error(`${resolvedFile} no es un archivo`)
  }

  const stream = fs.createReadStream(resolvedFile)

  const response = new Response(stream as unknown as ReadableStream, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(stat.size),
      "Content-Disposition": `attachment; filename="${fileName ?? path.basename(resolvedFile)}"`,
      "Accept-Ranges": "bytes",
    },
  })

  const cleanup = () => {
    void safeRemove(jobDir).catch(() => {
      // ignore: best-effort cleanup
    })
  }

  stream.on("close", cleanup)
  stream.on("error", cleanup)

  return response
}
