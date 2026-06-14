"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getMe, getToken, clearToken } from "@/lib/api";
import type { User } from "@/types/api";

export function useAuth(redirectIfUnauthenticated = true) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const checkAuth = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      if (redirectIfUnauthenticated) {
        router.push("/login");
      }
      return;
    }

    try {
      const userData = await getMe();
      setUser(userData);
    } catch {
      clearToken();
      if (redirectIfUnauthenticated) {
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [redirectIfUnauthenticated, router]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return { user, loading, refetch: checkAuth };
}
