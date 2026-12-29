"use client";

import { useRef, useState } from "react";
import { AlertCircle, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SearchBar } from "@/components/ui/SearchBar";
import type { PlatformDetection } from "@/lib/platforms/detect";
import type { MediaMetadata } from "@/lib/platforms/types";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<MediaMetadata | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  function handleCancel() {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  }

  async function handleSubmit(detection: PlatformDetection) {
    setError(null);
    setMetadata(null);

    if (detection.platform !== "pinterest" || !detection.normalizedUrl) {
      setError("Por ahora solo está habilitado Pinterest (pin.it o pinterest.com).");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    try {
      const res = await fetch("/api/pinterest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: detection.normalizedUrl }),
        signal: controller.signal,
      });

      const data = (await res.json()) as {
        ok?: boolean;
        data?: MediaMetadata;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.data) {
        setError(data.error ?? "No se pudo obtener la información del pin.");
        return;
      }

      setMetadata(data.data);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Consulta cancelada.");
        return;
      }
      setError("Error de red al consultar el backend local.");
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <Navbar themeSlot={<ThemeToggle />} />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-6 px-4 py-12">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs text-text-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span>Fase 1 · Pinterest</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            ElaMixed
          </h1>
          <p className="text-sm text-text-muted">
            Descarga multimedia local-first con detección automática.
          </p>
        </div>

        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
        />

        {error && (
          <div
            role="alert"
            className="flex w-full items-center gap-2 rounded-xl border border-danger/40 bg-surface px-4 py-3 text-xs text-danger"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {metadata && (
          <section className="w-full rounded-xl border border-border bg-surface p-4 text-left space-y-2">
            <p className="text-xs uppercase tracking-wider text-text-muted">
              {metadata.platform}
            </p>
            <h2 className="text-sm font-medium text-text">
              {metadata.title || "Pin de Pinterest"}
            </h2>
            <p className="text-xs text-text-muted">
              Listo para conectar la tarjeta de descarga en el siguiente paso.
            </p>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}