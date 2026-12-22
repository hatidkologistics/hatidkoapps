import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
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
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      setUser(null);
      setLoading(false);
      return;
    }
    setUser(data.user ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (
        event !== "SIGNED_IN" &&
        event !== "SIGNED_OUT" &&
        event !== "USER_UPDATED" &&
        event !== "TOKEN_REFRESHED"
      ) {
        return;
      }
      queueMicrotask(() => {
        void refresh();
        void router.invalidate();
        if (event !== "SIGNED_OUT") {
          void queryClient.invalidateQueries();
        } else {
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
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("wallets").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", user.id),
        supabase.from("user_badges_credit").select("*").eq("user_id", user.id).maybeSingle(),
      ]);

      if (profile.error) throw profile.error;

      const dbRoles = roles.data?.map((row) => row.role) ?? [];
      const profileRole = profile.data?.role ?? "customer";
      const allRoles = Array.from(new Set([profileRole, ...dbRoles].filter(Boolean)));
      const isSuperAdmin =
        profileRole === "super_admin" || dbRoles.includes("super_admin");
      const isAdmin =
        isSuperAdmin || profileRole === "admin" || dbRoles.includes("admin");

      return {
        profile: profile.data,
        wallet: wallet.data,
        roles: allRoles.length ? allRoles : ["customer"],
        isAdmin,
        isSuperAdmin,
        badge: badge.data,
      };
    },
  });

  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_public_settings").maybeSingle();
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
    setActiveRole("customer");
    await router.navigate({ to: "/auth", replace: true });
  }

  return {
    user,
    loading,
    account: account.data,
    accountError: account.error,
    isAdmin: account.data?.isAdmin ?? false,
    isSuperAdmin: account.data?.isSuperAdmin ?? false,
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
