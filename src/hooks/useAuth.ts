import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

type AnyObj = Record<string, any>;

export function useAuth() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }: AnyObj) => {
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub }: AnyObj = supabase.auth.onAuthStateChange(
      (_: any, s: any) => {
        setSession(s);
      },
    );
    return () => {
      mounted = false;
      try {
        sub.subscription.unsubscribe();
      } catch {}
    };
  }, []);

  const signInWithEmail = useCallback(
    (email: string, password: string) =>
      supabase.auth.signInWithPassword({ email, password }),
    [],
  );
  const signUpWithEmail = useCallback(
    (email: string, password: string) =>
      supabase.auth.signUp({ email, password }),
    [],
  );
  const signOut = useCallback(() => supabase.auth.signOut(), []);
  const updateUser = useCallback(
    (updates: AnyObj) => supabase.auth.updateUser(updates),
    [],
  );

  return {
    session,
    user: (session as any)?.user ?? null,
    loading,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    updateUser,
  };
}
