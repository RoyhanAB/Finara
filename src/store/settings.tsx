import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import { AppSettings } from "../types/finance";
import { AppTheme, darkTheme, lightTheme } from "../lib/constants/theme";
import { settingsService } from "../lib/services/settingsService";
import { useAuth } from "./auth";

type SettingsContextValue = {
  settings: AppSettings | null;
  privacyMode: boolean;
  darkMode: boolean;
  theme: AppTheme;
  refresh: () => Promise<void>;
  togglePrivacy: () => Promise<void>;
  toggleDarkMode: () => Promise<void>;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider = ({ children }: PropsWithChildren) => {
  const { user } = useAuth();
  const colorScheme = useColorScheme();
  const [settings, setSettings] = useState<AppSettings | null>(null);

  const refresh = useCallback(async () => {
    if (!user) {
      setSettings(null);
      return;
    }
    setSettings(await settingsService.get(user.id));
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const darkMode = settings?.dark_mode ?? colorScheme === "dark";
  const privacyMode = settings?.privacy_mode ?? false;

  const update = async (patch: Partial<AppSettings>) => {
    if (!user) return;
    setSettings(await settingsService.update(user.id, patch));
  };

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      privacyMode,
      darkMode,
      theme: darkMode ? darkTheme : lightTheme,
      refresh,
      togglePrivacy: async () => update({ privacy_mode: !privacyMode }),
      toggleDarkMode: async () => update({ dark_mode: !darkMode }),
    }),
    [darkMode, privacyMode, refresh, settings],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings harus digunakan di dalam SettingsProvider.");
  return context;
};
