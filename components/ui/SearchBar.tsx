"use client";

import { ClipboardPaste, Loader2, Search, X } from "lucide-react";
import { detectPlatformFromInput, type PlatformDetection } from "@/lib/platforms/detect";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (detection: PlatformDetection) => void;
  onCancel?: () => void;
  loading?: boolean;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  onCancel,
  loading = false,
}: SearchBarProps) {
  const detection = detectPlatformFromInput(value);

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange(text.trim());
      }
    } catch {
      // Si el navegador bloquea el portapapeles, no rompemos nada
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) {
      onCancel?.();
      return;
    }
    onSubmit(detection);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-2.5">
      <div className="flex items-center gap-2 rounded-xl border border-border bg-surface p-1.5 shadow-sm focus-within:border-accent">
        <Search className="ml-2.5 h-4 w-4 shrink-0 text-text-muted" />

        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Pega un enlace de Pinterest (pin.it o pinterest.com)..."
          aria-label="Enlace multimedia"
          className="h-10 w-full bg-transparent px-1 text-sm text-text placeholder:text-text-muted focus:outline-none"
        />

        {value && !loading && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Limpiar enlace"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface-elevated hover:text-text"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {!value && !loading && (
          <button
            type="button"
            onClick={handlePaste}
            aria-label="Pegar enlace"
            className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-2.5 text-xs text-text-muted transition hover:text-text"
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Pegar</span>
          </button>
        )}

        <button
          type="submit"
          disabled={!loading && detection.platform === "unknown"}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Cancelar</span>
            </>
          ) : (
            <span>Buscar</span>
          )}
        </button>
      </div>

      <div className="flex items-center justify-between px-1 text-xs text-text-muted">
        <span>
          Detección:{" "}
          <strong className="font-medium text-text">{detection.label}</strong>
        </span>
        <span>Fase 1: Pinterest</span>
      </div>
    </form>
  );
}