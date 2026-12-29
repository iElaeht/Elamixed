import { isPinterestUrl } from "@/lib/platforms/pinterest";
import type { SupportedPlatform } from "@/lib/platforms/types";

export type DetectedPlatform = SupportedPlatform | "unknown";

export interface PlatformDetection {
  platform: DetectedPlatform;
  label: string;
  normalizedUrl: string | null;
}

export function detectPlatformFromInput(rawInput: string): PlatformDetection {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { platform: "unknown", label: "Sin enlace", normalizedUrl: null };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  if (isPinterestUrl(candidate)) {
    return {
      platform: "pinterest",
      label: "Pinterest",
      normalizedUrl: candidate,
    };
  }

  return {
    platform: "unknown",
    label: "Red no soportada aún",
    normalizedUrl: null,
  };
}