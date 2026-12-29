"use client"

import { ThemeToggle } from "@/components/theme/ThemeToggle"
import { useTheme } from "@/components/theme/ThemeProvider"

export default function HomePage() {
  const { theme } = useTheme()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background text-foreground transition-colors">
      <div className="flex flex-col items-center gap-4 text-center">
        <h1 className="text-2xl font-bold tracking-tight">ElaMixed</h1>
        <p className="text-muted-foreground text-sm">
          Descarga y gestión multimedia local-first con yt-dlp y ffmpeg
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground">Tema:</span>
          <ThemeToggle />
          <span className="text-xs font-mono text-muted-foreground capitalize">{theme}</span>
        </div>
      </div>
    </main>
  )
}
