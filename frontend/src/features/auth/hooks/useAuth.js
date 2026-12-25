import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { Login, Register, Logout } from "../services/auth.api";

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  const { user, setuser, loading, setloading } = context;

  const handleLogin = async ({ email, password }) => {
    try {
      setloading(true);
      const data = await Login({ email, password });
      setuser(data?.user || null);
      return data;
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setloading(false);
    }
  };

  const handleRegister = async ({ username, email, password }) => {
    try {
      setloading(true);
      const data = await Register({ username, email, password });
      setuser(data?.user || null);
      return data;
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setloading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setloading(true);
      await Logout({});
      setuser(null);
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setloading(false);
    }
  };

  return {
    user,
    loading,
    handleLogin,
    handleRegister,
    handleLogout,
  };
};
