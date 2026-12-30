"use client";

import React from "react";
import {
  Heart,
  Coffee,
  Box,
  Camera,
  CheckCircle2,
  Film,
  Clock,
  Settings,
} from "lucide-react";
import { useCookieConsent } from "@/components/providers/CookieConsentProvider";

type PlatformStatusKind = "available" | "video-only" | "soon";

interface PlatformItem {
  name: string;
  kind: PlatformStatusKind;
}

const PLATFORMS: PlatformItem[] = [
  { name: "TikTok (Disponible)", kind: "available" },
  { name: "Pinterest (Solo video)", kind: "video-only" },
  { name: "YouTube (Próximamente)", kind: "soon" },
  { name: "Instagram (Próximamente)", kind: "soon" },
];

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const { openPreferences } = useCookieConsent();
  const infinitePlatforms = [...PLATFORMS, ...PLATFORMS];

  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-12 pb-8 px-6 relative transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-[var(--border-subtle)] items-start">
          {/* COLUMNA 1: IDENTIDAD Y PLATAFORMAS */}
          <div className="elamixed-fade-up flex flex-col items-center sm:items-start space-y-4">
            <span className="text-xl font-black tracking-tighter text-[var(--text-primary)] uppercase italic leading-none">
              Ela<span className="text-[var(--accent)]">Mixed</span>
            </span>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-[240px] text-center sm:text-left">
              Descarga multimedia rápida, privada y sin marcas de agua.
            </p>

            <div className="w-full max-w-[240px] overflow-hidden mask-fade-edges relative h-5">
              <div className="flex gap-7 animate-scroll-x hover:[animation-play-state:paused] absolute whitespace-nowrap items-center">
                {infinitePlatforms.map((platform, index) => (
                  <span
                    key={`${platform.name}-${index}`}
                    className={`text-[11px] font-medium flex items-center gap-1.5 ${
                      platform.kind === "available"
                        ? "text-emerald-400"
                        : platform.kind === "video-only"
                          ? "text-[var(--accent-secondary)]"
                          : "text-[var(--text-muted)]"
                    }`}
                  >
                    {platform.kind === "available" ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : platform.kind === "video-only" ? (
                      <Film className="w-3.5 h-3.5 text-[var(--accent-secondary)] shrink-0" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    )}
                    {platform.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* COLUMNA 2: APOYO */}
          <div
            style={{ animationDelay: "50ms" }}
            className="elamixed-fade-up flex flex-col items-center sm:items-start space-y-3"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Apoyo
            </span>
            <a
              href="https://ko-fi.com/elaehtdev"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 p-2.5 -ml-2.5 rounded-xl hover:bg-[var(--bg-elevated)] active:scale-[0.99] transition-all duration-200"
            >
              <div className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent)] group-hover:scale-105 group-hover:border-[var(--accent)]/40 transition-all duration-200">
                <Coffee className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                  Invítanos un café
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Apoya en Ko-fi
                </div>
              </div>
            </a>
          </div>

          {/* COLUMNA 3: ALIADOS */}
          <div
            style={{ animationDelay: "100ms" }}
            className="elamixed-fade-up flex flex-col items-center sm:items-start space-y-3"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Aliados
            </span>
            <a
              href="https://www.instagram.com/arqkalar97_3d/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 p-2.5 -ml-2.5 rounded-xl hover:bg-[var(--bg-elevated)] active:scale-[0.99] transition-all duration-200"
            >
              <div className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent-secondary)] group-hover:scale-105 group-hover:border-[var(--accent-secondary)]/40 transition-all duration-200">
                <Box className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-secondary)] transition-colors">
                  ArqKalar97
                </div>
                <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                  <Camera className="w-3 h-3" />
                  <span>Modelado 3D</span>
                </div>
              </div>
            </a>
          </div>

          {/* COLUMNA 4: PROCESAMIENTO */}
          <div
            style={{ animationDelay: "150ms" }}
            className="elamixed-fade-up flex flex-col items-center sm:items-start lg:items-end space-y-2.5 text-center sm:text-left lg:text-right"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Privacidad
            </span>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-[230px]">
              El contenido se procesa vía stream directo. No almacenamos
              archivos en nuestros servidores.
            </p>
            <button
              type="button"
              onClick={openPreferences}
              className="group mt-2 text-[11px] font-medium underline underline-offset-2 hover:text-[var(--text-primary)] active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1 lg:justify-start"
            >
              <Settings className="w-3 h-3 shrink-0 transition-transform duration-300 group-hover:rotate-45" />
              Configurar cookies
            </button>
          </div>
        </div>

        {/* BARRA INFERIOR: AUTORÍA Y COPYRIGHT */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p className="flex items-center gap-1.5">
            <span>Hecho con</span>
            <Heart className="w-3.5 h-3.5 text-[var(--accent)] fill-[var(--accent)] transition-transform duration-200 hover:scale-110" />
            <span>por</span>
            <span className="font-semibold text-[var(--text-primary)]">
              Elaeht
            </span>
            <span>•</span>
            <span className="font-semibold text-[var(--accent)]">
              ElaMixed
            </span>
          </p>

          <p className="text-[11px] text-[var(--text-muted)]/80">
            © {currentYear} ElaMixed. Todos los derechos reservados.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes scroll-x {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll-x {
          animation: scroll-x 28s linear infinite;
        }
        .mask-fade-edges {
          mask-image: linear-gradient(to right, transparent, black 18%, black 82%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 18%, black 82%, transparent);
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-scroll-x {
            animation: none !important;
            position: static;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;