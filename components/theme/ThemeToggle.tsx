"use client"

import { useState } from "react"
import { useTheme } from "./ThemeProvider"
import { THEMES } from "@/config/themes"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)

  const current = THEMES.find((t) => t.id === theme)

  return (
    <div className="relative inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Seleccionar tema"
        className="inline-flex items-center justify-center rounded-md border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 p-1"
      >
        <span className="relative w-5 h-5 rounded-full overflow-hidden border border-border/50">
          <span
            className="block w-full h-full"
            style={{ backgroundColor: current?.preview }}
          />
        </span>
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-48 rounded-md border border-input bg-background p-1 shadow-lg z-50 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTheme(t.id)
                setOpen(false)
              }}
              className={`flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors ${
                t.id === theme
                  ? "bg-accent text-accent-foreground"
                  : "text-foreground hover:bg-secondary"
              }`}
            >
              <span
                className="relative w-3 h-3 rounded-full overflow-hidden border border-border/50 shrink-0"
              >
                <span
                  className="block w-full h-full"
                  style={{ backgroundColor: t.preview }}
                />
              </span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
