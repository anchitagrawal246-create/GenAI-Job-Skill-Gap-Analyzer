import { useEffect, useState, useCallback } from "react";
import { AuthContext } from "./auth.context";
import { Getme } from "./services/auth.api";

export const AuthProvider = ({ children }) => {
  const [user, setuser] = useState(null);
  const [loading, setloading] = useState(true);

  const getAndSetUser = useCallback(async () => {
    try {
      const data = await Getme();
      setuser(data?.user || null);
    } catch (error) {
      setuser(null);
      console.error("Authentication check failed:", error);
    } finally {
      setloading(false);
    }
  }, []);

  useEffect(() => {
    getAndSetUser();
  }, [getAndSetUser]);

  return (
    <AuthContext.Provider value={{ user, setuser, loading,setloading, getAndSetUser }}>
      {children}
    </AuthContext.Provider>
  );
};
