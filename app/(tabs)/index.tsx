import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, ScrollView, StyleSheet, Text, View } from "react-native";
import Colors from "../../constants/Colors";
import api from "../../services/api";

/* ================= DASHBOARD ================= */

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeEmployees: 0,
    bookingsToday: 0,
    revenueToday: 0,
    activeRooms: 0,
    totalRooms: 20,
  });

  // TEMP DATA (later DB se ayega)
  const revenueWeek = [
    { day: "Mon", value: 12000 },
    { day: "Tue", value: 18000 },
    { day: "Wed", value: 15000 },
    { day: "Thu", value: 22000 },
    { day: "Fri", value: 26000 },
    { day: "Sat", value: 19000 },
    { day: "Sun", value: 30000 },
  ];

  const bookingWeek = [
    { day: "Mon", value: 3 },
    { day: "Tue", value: 6 },
    { day: "Wed", value: 4 },
    { day: "Thu", value: 8 },
    { day: "Fri", value: 7 },
  ];

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];

      const [empRes, bookingRes, invoiceRes, roomRes] = await Promise.all([
        api.get("/Employees"),
        api.get("/Bookings"),
        api.get("/Invoices"),
        api.get("/Rooms"),
      ]);

      setStats({
        activeEmployees: empRes.data.filter((e: any) => e.status === "Active")
          .length,
        bookingsToday: bookingRes.data.filter((b: any) =>
          b.checkInDate?.startsWith(today)
        ).length,
        revenueToday: invoiceRes.data
          .filter((i: any) => i.createdAt?.startsWith(today))
          .reduce((s: number, i: any) => s + (i.grandTotal || 0), 0),
        activeRooms: roomRes.data.filter((r: any) => r.status === "Occupied")
          .length,
        totalRooms: roomRes.data.length || 20,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.heading}>Dashboard</Text>

      {/* ================= KPI CARDS ================= */}
      <View style={styles.grid}>
        <Card
          title="Active Employees"
          value={stats.activeEmployees}
          icon="people"
        />
        <Card
          title="Bookings Today"
          value={stats.bookingsToday}
          icon="calendar"
        />
        <Card
          title="Revenue Today"
          value={`PKR ${stats.revenueToday.toLocaleString()}`}
          icon="cash"
        />
        <Card title="Active Rooms" value={stats.activeRooms} icon="bed" />
      </View>

      {/* ================= WEEKLY REVENUE ================= */}
      <Section title="Weekly Revenue">
        <Sparkline data={revenueWeek.map((r) => r.value)} />

        {revenueWeek.map((r) => (
          <AnimatedBar
            key={r.day}
            label={r.day}
            value={r.value}
            max={30000}
            suffix="PKR"
          />
        ))}
      </Section>

      {/* ================= BOOKINGS TREND ================= */}
      <Section title="Bookings Trend">
        {bookingWeek.map((b) => (
          <AnimatedBar key={b.day} label={b.day} value={b.value} max={10} />
        ))}
      </Section>

      {/* ================= ROOM OCCUPANCY ================= */}
      <Section title="Room Occupancy">
        <DonutProgress value={stats.activeRooms} max={stats.totalRooms} />
      </Section>

      {loading && (
        <Text style={{ marginTop: 12, color: Colors.muted }}>
          Loading dashboard...
        </Text>
      )}
    </ScrollView>
  );
}

/* ================= COMPONENTS ================= */

function Card({ title, value, icon }: any) {
  return (
    <View style={styles.card}>
      <Ionicons name={icon} size={26} color={Colors.accent} />
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
  );
}

function Section({ title, children }: any) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

/* ================= SPARKLINE (LINE FEEL) ================= */

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data);

  return (
    <View style={styles.sparkline}>
      {data.map((v, i) => (
        <View
          key={i}
          style={[styles.sparkBar, { height: `${(v / max) * 100}%` }]}
        />
      ))}
    </View>
  );
}

/* ================= ANIMATED BAR ================= */

function AnimatedBar({ label, value, max, suffix }: any) {
  const anim = useRef(new Animated.Value(0)).current;
  const ratio = Math.min(value / max, 1);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: ratio,
      duration: 700,
      useNativeDriver: false,
    }).start();
  }, [ratio, anim]);

  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.barLabel}>
        {label}{" "}
        {suffix ? `– ${suffix} ${value.toLocaleString()}` : `– ${value}`}
      </Text>

      <View style={styles.barBg}>
        <Animated.View style={[styles.barFill, { flex: anim }]} />
        <View style={{ flex: 1 }} />
      </View>
    </View>
  );
}

/* ================= DONUT / PIE FEEL ================= */

function DonutProgress({ value, max }: any) {
  const percent = Math.round((value / max) * 100);

  return (
    <View style={styles.donutWrap}>
      <View style={styles.donutOuter}>
        <View style={[styles.donutInner, { height: `${100 - percent}%` }]} />
      </View>

      <Text style={styles.donutText}>{percent}%</Text>
      <Text style={styles.donutLabel}>
        {value} of {max} rooms occupied
      </Text>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
    elevation: 4,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
    color: Colors.navy,
  },
  cardTitle: {
    marginTop: 4,
    color: Colors.muted,
    fontSize: 13,
  },
  section: {
    marginTop: 22,
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 18,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
    color: Colors.text,
  },
  barLabel: {
    fontSize: 12,
    color: Colors.muted,
    marginBottom: 4,
  },
  barBg: {
    flexDirection: "row",
    height: 10,
    backgroundColor: "#e5e7eb",
    borderRadius: 6,
    overflow: "hidden",
  },
  barFill: {
    backgroundColor: Colors.accent,
  },

  sparkline: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 40,
    marginBottom: 16,
  },
  sparkBar: {
    flex: 1,
    marginHorizontal: 2,
    borderRadius: 4,
    backgroundColor: Colors.accent,
    opacity: 0.7,
  },

  donutWrap: {
    alignItems: "center",
    paddingVertical: 16,
  },
  donutOuter: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.accent,
    overflow: "hidden",
  },
  donutInner: {
    width: "100%",
    backgroundColor: "#e5e7eb",
  },
  donutText: {
    position: "absolute",
    top: 44,
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  donutLabel: {
    marginTop: 8,
    fontSize: 12,
    color: Colors.muted,
  },
});
