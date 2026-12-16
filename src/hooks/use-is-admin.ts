import { useEffect, useState } from "react";

import { useAuth } from "@/hooks/use-auth";
import { isUserAdmin } from "@/services/admin-service";

// true seulement si l'utilisateur connecté a un document dans admins/
export function useIsAdmin(): boolean {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    let active = true; // évite une mise à jour après démontage
    isUserAdmin(user.uid)
      .then((value) => active && setIsAdmin(value))
      .catch(() => active && setIsAdmin(false));
    return () => {
      active = false;
    };
  }, [user]);

  return isAdmin;
}