import AsyncStorage from "@react-native-async-storage/async-storage";
import { Session, User } from "@supabase/supabase-js";
import { mockUserId } from "../constants/defaults";
import { isSupabaseConfigured, supabase } from "../supabase/client";
import { resetLocalDbForUser } from "./localStore";

const mockSessionKey = "finara:mock-session";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
};

const toAuthUser = (user: User): AuthUser => ({
  id: user.id,
  email: user.email ?? "",
  fullName: (user.user_metadata?.full_name as string | undefined) ?? "Finara User",
});

export const authService = {
  async getCurrentUser(): Promise<AuthUser | null> {
    if (!isSupabaseConfigured) {
      const raw = await AsyncStorage.getItem(mockSessionKey);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    }
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session?.user ? toAuthUser(data.session.user) : null;
  },

  async login(email: string, password: string): Promise<AuthUser> {
    if (!isSupabaseConfigured) {
      const user = { id: mockUserId, email, fullName: email.split("@")[0] || "Royhan" };
      await AsyncStorage.setItem(mockSessionKey, JSON.stringify(user));
      return user;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return toAuthUser(data.user);
  },

  async register(email: string, password: string, fullName: string): Promise<AuthUser> {
    if (!isSupabaseConfigured) {
      const user = { id: mockUserId, email, fullName };
      await resetLocalDbForUser();
      await AsyncStorage.setItem(mockSessionKey, JSON.stringify(user));
      return user;
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    if (!data.user) throw new Error("Registrasi belum menghasilkan user.");
    return toAuthUser(data.user);
  },

  async logout() {
    if (!isSupabaseConfigured) {
      await AsyncStorage.removeItem(mockSessionKey);
      return;
    }
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  onAuthChange(callback: (user: AuthUser | null) => void) {
    if (!isSupabaseConfigured) {
      return { unsubscribe: () => undefined };
    }
    const { data } = supabase.auth.onAuthStateChange((_event, session: Session | null) => {
      callback(session?.user ? toAuthUser(session.user) : null);
    });
    return data.subscription;
  },
};
