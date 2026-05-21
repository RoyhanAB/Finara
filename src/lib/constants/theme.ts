export const lightTheme = {
  mode: "light" as const,
  background: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceMuted: "#F1F5F9",
  text: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  primary: "#10B981",
  primaryDark: "#047857",
  secondary: "#2563EB",
  accent: "#F59E0B",
  danger: "#EF4444",
  success: "#16A34A",
  shadow: "#0F172A",
};

export const darkTheme = {
  mode: "dark" as const,
  background: "#09090B",
  surface: "#18181B",
  surfaceMuted: "#27272A",
  text: "#F8FAFC",
  muted: "#A1A1AA",
  border: "#3F3F46",
  primary: "#34D399",
  primaryDark: "#10B981",
  secondary: "#60A5FA",
  accent: "#FBBF24",
  danger: "#F87171",
  success: "#4ADE80",
  shadow: "#000000",
};

export type AppTheme = typeof lightTheme | typeof darkTheme;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
};
