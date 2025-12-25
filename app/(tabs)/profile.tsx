import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useContext } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Colors from "../../constants/Colors";
import { AuthContext } from "../../context/AuthContext";

export default function UserProfile() {
  const { user, logout } = useContext(AuthContext);

  if (!user) {
    return <Text style={{ padding: 20 }}>User not found</Text>;
  }

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Ionicons name="person-circle" size={90} color={Colors.white} />

        <Text style={styles.name}>{user.fullName ?? "Admin User"}</Text>
        <Text style={styles.code}>{user.userCode ?? user.email}</Text>

        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user.role}</Text>
        </View>
      </View>

      {/* INFO */}
      <View style={styles.section}>
        <Info icon="mail" label="Email" value={user.email} />
        <Info icon="shield-checkmark" label="Role" value={user.role} />
        <Info icon="calendar" label="User ID" value={String(user.userID)} />
      </View>

      {/* LOGOUT */}
      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={18} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </ScrollView>
  );
}

function Info({ icon, label, value }: any) {
  return (
    <View style={styles.infoCard}>
      <Ionicons name={icon} size={18} color={Colors.accent} />
      <View style={{ marginLeft: 10 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value ?? "-"}</Text>
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    backgroundColor: Colors.navy,
    alignItems: "center",
    paddingVertical: 28,
  },

  name: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
  },

  code: {
    color: "#c7d2fe",
    marginTop: 2,
    fontSize: 13,
  },

  roleBadge: {
    marginTop: 10,
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: "#dcfce7",
  },

  roleText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.text,
  },

  section: {
    padding: 16,
  },

  infoCard: {
    backgroundColor: Colors.white,
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
  },

  infoLabel: {
    fontSize: 12,
    color: Colors.muted,
  },

  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },

  logoutBtn: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: Colors.danger,
    padding: 14,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  logoutText: {
    color: "#fff",
    fontWeight: "700",
    marginLeft: 8,
  },
});
