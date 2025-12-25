import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Colors from "../../../constants/Colors";
import api from "../../../services/api";

export default function EmployeeDetail() {
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [employee, setEmployee] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!id) return;

    try {
      const empId = Number(id);

      const [empRes, historyRes] = await Promise.all([
        api.get(`/Employees/${empId}`),
        api.get(`/Employees/${empId}/designation-history`),
      ]);

      setEmployee(empRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      console.log("EMP DETAIL ERROR", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <Text style={{ padding: 20 }}>Loading...</Text>;
  if (!employee) return <Text style={{ padding: 20 }}>Employee not found</Text>;

  const isActive = employee.status === "Active";

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        {/* BACK BUTTON */}
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </Pressable>

        <Ionicons name="person-circle" size={86} color={Colors.white} />

        <Text style={styles.name}>{employee.fullName}</Text>
        <Text style={styles.code}>{employee.employeeCode}</Text>

        <View
          style={[
            styles.statusBadge,
            isActive ? styles.activeBadge : styles.inactiveBadge,
          ]}
        >
          <Text style={styles.statusText}>{employee.status}</Text>
        </View>
      </View>

      {/* INFO */}
      <View style={styles.section}>
        <Info icon="briefcase" label="Department" value={employee.department} />
        <Info icon="ribbon" label="Designation" value={employee.designation} />
        <Info
          icon="calendar"
          label="Joining Date"
          value={employee.joiningDate?.split("T")[0]}
        />
      </View>

      {/* HISTORY */}
      <Text style={styles.sectionTitle}>Designation History</Text>

      {history.length === 0 ? (
        <Text style={styles.empty}>No history found</Text>
      ) : (
        history.map((h, i) => (
          <View key={i} style={styles.historyCard}>
            <Text style={styles.historyTitle}>
              {h.department} • {h.designation}
            </Text>
            <Text style={styles.historyDate}>
              {h.effectiveFrom?.split("T")[0]} →{" "}
              {h.effectiveTo ? h.effectiveTo.split("T")[0] : "Present"}
            </Text>
          </View>
        ))
      )}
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
    paddingVertical: 26,
  },

  backBtn: {
    position: "absolute",
    left: 16,
    top: 16,
    padding: 6,
    borderRadius: 20,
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

  statusBadge: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 20,
  },

  activeBadge: {
    backgroundColor: "#dcfce7",
  },

  inactiveBadge: {
    backgroundColor: "#e5e7eb",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text,
  },

  section: {
    padding: 16,
  },

  sectionTitle: {
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 6,
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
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

  historyCard: {
    backgroundColor: Colors.white,
    padding: 14,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    elevation: 2,
  },

  historyTitle: {
    fontWeight: "600",
    color: Colors.text,
  },

  historyDate: {
    fontSize: 12,
    color: Colors.muted,
    marginTop: 4,
  },

  empty: {
    paddingHorizontal: 16,
    color: Colors.muted,
  },
});
