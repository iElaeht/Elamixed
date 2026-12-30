"use client";

import React, { useState, useEffect, useRef } from "react";
import { Zap, Info, Sparkles, Coffee, Menu, X } from "lucide-react";
import AnunciosModal from "./AnunciosModal";
import AboutModal from "./AboutModal";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";

const GITHUB_REPO_URL = "https://github.com/iElaeht/Elamixed";

interface NavProps {
  onOpenAbout?: () => void;
  onOpenAnuncios?: () => void;
}

function GitHubIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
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
}

const Navbar: React.FC<NavProps> = ({ onOpenAbout, onOpenAnuncios }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);

  const [isAnunciosOpen, setIsAnunciosOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const scrollPositionRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      if (isMobileMenuOpen || isThemeOpen) return;
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobileMenuOpen, isThemeOpen]);

  // Bloquea el scroll del fondo solo en móvil/tablet manteniendo la posición exacta
  useEffect(() => {
    const isAnyOpen = isMobileMenuOpen || isThemeOpen;
    if (!isAnyOpen) {
      return;
    }

    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (isDesktop) {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setIsMobileMenuOpen(false);
          setIsThemeOpen(false);
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }

    const scrollY = scrollPositionRef.current || window.scrollY;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyLeft = document.body.style.left;
    const prevBodyRight = document.body.style.right;
    const prevBodyWidth = document.body.style.width;
    const prevBodyOverflow = document.body.style.overflow;

    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsThemeOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.left = prevBodyLeft;
      document.body.style.right = prevBodyRight;
      document.body.style.width = prevBodyWidth;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.scrollTo(0, scrollY);
    };
  }, [isMobileMenuOpen, isThemeOpen]);

  const closeOverlays = () => {
    setIsMobileMenuOpen(false);
    setIsThemeOpen(false);
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const handleToggleMobileMenu = () => {
    if (!isMobileMenuOpen && !isThemeOpen) {
      scrollPositionRef.current = window.scrollY;
    }
    const next = !isMobileMenuOpen;
    setIsMobileMenuOpen(next);
    if (next) {
      setIsThemeOpen(false);
    }
  };

  const handleThemeOpenChange = (open: boolean) => {
    if (open && !isMobileMenuOpen && !isThemeOpen) {
      scrollPositionRef.current = window.scrollY;
    }
    setIsThemeOpen(open);
    if (open) {
      setIsMobileMenuOpen(false);
    }
  };

  const scrollToTop = () => {
    closeOverlays();
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const handleOpenAbout = () => {
    closeOverlays();
    if (onOpenAbout) {
      onOpenAbout();
    } else {
      setIsAboutOpen(true);
    }
  };

  const handleOpenAnuncios = () => {
    closeOverlays();
    if (onOpenAnuncios) {
      onOpenAnuncios();
    } else {
      setIsAnunciosOpen(true);
    }
  };

  const isTopOverlayOpen = !isScrolled && (isMobileMenuOpen || isThemeOpen);

  const menuItems = (
    <div className="flex flex-col gap-1.5">
      <a
        href="https://ko-fi.com/elaehtdev"
        target="_blank"
        rel="noopener noreferrer"
        onClick={closeMobileMenu}
        style={{ animationDelay: "0ms" }}
        className="elamixed-fade-up flex items-center justify-between px-3.5 py-3 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors"
      >
        <div className="flex items-center gap-3">
          <Coffee className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-semibold tracking-wide">
            Apoyar proyecto
          </span>
        </div>
        <Zap className="w-3.5 h-3.5 text-[var(--accent)]" />
      </a>

      <a
        href={GITHUB_REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={closeMobileMenu}
        style={{ animationDelay: "35ms" }}
        className="elamixed-fade-up group flex items-center justify-between px-3.5 py-3 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-all duration-300 ease-out active:scale-[0.98]"
      >
        <div className="flex items-center gap-3">
          <GitHubIcon className="w-4 h-4 text-[var(--accent)] transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6" />
          <span className="text-xs font-semibold tracking-wide">GitHub</span>
        </div>
        <span className="text-[11px] text-[var(--text-muted)] transition-transform duration-300 ease-out group-hover:translate-x-0.5">
          →
        </span>
      </a>

      <button
        type="button"
        onClick={handleOpenAnuncios}
        style={{ animationDelay: "70ms" }}
        className="elamixed-fade-up flex items-center justify-between px-3.5 py-3 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors w-full cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <Sparkles className="w-4 h-4 text-[var(--accent-secondary)]" />
          <span className="text-xs font-semibold tracking-wide">
            Novedades
          </span>
        </div>
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)] animate-pulse" />
      </button>

      <button
        type="button"
        onClick={handleOpenAbout}
        style={{ animationDelay: "105ms" }}
        className="elamixed-fade-up flex items-center justify-between px-3.5 py-3 rounded-xl hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors w-full cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <Info className="w-4 h-4 text-[var(--accent)]" />
          <span className="text-xs font-semibold tracking-wide">
            Sobre nosotros
          </span>
        </div>
      </button>
    </div>
  );

  return (
    <>
      <div
        onClick={closeOverlays}
        aria-hidden={!isMobileMenuOpen && !isThemeOpen}
        className={`fixed inset-0 bg-black/45 backdrop-blur-xs z-[90] lg:hidden transition-opacity duration-200 ${
          isMobileMenuOpen || isThemeOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Menú móvil centrado cuando el navbar está desplazado (isScrolled) */}
      {isMobileMenuOpen && isScrolled && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          className="elamixed-panel-in fixed top-20 left-1/2 -translate-x-1/2 z-[130] lg:hidden w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/98 backdrop-blur-2xl p-3.5 shadow-2xl"
        >
          <div className="flex items-center justify-between px-3 pb-2.5 mb-2 border-b border-[var(--border-subtle)]">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Menú
            </span>
            <button
              type="button"
              onClick={closeMobileMenu}
              aria-label="Cerrar menú"
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] active:scale-95 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {menuItems}
        </div>
      )}

      <header
        className={`sticky top-0 z-[100] w-full transition-all duration-500 ease-out ${
          isScrolled ? "pt-3 sm:pt-4 px-3 sm:px-6" : "pt-0 px-0"
        }`}
      >
        <nav
          className={`mx-auto transition-all duration-300 ease-out relative z-[101] ${
            isScrolled
              ? "max-w-5xl rounded-2xl sm:rounded-full bg-[var(--bg-surface)]/95 backdrop-blur-xl border border-[var(--border-subtle)] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.35)] px-4 sm:px-6 py-2.5"
              : isTopOverlayOpen
                ? "max-w-7xl rounded-b-3xl bg-[var(--bg-surface)]/98 backdrop-blur-2xl border-b border-[var(--border-subtle)] shadow-2xl px-5 sm:px-8 py-5"
                : "max-w-7xl rounded-none bg-transparent border-b border-transparent px-5 sm:px-8 py-5"
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            {/* LOGO MINIMALISTA */}
            <div
              onClick={scrollToTop}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") scrollToTop();
              }}
              className="flex items-center gap-2.5 group cursor-pointer select-none active:scale-95 transition-transform shrink-0"
            >
              <div
                className="p-1.5 sm:p-2 rounded-xl transition-transform duration-500 group-hover:rotate-12"
                style={{
                  background:
                    "linear-gradient(135deg, var(--accent), var(--accent-secondary))",
                }}
              >
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white fill-current" />
              </div>
              <span className="text-lg sm:text-xl font-black text-[var(--text-primary)] uppercase italic tracking-tighter leading-none">
                Ela<span className="text-[var(--accent)]">Mixed</span>
              </span>
            </div>

            {/* MENÚ DESKTOP (>= 1024px) */}
            <div className="hidden lg:flex items-center gap-1.5">
              <a
                href="https://ko-fi.com/elaehtdev"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Apoyar en Ko-fi"
                className="group flex items-center px-3 py-2 rounded-full text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/80 transition-all duration-300"
              >
                <Coffee className="w-4 h-4 text-amber-500 shrink-0 transition-transform duration-300 group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 -translate-x-1.5 whitespace-nowrap group-hover:max-w-[90px] group-focus-visible:max-w-[90px] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:translate-x-2 group-focus-visible:translate-x-2 transition-all duration-300 ease-out">
                  Apoyar
                </span>
              </a>

              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Repositorio de ElaMixed en GitHub"
                className="group flex items-center px-3 py-2 rounded-full text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/80 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95"
              >
                <GitHubIcon className="w-4 h-4 text-[var(--accent)] shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-6" />
                <span className="max-w-0 overflow-hidden opacity-0 pl-0 whitespace-nowrap group-hover:max-w-[90px] group-focus-visible:max-w-[90px] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:pl-2 group-focus-visible:pl-2 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
                  GitHub
                </span>
              </a>

              <button
                type="button"
                onClick={handleOpenAnuncios}
                aria-label="Novedades"
                className="group flex items-center px-3 py-2 rounded-full text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/80 transition-all duration-300 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[var(--accent-secondary)] shrink-0 transition-transform duration-300 group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 -translate-x-1.5 whitespace-nowrap group-hover:max-w-[110px] group-focus-visible:max-w-[110px] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:translate-x-2 group-focus-visible:translate-x-2 transition-all duration-300 ease-out">
                  Novedades
                </span>
              </button>

              <button
                type="button"
                onClick={handleOpenAbout}
                aria-label="Sobre nosotros"
                className="group flex items-center px-3 py-2 rounded-full text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/80 transition-all duration-300 cursor-pointer"
              >
                <Info className="w-4 h-4 text-[var(--accent)] shrink-0 transition-transform duration-300 group-hover:scale-110" />
                <span className="max-w-0 overflow-hidden opacity-0 -translate-x-1.5 whitespace-nowrap group-hover:max-w-[130px] group-focus-visible:max-w-[130px] group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:translate-x-2 group-focus-visible:translate-x-2 transition-all duration-300 ease-out">
                  Sobre nosotros
                </span>
              </button>

              <div className="w-px h-4 bg-[var(--border-subtle)] mx-2" />

              <ThemeSwitcher
                variant="desktop"
                open={isThemeOpen}
                isNavbarScrolled={isScrolled}
                onOpenChange={handleThemeOpenChange}
              />
            </div>

            {/* CONTROLES MOBILE Y TABLET (< 1024px) */}
            <div className="flex lg:hidden items-center gap-2 shrink-0">
              <div className="hidden sm:block">
                <ThemeSwitcher
                  variant="desktop"
                  open={isThemeOpen}
                  forceClose={isMobileMenuOpen}
                  isNavbarScrolled={isScrolled}
                  inlinePanel
                  onOpenChange={handleThemeOpenChange}
                />
              </div>
              <div className="sm:hidden">
                <ThemeSwitcher
                  variant="compact"
                  open={isThemeOpen}
                  forceClose={isMobileMenuOpen}
                  isNavbarScrolled={isScrolled}
                  inlinePanel
                  onOpenChange={handleThemeOpenChange}
                />
              </div>

              <button
                type="button"
                onClick={handleToggleMobileMenu}
                aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={isMobileMenuOpen}
                className="p-2 bg-transparent border-none text-[var(--text-primary)] hover:text-[var(--accent)] active:scale-90 transition-all cursor-pointer"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>

          {/* Panel desplegable ancho cuando estamos arriba (!isScrolled) */}
          <div
            className={`lg:hidden transition-all duration-300 ease-out ${
              isTopOverlayOpen
                ? "opacity-100 pt-4 pb-2 mt-3 border-t border-[var(--border-subtle)]"
                : "max-h-0 overflow-hidden opacity-0 pointer-events-none"
            }`}
          >
            {isMobileMenuOpen ? (
              <div className="elamixed-panel-in">{menuItems}</div>
            ) : (
              <ThemeSwitcher
                variant="mobile"
                open={isThemeOpen}
                isNavbarScrolled={isScrolled}
                onOpenChange={handleThemeOpenChange}
                onSelectTheme={closeOverlays}
              />
            )}
          </div>
        </nav>
      </header>

      {!onOpenAnuncios && (
        <AnunciosModal
          isOpen={isAnunciosOpen}
          onClose={() => setIsAnunciosOpen(false)}
        />
      )}

      {!onOpenAbout && (
        <AboutModal
          isOpen={isAboutOpen}
          onClose={() => setIsAboutOpen(false)}
        />
      )}
    </>
  );
};

export default Navbar;
export { Navbar };