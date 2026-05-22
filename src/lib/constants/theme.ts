export const lightTheme = {
  mode: "light" as const,
  background: "#F8F0DC",
  surface: "#FFFDF6",
  surfaceMuted: "#EFE3CA",
  text: "#17211D",
  muted: "#7D7568",
  border: "rgba(23, 33, 29, 0.11)",
  primary: "#173C2C",
  primaryDark: "#112820",
  secondary: "#DDF5DF",
  accent: "#FFB84D",
  danger: "#EF614B",
  success: "#1FBF75",
  shadow: "#5B4A31",
};

export const darkTheme = {
  mode: "dark" as const,
  background: "#0F2418",
  surface: "#162D20",
  surfaceMuted: "#1F3D2D",
  text: "#E8F0EB",
  muted: "#7AAF8C",
  border: "rgba(78, 195, 137, 0.15)",
  primary: "#4EC389",
  primaryDark: "#1B4D3A",
  secondary: "#1F3D2D",
  accent: "#FBBF24",
  danger: "#F87171",
  success: "#4EC389",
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
