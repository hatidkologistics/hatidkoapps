import React, { useEffect, useState } from "react";
import { getCurrentUserRole, supabase } from "../lib/supabase";

interface StrictAdminLockProps {
  children: React.ReactNode;
}

export default function StrictAdminLock({ children }: StrictAdminLockProps) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;

    const check = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active || !user) {
        setAllowed(false);
        return;
      }

      const role = await getCurrentUserRole();
      if (!active) return;

      setAllowed(role === "admin");
    };

    check();

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      check();
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (!allowed) return null;
  return <>{children}</>;
}
