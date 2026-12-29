export type SupportedPlatform = "pinterest" | "tiktok"

export interface MediaMetadata {
  platform: SupportedPlatform
  url: string
  id?: string
  title?: string
  uploader?: string
  duration?: number
  thumbnail?: string
  width?: number
  height?: number
  formats?: Array<{
    format_id: string
    ext: string
    acodec: string
    vcodec: string
    height?: number
    width?: number
    filesize?: number
    fps?: number
    tbr?: number
  }>
}

export interface DownloadOptions {
  timeoutMs?: number
  signal?: AbortSignal
  format?: string
  outputTemplate?: string
}

export interface DownloadResult {
  ok: boolean
  platform: SupportedPlatform
  url: string
  filePath?: string
  fileName?: string
  fileSize?: number
  duration?: number
  error?: string
}
