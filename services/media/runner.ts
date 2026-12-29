import { spawn } from "child_process"

export type RunResult = {
  code: number | null
  stdout: string
  stderr: string
}

export type RunOptions = {
  timeoutMs?: number
  signal?: AbortSignal
  cwd?: string
  env?: NodeJS.ProcessEnv
  maxBufferMB?: number
}

/**
 * Ejecuta un proceso con `child_process.spawn` (nunca `exec`).
 * Captura stdout/stderr acotados, soporta `timeoutMs` y `AbortSignal`,
 * y rechaza con un error descriptivo si el proceso falla o muere por señal.
 */
export function run(
  command: string,
  args: string[] = [],
  options: RunOptions = {}
): Promise<RunResult> {
  const {
    timeoutMs,
    signal,
    cwd,
    env,
    maxBufferMB = 50,
  } = options

  const maxBuffer = maxBufferMB * 1024 * 1024
  const { promise, resolve, reject } = Promise.withResolvers<RunResult>()

  let stdout = ""
  let stderr = ""
  let settled = false

  const child = spawn(command, args, { cwd, env })

  const finish = () => {
    if (timer) clearTimeout(timer)
    if (signal) signal.removeEventListener("abort", onAbort)
  }

  const settle = (value: RunResult | Promise<RunResult> | Error) => {
    if (settled) return
    settled = true
    finish()
    if (value instanceof Error) reject(value)
    else resolve(value)
  }

  const onAbort = () => {
    try {
      child.kill("SIGTERM")
    } catch {
      // ignore
    }
    settle(new Error("Operación abortada"))
  }

  const timer = timeoutMs ? setTimeout(() => {
    try {
      child.kill("SIGTERM")
    } catch {
      // ignore
    }
    settle(new Error(`Tiempo de espera agotado (${timeoutMs} ms)`))
  }, timeoutMs) : null

  child.stdout.on("data", (chunk) => {
    stdout += chunk.toString("utf8")
    if (Buffer.byteLength(stdout, "utf8") > maxBuffer) {
      child.kill("SIGTERM")
      settle(new Error(`stdout excedió el límite de ${maxBufferMB} MB`))
    }
  })

  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString("utf8")
    if (Buffer.byteLength(stderr, "utf8") > maxBuffer) {
      child.kill("SIGTERM")
      settle(new Error(`stderr excedió el límite de ${maxBufferMB} MB`))
    }
  })

  child.on("error", (err) => {
    settle(new Error(`No se pudo iniciar "${command} ${args.join(" ")}": ${err.message}`))
  })

  child.on("close", (code, signalName) => {
    if (signalName) {
      settle(new Error(`Proceso "${command} ${args.join(" ")}" terminado por señal ${signalName}`))
      return
    }
    settle({ code, stdout, stderr })
  })

  if (signal) {
    if (signal.aborted) {
      try {
        child.kill("SIGTERM")
      } catch {
        // ignore
      }
      settle(new Error("Operación abortada antes de iniciar el proceso"))
      return promise
    }
    signal.addEventListener("abort", onAbort, { once: true })
  }

  return promise
}
