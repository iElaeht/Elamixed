"use client";

import React from "react";
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastData {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  duration: number;
}

interface ToastProps {
  toast: ToastData;
  onDismiss: (id: string) => void;
}

interface VariantStyle {
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  titleColor: string;
  borderClass: string;
  role: "alert" | "status";
}

const VARIANT_STYLES: Record<ToastVariant, VariantStyle> = {
  success: {
    icon: CheckCircle2,
    iconColor: "text-emerald-400",
    titleColor: "text-emerald-400",
    borderClass: "border-emerald-400/25",
    role: "status",
  },
  error: {
    icon: AlertCircle,
    iconColor: "text-rose-400",
    titleColor: "text-rose-400",
    borderClass: "border-rose-400/30",
    role: "alert",
  },
  warning: {
    icon: AlertTriangle,
    iconColor: "text-amber-400",
    titleColor: "text-amber-400",
    borderClass: "border-amber-400/25",
    role: "alert",
  },
  info: {
    icon: Info,
    iconColor: "text-[var(--accent-secondary)]",
    titleColor: "text-[var(--text-primary)]",
    borderClass: "border-[var(--border-subtle)]",
    role: "status",
  },
};

function resolveSmartVariant(toast: ToastData): ToastVariant {
  if (toast.variant !== "info") return toast.variant;
  const text = `${toast.title} ${toast.description ?? ""}`.toLowerCase();
  if (/(error|fall[óo]|no se pudo|expir[óo]|inv[áa]lido|bloquead)/.test(text)) {
    return "error";
  }
  if (/(advertencia|aviso|límite|lento|incompleta)/.test(text)) {
    return "warning";
  }
  if (/(completad|descarg[óo]|copiad|listo|guardad)/.test(text)) {
    return "success";
  }
  return "info";
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const effectiveVariant = resolveSmartVariant(toast);
  const { icon: Icon, iconColor, titleColor, borderClass, role } =
    VARIANT_STYLES[effectiveVariant];

  return (
    <div
      role={role}
      className={`pointer-events-auto relative overflow-hidden rounded-2xl border bg-[var(--bg-surface)]/95 backdrop-blur-xl shadow-[0_12px_28px_rgba(0,0,0,0.42)] p-4 transition-all duration-300 ${borderClass}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} />

        <div className="flex-1 min-w-0 pr-1">
          <p className={`text-xs font-semibold leading-snug ${titleColor}`}>
            {toast.title}
          </p>
          {toast.description && (
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-relaxed">
              {toast.description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Cerrar notificación"
          className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-3 h-0.5 w-full bg-[var(--bg-elevated)] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: "100%",
            background:
              "linear-gradient(90deg, var(--accent), var(--accent-secondary))",
            animation: `toastShrink ${toast.duration}ms linear forwards`,
          }}
        />
      </div>
    </div>
  );
};