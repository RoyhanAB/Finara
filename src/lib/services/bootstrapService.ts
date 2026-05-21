import { isSupabaseConfigured, supabase } from "../supabase/client";
import { categoryService } from "./categoryService";
import { walletService } from "./walletService";

export const bootstrapUserData = async (userId: string, email?: string, fullName?: string) => {
  if (isSupabaseConfigured) {
    await supabase.from("profiles").upsert({
      id: userId,
      email: email ?? null,
      full_name: fullName ?? null,
      updated_at: new Date().toISOString(),
    });
  }
  await Promise.all([
    walletService.ensureDefaultWallets(userId),
    categoryService.ensureDefaultCategories(userId),
  ]);
};
