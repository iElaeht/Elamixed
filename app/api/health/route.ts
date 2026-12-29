import { NextResponse } from "next/server"

import { YTDLP_BIN, FFMPEG_BIN, checkBinaryVersion } from "@/services/media/binaries"
import { createJobDir, safeRemove } from "@/services/cleanup/tempCleanup"

export async function GET() {
  const timestamp = new Date().toISOString()

  const ytdlp = checkBinaryVersion(YTDLP_BIN)
  const ffmpeg = checkBinaryVersion(FFMPEG_BIN)

  let storage = { ok: false as boolean, detail: "" as string }
  const jobDir = await createJobDir("health-check")
  try {
    safeRemove(jobDir).then(() => {
      // best-effort; el resultado ya se verificó por la creación exitosa
    })
    storage = { ok: true, detail: `writable: ${jobDir}` }
  } catch (err) {
    storage = {
      ok: false,
      detail: err instanceof Error ? err.message : String(err),
    }
  } finally {
    await safeRemove(jobDir)
  }

  const ok = ytdlp.available && ffmpeg.available && storage.ok

  return NextResponse.json(
    {
      ok,
      timestamp,
      tools: {
        ytdlp: {
          available: ytdlp.available,
          version: ytdlp.version,
          binary: YTDLP_BIN,
          error: ytdlp.error,
        },
        ffmpeg: {
          available: ffmpeg.available,
          version: ffmpeg.version,
          binary: FFMPEG_BIN,
          error: ffmpeg.error,
        },
      },
      storage,
    },
    { status: ok ? 200 : 503 }
  )
}
