import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { AuthUser, authService } from "../lib/services/authService";
import { bootstrapUserData } from "../lib/services/bootstrapService";

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    authService
      .getCurrentUser()
      .then(async (currentUser) => {
        if (currentUser) await bootstrapUserData(currentUser.id, currentUser.email, currentUser.fullName);
        if (mounted) setUser(currentUser);
      })
      .finally(() => mounted && setLoading(false));
    const subscription = authService.onAuthChange((nextUser) => {
      setUser(nextUser);
      if (nextUser) void bootstrapUserData(nextUser.id, nextUser.email, nextUser.fullName);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const nextUser = await authService.login(email, password);
        await bootstrapUserData(nextUser.id, nextUser.email, nextUser.fullName);
        setUser(nextUser);
      },
      register: async (email, password, fullName) => {
        const nextUser = await authService.register(email, password, fullName);
        await bootstrapUserData(nextUser.id, nextUser.email, nextUser.fullName);
        setUser(nextUser);
      },
      logout: async () => {
        await authService.logout();
        setUser(null);
      },
    }),
    [loading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  return context;
};
