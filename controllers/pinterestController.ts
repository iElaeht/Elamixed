import { validatePinterestUrl } from "@/lib/platforms/pinterest"
import { createJobDir } from "@/services/cleanup/tempCleanup"
import { safeRemove } from "@/services/cleanup/tempCleanup"
import { getMediaMetadata, downloadToJobDir } from "@/services/media/ytdlp"
import { streamResponse } from "@/services/media/streamResponse"
import { DownloadOptions } from "@/lib/platforms/types"

export type PinterestControllerDeps = {
  getMediaMetadata: typeof getMediaMetadata
  downloadToJobDir: typeof downloadToJobDir
  streamResponse: typeof streamResponse
}

export function createPinterestController(deps?: Partial<PinterestControllerDeps>) {
  const {
    getMediaMetadata: gmm = getMediaMetadata,
    downloadToJobDir: dtd = downloadToJobDir,
    streamResponse: sr = streamResponse,
  } = deps ?? {}

  async function handleMetadata(url: string) {
    const validation = validatePinterestUrl(url)
    if (!validation.ok) {
      return new Response(JSON.stringify({ ok: false, reason: validation.reason }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    try {
      const metadata = await gmm(url)
      return new Response(JSON.stringify({ ok: true, metadata }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    } catch (err) {
      return new Response(
        JSON.stringify({ ok: false, reason: err instanceof Error ? err.message : String(err) }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      )
    }
  }

  async function handleDownload(url: string, options: DownloadOptions = {}) {
    const validation = validatePinterestUrl(url)
    if (!validation.ok) {
      return new Response(JSON.stringify({ ok: false, reason: validation.reason }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    const jobDir = await createJobDir(`pinterest-${Date.now()}`)

    try {
      const fileName = await dtd(url, jobDir, options)
      const filePath = `${jobDir}/${fileName}`
      return sr({ filePath, jobDir, fileName })
    } catch (err) {
      await safeRemove(jobDir)
      return new Response(
        JSON.stringify({ ok: false, reason: err instanceof Error ? err.message : String(err) }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      )
    }
  }

  return { handleMetadata, handleDownload }
}

export const pinterestController = createPinterestController()
