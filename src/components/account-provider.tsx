import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

function useAccountState() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeRole, setActiveRole] = useState("customer");
  const router = useRouter();
  const queryClient = useQueryClient();
  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    setUser(data.user);
    setLoading(false);
  }, []);
  useEffect(() => {
    void refresh();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      queueMicrotask(() => {
        void refresh();
        void router.invalidate();
        if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
        else {
          queryClient.clear();
          setActiveRole("customer");
        }
      });
    });
    return () => data.subscription.unsubscribe();
  }, [refresh, router, queryClient]);
  const account = useQuery({
    queryKey: ["account", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return null;
      const [profile, wallet, roles, badge] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("wallets").select("*").eq("user_id", user.id).single(),
        supabase.from("user_roles").select("role").eq("user_id", user.id),
        supabase.from("user_badges_credit").select("*").eq("user_id", user.id).single(),
      ]);
      if (profile.error) throw profile.error;
      return {
        profile: profile.data,
        wallet: wallet.data,
        roles: roles.data?.map((row) => row.role) ?? ["customer"],
        badge: badge.data,
      };
    },
  });
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("platform_settings")
        .select("*")
        .eq("id", 1)
        .single();
      if (error) throw error;
      return data;
    },
    staleTime: 30000,
  });
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setUser(null);
    await router.navigate({ to: "/auth", replace: true });
  }
  return {
    user,
    loading,
    account: account.data,
    accountError: account.error,
    settings: settings.data,
    activeRole,
    setActiveRole,
    signOut,
    refresh: async () => {
      await refresh();
      await queryClient.invalidateQueries();
    },
  };
}
type AccountState = ReturnType<typeof useAccountState>;
const AccountContext = createContext<AccountState | null>(null);
export function AccountProvider({ children }: { children: ReactNode }) {
  const account = useAccountState();
  return <AccountContext.Provider value={account}>{children}</AccountContext.Provider>;
}
export function useAccount() {
  const context = useContext(AccountContext);
  if (!context) throw new Error("AccountProvider required");
  return context;
}
