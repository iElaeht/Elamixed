"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, ClipboardPaste, X, Link2 } from "lucide-react";
import {
  SEARCH_PROGRESS_DURATION_MS,
  SEARCH_STATUS_BY_PLATFORM,
} from "@/config/search-status";

export interface SearchBarProps {
  value: string;
  placeholder?: string;
  submitLabel?: string;
  loading?: boolean;
  statusMessages?: readonly string[];
  progressDurationMs?: number;
  onChange: (value: string) => void;
  onClear: () => void;
  onPaste: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

type DetectedPlatform = "pinterest" | "tiktok" | "default";

const MAX_INPUT_LENGTH = 2048;

const PINTEREST_VIDEO_STATUS_MESSAGES = [
  "Validando enlace de Pinterest...",
  "Buscando stream MP4 público...",
  "Preparando vista previa de video...",
] as const;

const DYNAMIC_PLACEHOLDERS: Record<DetectedPlatform, string> = {
  pinterest: "Pega un enlace de video de Pinterest (solo video MP4)...",
  tiktok: "Pega un enlace de video o galería de TikTok...",
  default: "Pega un enlace de TikTok o video de Pinterest...",
};

function TikTokIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function PinterestIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.243 2.637 7.868 6.36 9.332-.088-.792-.167-2.008.035-2.873.182-.781 1.174-4.974 1.174-4.974s-.3-.6-.3-1.486c0-1.392.807-2.431 1.812-2.431.854 0 1.267.641 1.267 1.41 0 .859-.547 2.144-.83 3.334-.236.998.5 1.812 1.485 1.812 1.783 0 3.153-1.88 3.153-4.593 0-2.402-1.726-4.082-4.19-4.082-2.854 0-4.529 2.141-4.529 4.353 0 .862.332 1.786.746 2.289.082.1.094.187.07.289-.077.319-.248 1.007-.282 1.148-.045.186-.147.226-.339.136-1.266-.589-2.057-2.439-2.057-3.926 0-3.197 2.323-6.133 6.697-6.133 3.516 0 6.249 2.506 6.249 5.854 0 3.493-2.203 6.304-5.26 6.304-1.027 0-1.993-.534-2.324-1.165l-.632 2.41c-.229.882-.848 1.987-1.262 2.661.951.294 1.96.453 3.006.453 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z" />
    </svg>
  );
}

