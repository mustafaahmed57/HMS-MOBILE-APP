import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Colors from "../../../constants/Colors";
import api from "../../../services/api";

type Employee = {
  employeeID: number;
  fullName: string;
  employeeCode: string;
  department: string;
  designation: string;
  status: string;
};

export default function EmployeesScreen() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await api.get<Employee[]>("/Employees");
      setEmployees(res.data);
      setError(null);
    } catch (err) {
      console.log("EMP API ERROR", err);
      setError("Failed to load employees");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredEmployees = employees.filter((e) => {
    const q = search.toLowerCase();
    return (
      e.fullName.toLowerCase().includes(q) ||
      e.employeeCode.toLowerCase().includes(q) ||
      e.department.toLowerCase().includes(q)
    );
  });

  const renderItem = ({ item }: { item: Employee }) => {
    const isActive = item.status === "Active";

    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/(tabs)/employees/[id]",
            params: { id: item.employeeID },
          })
        }
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        {/* LEFT STATUS BAR */}
        <View
          style={[
            styles.leftBar,
            { backgroundColor: isActive ? Colors.success : Colors.muted },
          ]}
        />

        {/* MAIN CONTENT */}
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.name}>{item.fullName}</Text>

            <View
              style={[
                styles.statusBadge,
                isActive ? styles.activeBadge : styles.inactiveBadge,
              ]}
            >
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>

          <Text style={styles.code}>{item.employeeCode}</Text>

          <Text style={styles.meta}>
            {item.department} • {item.designation}
          </Text>
        </View>

        {/* CHEVRON */}
        <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
      </Pressable>
    );
  };

  if (loading) {
    return <Text style={{ padding: 20 }}>Loading employees...</Text>;
  }

  if (error) {
    return <Text style={{ padding: 20, color: Colors.danger }}>{error}</Text>;
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {/* 🔍 SEARCH BAR */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={Colors.muted} />
        <TextInput
          placeholder="Search employee..."
          placeholderTextColor={Colors.muted}
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredEmployees}
        keyExtractor={(item) => item.employeeID.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchEmployees(true)}
            tintColor={Colors.accent}
          />
        }
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40 }}>
            No employees found
          </Text>
        }
      />
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 14,
    marginBottom: 14,
    elevation: 3,
    overflow: "hidden",
  },

  pressed: {
    opacity: 0.9,
  },

  leftBar: {
    width: 4,
    height: "100%",
  },

  content: {
    flex: 1,
    padding: 14,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  name: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },

  code: {
    marginTop: 2,
    fontSize: 12,
    color: Colors.muted,
  },

  meta: {
    marginTop: 4,
    fontSize: 13,
    color: Colors.muted,
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },

  activeBadge: {
    backgroundColor: "#dcfce7",
  },

  inactiveBadge: {
    backgroundColor: "#e5e7eb",
  },

  statusText: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.text,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    margin: 16,
    marginBottom: 0,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    elevation: 3,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: Colors.text,
  },
});
