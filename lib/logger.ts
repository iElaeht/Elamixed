export type LogLevel = "debug" | "info" | "warn" | "error"

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

const MIN_LEVEL: LogLevel = process.env.NODE_ENV === "production" ? "info" : "debug"

export function logger(level: LogLevel, message: string, ...meta: unknown[]): void {
  if (LEVEL_ORDER[level] < LEVEL_ORDER[MIN_LEVEL]) return
  const timestamp = new Date().toISOString()
  const args = [timestamp, level.toUpperCase(), message, ...meta]
  switch (level) {
    case "error":
      console.error(...args)
      break
    case "warn":
      console.warn(...args)
      break
    default:
      console.info(...args)
  }
}

export const debug = (message: string, ...meta: unknown[]) => logger("debug", message, ...meta)
export const info = (message: string, ...meta: unknown[]) => logger("info", message, ...meta)
export const warn = (message: string, ...meta: unknown[]) => logger("warn", message, ...meta)
export const error = (message: string, ...meta: unknown[]) => logger("error", message, ...meta)
