"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  X,
  ShieldCheck,
  Zap,
  Heart,
  Sparkles,
  Clock,
  CheckCircle2,
  MessageSquare,
  Coffee,
  Copy,
  Check,
  Film,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CONTACT_INFO = {
  githubUrl: "https://github.com/iElaeht",
  discordId: "elaeht",
  kofiUrl: "https://ko-fi.com/elaehtdev",
};

const GitHubMark: React.FC<{ className?: string }> = ({
  className = "w-4 h-4",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

const TikTokMark: React.FC<{ className?: string }> = ({
  className = "w-3.5 h-3.5",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
  </svg>
);

const PinterestMark: React.FC<{ className?: string }> = ({
  className = "w-3.5 h-3.5",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.243 2.638 7.868 6.363 9.327-.088-.792-.167-2.008.035-2.873.182-.781 1.174-4.977 1.174-4.977s-.3-.6-.3-1.486c0-1.392.807-2.431 1.811-2.431.854 0 1.267.641 1.267 1.41 0 .859-.547 2.144-.83 3.334-.236.998.5 1.812 1.483 1.812 1.78 0 3.148-1.877 3.148-4.585 0-2.397-1.722-4.073-4.181-4.073-2.847 0-4.518 2.135-4.518 4.342 0 .86.331 1.782.745 2.284.082.099.094.186.069.287-.076.316-.246.998-.279 1.137-.044.183-.145.222-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z" />
  </svg>
);

const YouTubeMark: React.FC<{ className?: string }> = ({
  className = "w-3.5 h-3.5",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const InstagramMark: React.FC<{ className?: string }> = ({
  className = "w-3.5 h-3.5",
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
    className={className}
  >
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

type PlatformBadgeKind = "available" | "video-only" | "dev";

const PLATFORM_STATUS: Array<{
  name: string;
  status: string;
  kind: PlatformBadgeKind;
  icon: React.ReactNode;
}> = [
  {
    name: "TikTok",
    status: "Disponible",
    kind: "available",
    icon: <TikTokMark className="w-3.5 h-3.5" />,
  },
  {
    name: "Pinterest",
    status: "Solo video",
    kind: "video-only",
    icon: <PinterestMark className="w-3.5 h-3.5" />,
  },
  {
    name: "YouTube",
    status: "En Desarrollo",
    kind: "dev",
    icon: <YouTubeMark className="w-3.5 h-3.5" />,
  },
  {
    name: "Instagram",
    status: "En Desarrollo",
    kind: "dev",
    icon: <InstagramMark className="w-3.5 h-3.5" />,
  },
];

export default function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const { showToast } = useToast();
  const [copiedDiscord, setCopiedDiscord] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const handleClose = useCallback(() => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setCopiedDiscord(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleClose]);

  const handleCopyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.discordId);
      setCopiedDiscord(true);
      showToast({
        title: "ID de Discord copiado",
        description: `Usuario "${CONTACT_INFO.discordId}" copiado al portapapeles.`,
        variant: "success",
      });
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedDiscord(false);
      }, 2500);
    } catch {
      showToast({
        title: `Discord: ${CONTACT_INFO.discordId}`,
        description: "Puedes copiar el ID directamente desde la tarjeta.",
        variant: "info",
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-md transition-opacity"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        className="elamixed-panel-in relative w-full max-w-lg md:max-w-xl bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[88vh] sm:max-h-[85vh] overflow-hidden transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-44 h-44 blur-3xl rounded-full opacity-20"
          style={{ backgroundColor: "var(--accent)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-44 h-44 blur-3xl rounded-full opacity-20"
          style={{ backgroundColor: "var(--accent-secondary)" }}
        />

        {/* Header */}
        <div className="relative z-10 px-4 py-3.5 sm:px-6 sm:py-5 flex justify-between items-center border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div
              className="p-2 sm:p-2.5 rounded-xl text-white shadow-sm shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, var(--accent), var(--accent-secondary))",
              }}
            >
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <h2
              id="about-modal-title"
              className="text-base sm:text-xl font-black text-[var(--text-primary)] tracking-tight uppercase italic truncate"
            >
              Ela<span className="text-[var(--accent)]">Mixed</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar información"
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] transition-all cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido scrollable */}
        <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar p-4 sm:p-6 md:p-7 space-y-4 sm:space-y-5">
          {/* Bienvenida */}
          <div className="rounded-2xl p-4 sm:p-5 bg-[var(--bg-elevated)]/55 border border-[var(--border-subtle)]">
            <p className="text-sm sm:text-base font-bold text-[var(--text-primary)] mb-2">
              ¡Hola tú, que nos encontraste! 👋
            </p>
            <div className="space-y-2.5 text-xs text-[var(--text-muted)] leading-relaxed">
              <p>
                Creamos{" "}
                <span className="text-[var(--text-primary)] font-semibold">
                  ElaMixed
                </span>{" "}
                como un centro multimedia ágil y limpio.{" "}
                <span className="text-[var(--accent)] font-semibold">
                  TikTok
                </span>{" "}
                está operativo para videos sin marca de agua y carruseles, y{" "}
                <span className="text-[var(--accent-secondary)] font-semibold">
                  Pinterest
                </span>{" "}
                ya funciona enfocado exclusivamente en videos MP4 públicos.
              </p>
              <p>
                Las integraciones de{" "}
                <span className="text-[var(--accent-secondary)] font-semibold">
                  YouTube
                </span>{" "}
                e{" "}
                <span className="text-[var(--accent)] font-semibold">
                  Instagram
                </span>{" "}
                continúan en desarrollo para sumarse con la misma experiencia
                directa.
              </p>
            </div>
          </div>

          {/* Estado de Plataformas */}
          <div className="bg-[var(--bg-elevated)]/40 border border-[var(--border-subtle)] rounded-2xl p-4 sm:p-5 space-y-2.5">
            <h4 className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.2em]">
              Estado de Plataformas
            </h4>

            {PLATFORM_STATUS.map((platform) => {
              const isEnabled = platform.kind !== "dev";
              return (
                <div
                  key={platform.name}
                  className="flex items-center justify-between gap-2 text-xs py-1"
                >
                  <span className="text-[var(--text-primary)] font-medium flex items-center gap-2.5 min-w-0">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shrink-0"
                      style={{
                        color: isEnabled
                          ? "var(--accent-secondary)"
                          : "var(--text-muted)",
                      }}
                      aria-hidden="true"
                    >
                      {platform.icon}
                    </span>
                    <span className="truncate">{platform.name}</span>
                  </span>

                  {platform.kind === "available" ? (
                    <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {platform.status}
                    </span>
                  ) : platform.kind === "video-only" ? (
                    <span className="text-[var(--accent-secondary)] font-semibold flex items-center gap-1 text-[11px] shrink-0">
                      <Film className="w-3.5 h-3.5" /> {platform.status}
                    </span>
                  ) : (
                    <span className="text-amber-400/90 font-medium flex items-center gap-1 text-[11px] shrink-0">
                      <Clock className="w-3.5 h-3.5" /> {platform.status}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Tarjetas de Privacidad y Seguridad */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 bg-[var(--bg-elevated)]/40 border border-[var(--border-subtle)] rounded-2xl">
              <div className="flex items-center gap-2 mb-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
                <span className="text-[10px] font-bold text-[var(--accent-secondary)] uppercase tracking-[0.18em]">
                  Privacidad
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                Procesamiento directo. No solicitamos datos personales sensibles.
              </p>
            </div>

            <div className="p-4 bg-[var(--bg-elevated)]/40 border border-[var(--border-subtle)] rounded-2xl">
              <div className="flex items-center gap-2 mb-1.5">
                <Zap className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-[0.18em]">
                  Seguridad
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                Sin registros obligatorios ni almacenamiento permanente de archivos.
              </p>
            </div>
          </div>

          {/* Contacto y Apoyo (Mobile: 1 col | Tablet/Web: 3 cols) */}
          <div className="bg-[var(--bg-elevated)]/40 border border-[var(--border-subtle)] rounded-2xl p-4 sm:p-5 space-y-3">
            <h4 className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.2em]">
              Contacto y Apoyo
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <a
                href={CONTACT_INFO.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-1.5 px-3.5 py-2.5 sm:p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-secondary)] text-[var(--text-primary)] transition-all"
              >
                <div className="flex items-center sm:flex-col gap-2 sm:gap-1.5 min-w-0">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 text-[var(--accent-secondary)] shrink-0">
                    <GitHubMark className="w-4 h-4" />
                  </span>
                  <span className="text-xs sm:text-[11px] font-semibold">
                    GitHub
                  </span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] truncate">
                  @iElaeht
                </span>
              </a>

              <button
                type="button"
                onClick={handleCopyDiscord}
                className="group flex sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-1.5 px-3.5 py-2.5 sm:p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)] text-[var(--text-primary)] transition-all cursor-pointer"
              >
                <div className="flex items-center sm:flex-col gap-2 sm:gap-1.5 min-w-0">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 text-[var(--accent)] shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </span>
                  <span className="text-xs sm:text-[11px] font-semibold">
                    Discord
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--text-muted)]">
                  <span>{CONTACT_INFO.discordId}</span>
                  {copiedDiscord ? (
                    <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                  ) : (
                    <Copy className="w-3 h-3 shrink-0" />
                  )}
                </span>
              </button>

              <a
                href={CONTACT_INFO.kofiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-1.5 px-3.5 py-2.5 sm:p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-amber-400 text-[var(--text-primary)] transition-all"
              >
                <div className="flex items-center sm:flex-col gap-2 sm:gap-1.5 min-w-0">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 text-amber-400 shrink-0">
                    <Coffee className="w-4 h-4" />
                  </span>
                  <span className="text-xs sm:text-[11px] font-semibold">
                    Ko-fi
                  </span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] truncate">
                  Apoyar
                </span>
              </a>
            </div>
          </div>

          {/* Firma */}
          <div className="pt-1 flex flex-wrap items-center justify-center gap-1.5 text-xs text-[var(--text-muted)] text-center">
            <span>Hecho con</span>
            <Heart className="w-3.5 h-3.5 text-[var(--accent)] fill-[var(--accent)] shrink-0" />
            <span>por</span>
            <span className="font-bold text-[var(--text-primary)]">Elaeht</span>
            <span>•</span>
            <span className="font-bold text-[var(--accent)]">ElaMixed</span>
          </div>
        </div>
      </div>
    </div>
  );
}