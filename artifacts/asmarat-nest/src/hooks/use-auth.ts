import { useState, useEffect, useCallback } from "react";

export function useAuth() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("smartnast_token");
    setToken(storedToken);
  }, []);

  const login = useCallback((newToken: string) => {
    localStorage.setItem("smartnast_token", newToken);
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("smartnast_token");
    setToken(null);
  }, []);

  return { token, isAuthenticated: !!token, login, logout };
}