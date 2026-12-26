import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AppState, Platform } from "react-native";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabaseClient } from "../services/supabaseClient";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isConfigured: boolean;
  initializationError: string | null;
  refreshAuthClient: () => void;
  signUp: (
    email: string,
    password: string,
    callsign: string,
  ) => Promise<{ requiresEmailConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isConfigured, setIsConfigured] = useState(false);
  const [initializationError, setInitializationError] = useState<string | null>(
    null,
  );
  const [clientRevision, setClientRevision] = useState(0);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    let appStateSubscription: { remove: () => void } | undefined;

    void (async () => {
      try {
        const { client } = await getSupabaseClient();
        if (!active) return;

        setIsConfigured(Boolean(client));
        if (!client) {
          setSession(null);
          setUser(null);
          return;
        }

        const {
          data: { subscription },
        } = client.auth.onAuthStateChange((_event, nextSession) => {
          if (!active) return;
          setSession(nextSession);
          setUser(nextSession?.user ?? null);
          setInitializationError(null);
        });
        unsubscribe = () => subscription.unsubscribe();

        if (Platform.OS !== "web") {
          void client.auth.startAutoRefresh();
          appStateSubscription = AppState.addEventListener("change", (state) => {
            if (state === "active") {
              void client.auth.startAutoRefresh();
            } else {
              void client.auth.stopAutoRefresh();
            }
          });
        }

        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        if (!active) return;

        setSession(data.session);
        setUser(data.session?.user ?? null);
        setInitializationError(null);
      } catch (error) {
        if (active) {
          setSession(null);
          setUser(null);
          setInitializationError(
            error instanceof Error
              ? error.message
              : "Gagal memulihkan sesi autentikasi.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
      appStateSubscription?.remove();
    };
  }, [clientRevision]);

  const refreshAuthClient = useCallback(() => {
    setIsLoading(true);
    setInitializationError(null);
    setClientRevision((revision) => revision + 1);
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, callsign: string) => {
      const { client } = await getSupabaseClient();
      if (!client) {
        throw new Error("Konfigurasikan Supabase terlebih dahulu.");
      }

      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { callsign: callsign.trim() } },
      });
      if (error) throw error;

      if (data.session) {
        setSession(data.session);
        setUser(data.session.user);
      }

      return { requiresEmailConfirmation: !data.session };
    },
    [],
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const { client } = await getSupabaseClient();
    if (!client) {
      throw new Error("Konfigurasikan Supabase terlebih dahulu.");
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;

    setSession(data.session);
    setUser(data.session.user);
  }, []);

  const signOut = useCallback(async () => {
    const { client } = await getSupabaseClient();
    if (!client) {
      throw new Error("Klien Supabase tidak tersedia.");
    }

    const { error } = await client.auth.signOut();
    if (error) throw error;

    setSession(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isConfigured,
        initializationError,
        refreshAuthClient,
        signUp,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return context;
};