import { isSupabaseConfigured, supabase } from "../supabase/client";
import { AppSettings } from "../../types/finance";
import { readDb, updateDb } from "./localStore";

const fallbackSettings = (userId: string): AppSettings => ({
  user_id: userId,
  currency: "IDR",
  date_format: "dd MMM yyyy",
  privacy_mode: false,
  dark_mode: false,
  updated_at: new Date().toISOString(),
});

export const settingsService = {
  async get(userId: string): Promise<AppSettings> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("app_settings").select("*").eq("user_id", userId).maybeSingle();
      if (error) throw error;
      if (data) return data as AppSettings;
      const settings = fallbackSettings(userId);
      await supabase.from("app_settings").insert(settings);
      return settings;
    }
    return (await readDb()).settings;
  },

  async update(userId: string, patch: Partial<AppSettings>) {
    const settings = { ...(await this.get(userId)), ...patch, updated_at: new Date().toISOString() };
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("app_settings").upsert(settings).select("*").single();
      if (error) throw error;
      return data as AppSettings;
    }
    await updateDb((db) => ({ ...db, settings }));
    return settings;
  },
};
