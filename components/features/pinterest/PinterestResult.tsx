"use client";

import { useEffect, useMemo } from "react";
import { Film } from "lucide-react";
import PinterestVideoResult from "./PinterestVideoResult";

export interface PinterestContentData {
  platform?: "pinterest";
  type: "video" | "image";
  title: string;
  author: string;
  cover?: string | null;
  downloadUrl?: string | null;
  hdUrl?: string | null;
  audioUrl?: string | null;
  musicUrl?: string | null;
  images?: string[];
  duration?: number | string;
  videoSize?: number | string | null;
  [key: string]: unknown;
}

interface PinterestResultProps {
  data: PinterestContentData | null | undefined;
}

const DEFAULT_PAGE_TITLE = "ElaMixed | Oficial Web";

export default function PinterestResult({ data }: PinterestResultProps) {
  const isImageOnly = Boolean(
    data &&
      (data.type === "image" ||
        (!data.downloadUrl && !data.hdUrl))
  );

  const targetTitle = isImageOnly
    ? "Pinterest Solo Video | ElaMixed"
    : "Pinterest Video | ElaMixed";

  const contentKey = useMemo<string>(() => {
    if (!data) return "empty";
    return `pin-video-${String(data.downloadUrl || data.hdUrl || data.title || "item")}`;
  }, [data]);

  useEffect(() => {
    if (!data) return;

    const previousTitle = document.title || DEFAULT_PAGE_TITLE;
    document.title = targetTitle;

    return () => {
      document.title = previousTitle;
    };
  }, [data, targetTitle]);

  if (!data) {
    return null;
  }

  return (
    <section
      aria-label="Resultado de video de Pinterest"
      className="w-full"
    >
      {isImageOnly ? (
        <div className="elamixed-fade-up w-full bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              className="p-3 rounded-2xl border shrink-0"
              style={{
                color: "var(--accent)",
                backgroundColor:
                  "color-mix(in srgb, var(--accent) 12%, transparent)",
                borderColor:
                  "color-mix(in srgb, var(--accent) 28%, transparent)",
              }}
            >
              <Film className="w-5 h-5" />
            </span>
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Pinterest • Solo Video
              </p>
              <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] truncate">
                {data.title || "Pin sin video descargable"}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Este enlace corresponde a una imagen o carrusel sin video MP4. En
                ElaMixed el módulo de Pinterest está limitado a videos.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <PinterestVideoResult key={contentKey} data={data} />
      )}
    </section>
  );
}