function detectPlatformFromUrl(rawValue: string): DetectedPlatform {
  const trimmed = rawValue.trim().toLowerCase();
  if (!trimmed) return "default";

  try {
    const normalized = trimmed.startsWith("http")
      ? trimmed
      : `https://${trimmed}`;
    const host = new URL(normalized).hostname;

    if (
      host === "pin.it" ||
      host === "pinterest.com" ||
      host.endsWith(".pinterest.com")
    ) {
      return "pinterest";
    }

    if (host === "tiktok.com" || host.endsWith(".tiktok.com")) {
      return "tiktok";
    }
  } catch {
    if (trimmed.includes("pin.it") || trimmed.includes("pinterest.com")) {
      return "pinterest";
    }
    if (trimmed.includes("tiktok.com")) {
      return "tiktok";
    }
  }

  return "default";
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  placeholder,
  submitLabel = "Buscar contenido",
  loading = false,
  statusMessages,
  progressDurationMs = SEARCH_PROGRESS_DURATION_MS,
  onChange,
  onClear,
  onPaste,
  onSubmit,
}) => {
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const [prevLoading, setPrevLoading] = useState<boolean | undefined>(undefined);

  const detectedPlatform = useMemo(
    () => detectPlatformFromUrl(value),
    [value]
  );

  const effectivePlaceholder = useMemo(() => {
    if (detectedPlatform !== "default") {
      return DYNAMIC_PLACEHOLDERS[detectedPlatform];
    }
    return placeholder || DYNAMIC_PLACEHOLDERS.default;
  }, [detectedPlatform, placeholder]);

  const safeMessages = useMemo(() => {
    if (statusMessages && statusMessages.length > 0) {
      return statusMessages;
    }

    if (detectedPlatform === "pinterest") {
      return PINTEREST_VIDEO_STATUS_MESSAGES;
    }

    if (detectedPlatform === "tiktok") {
      return (
        SEARCH_STATUS_BY_PLATFORM.tiktok ?? SEARCH_STATUS_BY_PLATFORM.default
      );
    }

    return SEARCH_STATUS_BY_PLATFORM.default;
  }, [statusMessages, detectedPlatform]);

  // Reset progress when loading stops (render phase, not inside an effect)
  if (!loading && prevLoading) {
    setProgress(0);
    setMessageIndex(0);
    setPrevLoading(false);
  }
  if (loading && prevLoading !== true) {
    setPrevLoading(true);
  }

  useEffect(() => {
    if (!loading) return;

    const duration = Math.max(1000, progressDurationMs);
    const startTime = performance.now();
    let frameId: number;

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - startTime);
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);

      const nextIndex = Math.min(
        safeMessages.length - 1,
        Math.floor((elapsed / duration) * safeMessages.length)
      );
      setMessageIndex(nextIndex);

      if (elapsed < duration) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [loading, progressDurationMs, safeMessages]);

  const remainingSeconds = Math.max(
    0,
    Math.ceil(((100 - progress) / 100) * (progressDurationMs / 1000))
  );

  const currentStatusText =
    safeMessages[messageIndex] ?? safeMessages[0] ?? "Procesando...";

  const handleFormSubmit = (e: React.FormEvent) => {
    if (loading || !value.trim()) {
      e.preventDefault();
      return;
    }
    onSubmit(e);
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
      <form
        onSubmit={handleFormSubmit}
        className="w-full flex flex-col items-center gap-5"
      >
        <div className="w-full flex flex-col gap-2">
          <div className="w-full flex items-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] focus-within:border-[var(--accent)] rounded-2xl p-1.5 shadow-lg transition-colors">
            <div className="pl-3.5 sm:pl-4 flex items-center justify-center text-[var(--text-muted)] shrink-0 pointer-events-none">
              <Search className="w-4 h-4" />
            </div>

            <input
              type="text"
              value={value}
              maxLength={MAX_INPUT_LENGTH}
              placeholder={effectivePlaceholder}
              disabled={loading}
              onChange={(e) => onChange(e.target.value)}
              aria-label="Enlace multimedia"
              className="flex-1 min-w-0 bg-transparent border-none focus:ring-0 text-[var(--text-primary)] py-3.5 px-3 sm:px-3.5 outline-none text-sm sm:text-base placeholder:text-[var(--text-muted)] font-medium disabled:opacity-70"
            />

            <div className="flex items-center gap-1.5 pr-1 shrink-0">
              {value && !loading && (
                <button
                  type="button"
                  aria-label="Limpiar enlace"
                  onClick={onClear}
                  className="p-2.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (!loading) onPaste();
                }}
                disabled={loading}
                title="Pegar enlace"
                aria-label="Pegar enlace desde el portapapeles"
                className="flex items-center justify-center p-2.5 rounded-xl bg-[var(--bg-elevated)] hover:border-[var(--accent-secondary)]/50 text-[var(--accent-secondary)] border border-[var(--border-subtle)] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <ClipboardPaste className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>

          <p className="px-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
            {detectedPlatform === "pinterest" ? (
              <>
                <PinterestIcon className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span>
                  Tipo detectado:{" "}
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Pinterest
                  </strong>{" "}
                  · Solo video
                </span>
              </>
            ) : detectedPlatform === "tiktok" ? (
              <>
                <TikTokIcon className="w-3.5 h-3.5 text-[var(--accent-secondary)] shrink-0" />
                <span>
                  Tipo detectado:{" "}
                  <strong className="font-semibold text-[var(--text-primary)]">
                    TikTok
                  </strong>{" "}
                  · Video o galería
                </span>
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                <span>
                  Tipo detectado:{" "}
                  <strong className="font-semibold text-[var(--text-primary)]">
                    Auto
                  </strong>{" "}
                  · TikTok o Pinterest (video)
                </span>
              </>
            )}
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || !value.trim()}
          style={
            loading
              ? undefined
              : {
                  background:
                    "linear-gradient(135deg, var(--accent), var(--accent-secondary))",
                }
          }
          className={`relative overflow-hidden py-3.5 px-6 rounded-2xl font-bold text-xs transition-all duration-300 shadow-md flex items-center justify-center ${
            loading
              ? "w-full sm:w-96 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-wait"
              : "w-full sm:w-64 text-white uppercase tracking-[0.18em] hover:opacity-95 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          }`}
        >
          {loading && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 transition-[width] duration-75 ease-linear opacity-35"
              style={{
                width: `${progress}%`,
                background:
                  "linear-gradient(90deg, var(--accent), var(--accent-secondary))",
              }}
            />
          )}

          {loading ? (
            <span className="relative z-10 flex items-center justify-between w-full gap-3 px-1">
              <span className="truncate font-semibold tracking-wide">
                {currentStatusText}
              </span>
              <span className="font-mono text-[11px] font-bold text-[var(--accent-secondary)] shrink-0">
                {remainingSeconds}s
              </span>
            </span>
          ) : (
            <span className="relative z-10 flex items-center justify-center gap-2.5">
              <Search className="w-4 h-4 shrink-0" />
              <span>{submitLabel}</span>
            </span>
          )}
        </button>
      </form>
    </div>
  );
};