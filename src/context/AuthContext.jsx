import { createContext, useContext, useEffect, useState } from "react";
import { login as loginApi, logout as logoutApi, getMe } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // page khulte hi /me check ho raha hai

  // Page refresh par: cookie browser me hai, backend se pooch lo kaun login hai
  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await getMe();
        setUser(res.data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = async (email, password) => {
    const res = await loginApi(email, password);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
    }
  };
  const refreshUser = async () => {
  const res = await getMe();
  setUser(res.data.user);
};

  return (
   <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);