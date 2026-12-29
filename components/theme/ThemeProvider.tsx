"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { THEMES, type ThemeId, resolveVariant } from "@/config/themes"

const STORAGE_KEY = "elamixed-theme"

function getStoredTheme(): ThemeId {
  if (typeof window === "undefined") return "system"
  const raw = localStorage.getItem(STORAGE_KEY)
  return (raw ?? "system") as ThemeId
}

const ThemeContext = createContext<{
  theme: ThemeId
  setTheme: (next: ThemeId) => void
  themes: typeof THEMES
} | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeId>(getStoredTheme)

  useEffect(() => {
    const root = document.documentElement
    const variant = resolveVariant(theme)

    root.setAttribute("data-theme", theme)

    if (variant === "dark") {
      root.classList.add("dark")
    } else {
      root.classList.remove("dark")
    }
  }, [theme])

  useEffect(() => {
    if (theme !== "system") return
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const handler = () => {
      const root = document.documentElement
      const variant = resolveVariant("system")
      root.setAttribute("data-theme", "system")
      if (variant === "dark") {
        root.classList.add("dark")
      } else {
        root.classList.remove("dark")
      }
    }
    media.addEventListener("change", handler)
    return () => media.removeEventListener("change", handler)
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme debe usarse dentro de ThemeProvider")
  return ctx
}
