import * as path from "path"

/**
 * Asegura que `target` quede dentro de `base`. Lanza si intentara escapar
 * (protección contra traversal de rutas al trabajar en storage/tmp/).
 */
export function assertWithin(base: string, target: string): string {
  const baseResolved = path.resolve(base)
  const targetResolved = path.resolve(target)

  const relative = path.relative(baseResolved, targetResolved)
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Path escapes base directory: ${target}`)
  }

  return targetResolved
}
