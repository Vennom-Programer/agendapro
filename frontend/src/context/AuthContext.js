import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi, setToken, clearToken, getToken } from "../lib/api";

const Ctx = createContext(/** @type {any} */ (null));
export const useAuth = () => useContext(Ctx);

const SESSION = "agendapro:session";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const session = await AsyncStorage.getItem(SESSION);
        if (session) {
          const sessionData = JSON.parse(session);
          // Verify token is still valid by calling /me
          const token = sessionData.token;
          if (token) {
            setToken(token);
            try {
              const data = await authApi.me();
              setUser(data.user);
            } catch (e) {
              // Token invalid, clear session
              await AsyncStorage.removeItem(SESSION);
              clearToken();
            }
          }
        }
      } catch (e) {
        console.error('Error loading session:', e);
      } finally {
        setReady(true);
      }
    };
    loadSession();
  }, []);

  const start = async (userData, token) => {
    setToken(token);
    const sessionData = { ...userData, token };
    await AsyncStorage.setItem(SESSION, JSON.stringify(sessionData));
    setUser(sessionData);
  };

  const register = async (data) => {
    const response = await authApi.register(data);
    await start(response.user, response.token);
  };

  const login = async (email, password) => {
    const response = await authApi.login(email, password);
    await start(response.user, response.token);
  };

  const loginDemo = async () => {
    const response = await authApi.demo();
    await start(response.user, response.token);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(SESSION);
    clearToken();
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, ready, register, login, loginDemo, logout }}>
      {children}
    </Ctx.Provider>
  );
}