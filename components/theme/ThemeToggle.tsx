"use client"

import { useTheme } from "./ThemeProvider"
import { Sun, Moon } from "lucide-react"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  const nextTheme = theme === "light" ? "dark" : theme === "dark" ? "system" : "light"

  const icon = theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label="Cambiar tema"
      className="inline-flex items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 p-1"
    >
      {icon}
    </button>
  )
}
