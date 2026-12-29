"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Activity, Layers } from "lucide-react";

interface NavbarProps {
  themeSlot: ReactNode;
}

type HealthState = "checking" | "ok" | "degraded";

export function Navbar({ themeSlot }: NavbarProps) {
  const [health, setHealth] = useState<HealthState>("checking");

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/health", { signal: controller.signal, cache: "no-store" })
      .then((res) => {
        if (!res.ok) {
          setHealth("degraded");
          return null;
        }
        return res.json() as Promise<{ ok?: boolean }>;
      })
      .then((data) => {
        if (!data) return;
        setHealth(data.ok ? "ok" : "degraded");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setHealth("degraded");
      });

    return () => controller.abort();
  }, []);

  const statusText =
    health === "ok" ? "Local listo" : health === "degraded" ? "Revisar binarios" : "Verificando";

  const dotClass =
    health === "ok"
      ? "bg-success"
      : health === "degraded"
        ? "bg-danger"
        : "bg-text-muted animate-pulse";

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-accent">
            <Layers className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-text">ElaMixed</span>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="hidden items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-text-muted sm:flex"
            title="Estado de yt-dlp, ffmpeg y storage/tmp"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
            <Activity className="h-3 w-3" />
            <span>{statusText}</span>
          </div>
          {themeSlot}
        </div>
      </div>
    </header>
  );
}