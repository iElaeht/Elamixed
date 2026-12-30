"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Palette, X } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

interface ThemeSwitcherProps {
  variant?: "desktop" | "compact" | "mobile";
  open?: boolean;
  forceClose?: boolean;
  isNavbarScrolled?: boolean;
  inlinePanel?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelectTheme?: () => void;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  variant = "desktop",
  open,
  forceClose = false,
  isNavbarScrolled = false,
  inlinePanel = false,
  onOpenChange,
  onSelectTheme,
}) => {
  const { theme, currentTheme, themes, setTheme } = useTheme();
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = typeof open === "boolean";
  const isOpen = isControlled ? open : internalOpen;

  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const onOpenChangeRef = useRef(onOpenChange);
  const onSelectThemeRef = useRef(onSelectTheme);

  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  useEffect(() => {
    onSelectThemeRef.current = onSelectTheme;
  }, [onSelectTheme]);

  // Coloca el diseño activo primero para verlo de inmediato al abrir
  const orderedThemes = useMemo(() => {
    const active = themes.find((item) => item.id === theme);
    if (!active) return themes;
    return [active, ...themes.filter((item) => item.id !== theme)];
  }, [themes, theme]);

  const setOpenState = (next: boolean) => {
    if (!isControlled) {
      setInternalOpen(next);
    }
    onOpenChangeRef.current?.(next);
  };

  // Cierra el selector si el padre lo solicita (por ejemplo, al abrir el menú móvil)
  useEffect(() => {
    if (!forceClose || !isOpen) return;

    const frame = requestAnimationFrame(() => {
      if (!isControlled) {
        setInternalOpen(false);
      }
      onOpenChangeRef.current?.(false);
    });

    return () => cancelAnimationFrame(frame);
  }, [forceClose, isOpen, isControlled]);

  // Cierre por clic fuera o tecla Escape (solo para dropdowns flotantes)
  useEffect(() => {
    if (!isOpen || variant === "mobile" || inlinePanel) return;

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;

      if (containerRef.current?.contains(target)) return;
      if (listRef.current?.contains(target)) return;

      setOpenState(false);
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenState(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  });

  // Reinicia el scroll al inicio para que el diseño activo sea lo primero visible
  useEffect(() => {
    if (!isOpen && variant !== "mobile") return;

    const frame = requestAnimationFrame(() => {
      if (listRef.current) {
        listRef.current.scrollTop = 0;
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [isOpen, theme, variant]);

  const handleToggle = () => {
    setOpenState(!isOpen);
  };

  const handleChoose = (nextId: typeof theme) => {
    setTheme(nextId);
    if (!isControlled) {
      setInternalOpen(false);
    }
    onSelectThemeRef.current?.();
    onOpenChangeRef.current?.(false);
  };

  const renderOptionsList = (maxHeightClass = "max-h-72", isMobile = false) => (
    <>
      {/* Encabezado estilo tarjeta con barra lateral y cierre */}
      <div className="flex items-center justify-between gap-3 px-2.5 pt-1 pb-3 mb-2 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="h-4 w-1 rounded-full shrink-0 transition-colors duration-200"
            style={{ backgroundColor: "var(--accent-secondary)" }}
            aria-hidden="true"
          />
          <span className="text-xs font-bold tracking-tight text-[var(--text-primary)] truncate">
            Diseños
          </span>
          <span className="rounded-md bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] shrink-0">
            {themes.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOpenState(false)}
          aria-label="Cerrar selector de diseños"
          className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div
        ref={listRef}
        className={`flex flex-col ${
          isMobile ? "gap-2" : "gap-1.5"
        } ${maxHeightClass} overflow-y-auto no-scrollbar overscroll-contain pr-0.5`}
      >
        {orderedThemes.map((item, idx) => {
          const isSelected = item.id === theme;
          return (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => handleChoose(item.id)}
              style={{
                ...(isMobile
                  ? { animationDelay: `${Math.min(idx * 18, 140)}ms` }
                  : {}),
                ...(isSelected
                  ? {
                      borderColor:
                        "color-mix(in srgb, var(--accent-secondary) 65%, transparent)",
                      backgroundColor:
                        "color-mix(in srgb, var(--accent-secondary) 13%, var(--bg-elevated))",
                    }
                  : {}),
              }}
              className={`${isMobile ? "elamixed-fade-up " : ""}group relative flex items-center justify-between w-full rounded-xl border text-left transition-all duration-200 active:scale-[0.99] cursor-pointer ${
                isMobile ? "gap-3.5 px-3.5 py-3" : "gap-3 px-3 py-2.5"
              } ${
                isSelected
                  ? "text-[var(--text-primary)] shadow-sm"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/90"
              }`}
            >
              {/* Indicador lateral cuando está activo */}
              {isSelected && (
                <span
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full transition-all duration-200"
                  style={{ backgroundColor: "var(--accent-secondary)" }}
                  aria-hidden="true"
                />
              )}

              <div
                className={`flex items-center min-w-0 ${
                  isMobile ? "gap-3.5 pl-1" : "gap-3 pl-0.5"
                }`}
              >
                <div
                  className={`flex items-center justify-center gap-1 rounded-lg border border-black/15 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isMobile ? "w-9 h-6" : "w-8 h-5"
                  }`}
                  style={{ backgroundColor: item.preview.bg }}
                  aria-hidden="true"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: item.preview.accent }}
                  />
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: item.preview.secondary }}
                  />
                </div>

                <div className="min-w-0">
                  <div
                    className={`font-semibold leading-snug truncate ${
                      isMobile ? "text-[13px]" : "text-xs"
                    }`}
                  >
                    {item.name}
                  </div>
                  <div
                    className={`text-[var(--text-muted)] leading-snug truncate ${
                      isMobile ? "text-[11px] mt-0.5" : "text-[10px]"
                    }`}
                  >
                    {item.description}
                  </div>
                </div>
              </div>

              <span
                className="h-2 w-2 rounded-full shrink-0 transition-transform duration-200 group-hover:scale-125"
                style={
                  isSelected
                    ? { backgroundColor: "var(--accent-secondary)" }
                    : {
                        backgroundColor:
                          "color-mix(in srgb, var(--text-muted) 35%, transparent)",
                      }
                }
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </>
  );

  // Acordeón global para móvil y tablet cuando se expande en flujo
  if (variant === "mobile") {
    return (
      <div
        className={`elamixed-accordion w-full ${isOpen ? "mt-3" : "mt-0"}`}
        data-open={isOpen}
        aria-hidden={!isOpen}
      >
        <div>
          <div
            role="listbox"
            aria-label="Diseños disponibles"
            className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/98 p-3.5 shadow-xl"
          >
            {renderOptionsList("max-h-64", true)}
          </div>
        </div>
      </div>
    );
  }

  const useInlineTopExpansion = inlinePanel && !isNavbarScrolled;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Abrir selector de diseños"
        title={`Diseños (actual: ${currentTheme.name})`}
        className={`group flex items-center justify-between gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 hover:bg-[var(--bg-elevated)] hover:border-[var(--accent)]/50 text-[var(--text-primary)] transition-all duration-200 active:scale-[0.98] cursor-pointer ${
          variant === "compact"
            ? "px-2.5 py-1.5 text-xs"
            : "px-3.5 py-1.5 text-xs"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Palette
            className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 transition-transform duration-300 group-hover:rotate-12"
            aria-hidden="true"
          />

          {variant !== "compact" && (
            <span className="font-semibold tracking-tight whitespace-nowrap">
              Diseños
            </span>
          )}
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {!useInlineTopExpansion && (
        <div
          data-open={isOpen}
          aria-hidden={!isOpen}
          className={`elamixed-accordion z-[120] ${
            isOpen ? "pointer-events-auto" : "pointer-events-none"
          } ${
            isNavbarScrolled
              ? "fixed top-24 left-1/2 -translate-x-1/2 w-[calc(100vw-2rem)] max-w-sm lg:absolute lg:top-full lg:left-auto lg:right-0 lg:translate-x-0 lg:mt-8 lg:w-80"
              : "absolute right-0 mt-2.5 w-72 sm:w-80 max-w-[calc(100vw-2rem)] lg:mt-8"
          }`}
        >
          <div>
            <div
              role="listbox"
              aria-label="Diseños disponibles"
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/98 backdrop-blur-2xl p-3 shadow-2xl"
            >
              {renderOptionsList("max-h-72", false)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};