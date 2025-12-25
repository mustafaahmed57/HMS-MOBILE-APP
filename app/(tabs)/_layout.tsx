import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import { useContext, useEffect } from "react";
import Colors from "../../constants/Colors";
import { AuthContext } from "../../context/AuthContext";

export default function TabLayout() {
  // const { user } = useContext(AuthContext);
  const auth = useContext(AuthContext);
  const user = auth?.user;
  const router = useRouter();

  // if (!user) {
  //   return null; // 👈 bas block, redirect nahi
  // }

  useEffect(() => {
    if (!user) {
      router.replace("/login"); // 🔑 redirect on auto-logout
    }
  }, [user, router]);

  if (!user) {
    return null; // short gap only
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.muted,
        tabBarStyle: {
          backgroundColor: Colors.white,
          height: 60,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="employees/index"
        options={{
          title: "Employees",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen name="employees/[id]" options={{ href: null }} />

      <Tabs.Screen
        name="hotel"
        options={{
          title: "Hotel",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bed-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen name="hotel/bookings/index" options={{ href: null }} />
      <Tabs.Screen name="hotel/bookings/[id]" options={{ href: null }} />
      <Tabs.Screen name="hotel/rooms" options={{ href: null }} />

      <Tabs.Screen
        name="finance"
        options={{
          title: "Finance",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cash" size={size} color={color} />
          ),
        }}
      />
      {/* ================= PROFILE ================= */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle" size={size + 2} color={color} />
          ),
        }}
      />

      <Tabs.Screen name="finance/invoices" options={{ href: null }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
