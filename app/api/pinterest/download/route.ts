import { pinterestController } from "@/controllers/pinterestController"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const { url, format, timeoutMs } = (await req.json()) as {
    url?: string
    format?: string
    timeoutMs?: number
  }
  if (!url) {
    return new Response(JSON.stringify({ ok: false, reason: "url requerida" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const options = { format, timeoutMs }
  return pinterestController.handleDownload(url, options)
}
