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
import Colors from "../../../../constants/Colors";
import api from "../../../../services/api";

type Booking = {
  bookingId: number;
  customerName: string;
  roomTypeName: string;
  checkInDate: string;
  checkOutDate: string;
  status: string;
  createdAt: string;
};

export default function BookingsList() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await api.get<Booking[]>("/Bookings");
      setBookings(res.data);
      setError(null);
    } catch (err) {
      console.log("BOOKINGS API ERROR", err);
      setError("Failed to load bookings");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* 🔍 SEARCH + FILTER */
  const filteredBookings = bookings.filter((b) => {
    const q = search.toLowerCase();

    const matchSearch =
      b.customerName.toLowerCase().includes(q) ||
      b.roomTypeName.toLowerCase().includes(q);

    const matchStatus = statusFilter ? b.status === statusFilter : true;

    return matchSearch && matchStatus;
  });

  const renderItem = ({ item }: { item: Booking }) => {
    const statusColor =
      item.status === "Confirmed"
        ? Colors.success
        : item.status === "Cancelled"
        ? Colors.danger
        : Colors.muted;

    return (
      <Pressable
        style={styles.card}
        onPress={() =>
          router.push({
            pathname: "/(tabs)/hotel/bookings",
            params: { id: item.bookingId },
          })
        }
      >
        {/* LEFT STATUS BAR */}
        <View style={[styles.leftBar, { backgroundColor: statusColor }]} />

        {/* CONTENT */}
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.name}>{item.customerName}</Text>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusColor + "22" },
              ]}
            >
              <Text style={[styles.statusText, { color: statusColor }]}>
                {item.status}
              </Text>
            </View>
          </View>

          <Text style={styles.meta}>{item.roomTypeName}</Text>

          <Text style={styles.date}>
            {item.checkInDate?.split("T")[0]} →{" "}
            {item.checkOutDate?.split("T")[0]}
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
      </Pressable>
    );
  };

  if (loading) return <Text style={{ padding: 20 }}>Loading bookings...</Text>;
  if (error)
    return <Text style={{ padding: 20, color: Colors.danger }}>{error}</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {/* 🔍 SEARCH */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={Colors.muted} />
        <TextInput
          placeholder="Search booking..."
          placeholderTextColor={Colors.muted}
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      {/* 🏷 FILTER */}
      <View style={styles.filterRow}>
        {["Confirmed", "Pending", "Cancelled"].map((s) => (
          <Pressable
            key={s}
            onPress={() => setStatusFilter(statusFilter === s ? null : s)}
            style={[
              styles.filterChip,
              statusFilter === s && styles.filterChipActive,
            ]}
          >
            <Text
              style={{
                color: statusFilter === s ? Colors.white : Colors.text,
              }}
            >
              {s}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* 📋 LIST */}
      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.bookingId.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchBookings(true)}
            tintColor={Colors.accent}
          />
        }
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40 }}>
            No bookings found
          </Text>
        }
      />
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    margin: 16,
    marginBottom: 8,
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

  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#e5e7eb",
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: Colors.accent,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 14,
    marginBottom: 14,
    elevation: 3,
    overflow: "hidden",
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
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },

  meta: {
    marginTop: 4,
    fontSize: 13,
    color: Colors.muted,
  },

  date: {
    marginTop: 4,
    fontSize: 12,
    color: Colors.muted,
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
