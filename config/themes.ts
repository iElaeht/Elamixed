export type ThemeId =
  | "light"
  | "dark"
  | "dracula"
  | "catppuccin"
  | "nord"
  | "tokyo-night"
  | "solarized-light"
  | "system"

export type ThemeVariant = "light" | "dark"

export interface ThemeEntry {
  id: ThemeId
  label: string
  variant: ThemeVariant
  preview: string
}

export const THEMES: ThemeEntry[] = [
  { id: "light", label: "Claro", variant: "light", preview: "hsl(0 0% 100%)" },
  { id: "dark", label: "Oscuro", variant: "dark", preview: "hsl(222 84% 5%)" },
  { id: "dracula", label: "Dracula", variant: "dark", preview: "hsl(263 30% 12%)" },
  { id: "catppuccin", label: "Catppuccin", variant: "dark", preview: "hsl(226 22% 14%)" },
  { id: "nord", label: "Nord", variant: "dark", preview: "hsl(223 27% 12%)" },
  { id: "tokyo-night", label: "Tokyo Night", variant: "dark", preview: "hsl(239 43% 11%)" },
  { id: "solarized-light", label: "Solarized Light", variant: "light", preview: "hsl(47 18% 97%)" },
  { id: "system", label: "Sistema", variant: "light", preview: "hsl(222 84% 5%)" },
]

export function getThemeById(id: ThemeId): ThemeEntry | undefined {
  return THEMES.find((t) => t.id === id)
}

export function isSystemTheme(id: ThemeId): boolean {
  return id === "system"
}

export function resolveVariant(themeId: ThemeId): ThemeVariant {
  const theme = getThemeById(themeId)
  if (!theme) return "light"
  if (theme.id === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  }
  return theme.variant
}
