import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import React, { createContext, useCallback, useRef, useState } from "react";
import Toast from "react-native-toast-message";

export const AuthContext = createContext<any>({
  user: null,
  login: async () => {},
  logout: async () => {},
  registerActivity: () => {},
});

const INACTIVITY_LIMIT = 30 * 1000; // 30 seconds

const WARNING_TIME = 25 * 1000; // 25 sec

export function AuthProvider({ children }: any) {
  const [user, setUser] = useState<any>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warningRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /* ================= TIMER ================= */

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (warningRef.current) clearTimeout(warningRef.current);
  };

  const logout = useCallback(async () => {
    clearTimer();
    setUser(null);
    await AsyncStorage.removeItem("user");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); // 🔔
  }, []);

  const startTimer = useCallback(() => {
    clearTimer();

    // ⏳ Warning toast (5 sec before logout)
    warningRef.current = setTimeout(() => {
      Toast.show({
        type: "info",
        text1: "Session expiring",
        text2: "You will be logged out in 5 seconds",
      });
    }, WARNING_TIME);

    // 🚪 Auto logout
    timerRef.current = setTimeout(logout, INACTIVITY_LIMIT);
  }, [logout]);

  /* ================= AUTH ================= */

  const login = async (userData: any) => {
    setUser(userData);
    await AsyncStorage.setItem("user", JSON.stringify(userData));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); // 🔔
    startTimer();
  };

  /* ================= TOUCH ACTIVITY ================= */

  const registerActivity = () => {
    if (user) {
      startTimer(); // 👈 reset timer on every touch
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, registerActivity }}>
      {children}
    </AuthContext.Provider>
  );
}
