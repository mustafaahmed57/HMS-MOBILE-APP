import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Colors from "../../../../constants/Colors";
import api from "../../../../services/api";

export default function BookingDetailScreen() {
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "ALL" | "GUEST" | "DATES" | "ROOM" | "PAYMENT"
  >("ALL");

  const fetchBooking = useCallback(async () => {
    if (!id) return;

    try {
      const res = await api.get("/Bookings");
      const found = res.data.find((b: any) => b.bookingId === Number(id));
      setBooking(found);
    } catch (err) {
      console.log("BOOKING DETAIL ERROR", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  if (loading) return <Text style={{ padding: 20 }}>Loading booking...</Text>;

  if (!booking) return <Text style={{ padding: 20 }}>Booking not found</Text>;

  /* SEARCH MATCH */
  const matchSearch = (value: any) =>
    value?.toString().toLowerCase().includes(search.toLowerCase());

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Booking Detail</Text>
      </View>

      {/* SEARCH */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={Colors.muted} />
        <TextInput
          placeholder="Search booking info..."
          placeholderTextColor={Colors.muted}
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      {/* FILTER */}
      <View style={styles.filterRow}>
        {[
          { key: "ALL", label: "All" },
          { key: "GUEST", label: "Guest" },
          { key: "ROOM", label: "Room" },
          { key: "DATES", label: "Dates" },
          { key: "PAYMENT", label: "Payment" },
        ].map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key as any)}
            style={[
              styles.filterChip,
              filter === f.key && styles.filterChipActive,
            ]}
          >
            <Text
              style={{
                color: filter === f.key ? Colors.white : Colors.text,
                fontWeight: "600",
              }}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* GUEST INFO */}
        {(filter === "ALL" || filter === "GUEST") &&
          matchSearch(booking.customerName) && (
            <InfoCard
              icon="person"
              title="Guest"
              value={booking.customerName}
            />
          )}

        {/* ROOM INFO */}
        {(filter === "ALL" || filter === "ROOM") &&
          matchSearch(booking.roomTypeName) && (
            <InfoCard
              icon="bed"
              title="Room Type"
              value={booking.roomTypeName}
            />
          )}

        {/* DATES */}
        {(filter === "ALL" || filter === "DATES") && (
          <InfoCard
            icon="calendar"
            title="Stay"
            value={`${booking.checkInDate?.split("T")[0]} → ${
              booking.checkOutDate?.split("T")[0]
            }`}
          />
        )}

        {/* STATUS */}
        <InfoCard
          icon="checkmark-circle"
          title="Status"
          value={booking.status}
          badge
        />

        {/* PAYMENT */}
        {(filter === "ALL" || filter === "PAYMENT") && (
          <InfoCard
            icon="cash"
            title="Created"
            value={booking.createdAt?.split("T")[0]}
          />
        )}
      </ScrollView>
    </View>
  );
}

/* ---------- REUSABLE CARD ---------- */
function InfoCard({ icon, title, value, badge }: any) {
  return (
    <View style={styles.card}>
      <Ionicons name={icon} size={20} color={Colors.accent} />
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={styles.label}>{title}</Text>

        {badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{value}</Text>
          </View>
        ) : (
          <Text style={styles.value}>{value}</Text>
        )}
      </View>
    </View>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.navy,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: "700",
  },
  backBtn: {
    position: "absolute",
    left: 16,
    padding: 6,
  },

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
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
    elevation: 3,
  },
  label: {
    fontSize: 12,
    color: Colors.muted,
  },
  value: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  badge: {
    marginTop: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: Colors.accent + "22",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.accent,
  },
});
