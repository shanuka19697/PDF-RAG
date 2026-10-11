export type ThemeKey = "nebula" | "emerald" | "sunset" | "cyber";

export interface ThemeBlobColors {
  b1: string;
  b2: string;
  b3: string;
}

export interface ThemeConfig {
  id: ThemeKey;
  name: string;
  tagline: string;
  badge: string;
  dotColor: string;
  gradient: string;
  blobColors: ThemeBlobColors;
}
