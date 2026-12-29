import { pinterestController } from "@/controllers/pinterestController"

export const runtime = "nodejs"

export async function POST(req: Request) {
  const { url } = (await req.json()) as { url?: string }
  if (!url) {
    return new Response(JSON.stringify({ ok: false, reason: "url requerida" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }
  return pinterestController.handleMetadata(url)
}
