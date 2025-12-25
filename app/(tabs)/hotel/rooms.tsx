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

type Room = {
  roomId: number;
  roomNumber: string;
  floorNo: number;
  status: string; // Occupied / Vacant
  isActive: boolean;
  roomTypeName: string;
  basePricePerNight: number;
};

export default function RoomsStatusScreen() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "ALL" | "CLEANING" | "OCCUPIED" | "AVAILABLE"
  >("ALL");

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await api.get<Room[]>("/Rooms");
      setRooms(res.data);
      setError(null);
    } catch (err) {
      console.log("ROOMS API ERROR", err);
      setError("Failed to load rooms");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* 🔍 SEARCH + FILTER LOGIC */
  const filteredRooms = rooms.filter((r) => {
    const q = search.toLowerCase();

    const matchSearch =
      r.roomNumber.toLowerCase().includes(q) ||
      r.roomTypeName.toLowerCase().includes(q);

    let matchFilter = true;

    if (filter === "CLEANING")
      matchFilter = r.isActive && r.status === "Cleaning";
    if (filter === "OCCUPIED")
      matchFilter = r.isActive && r.status === "Occupied";
    // if (filter === "AVAILABLE") matchFilter = !r.isActive;
    if (filter === "AVAILABLE")
      matchFilter = r.isActive && r.status === "Available";

    return matchSearch && matchFilter;
  });

  const renderItem = ({ item }: { item: Room }) => {
    const statusColor = !item.isActive
      ? Colors.muted
      : item.status === "Occupied"
      ? Colors.danger
      : Colors.success;

    return (
      <View style={styles.card}>
        <View style={[styles.leftBar, { backgroundColor: statusColor }]} />

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.roomNo}>Room {item.roomNumber}</Text>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusColor + "22" },
              ]}
            >
              <Text style={[styles.statusText, { color: statusColor }]}>
                {!item.isActive ? "AVAILABLE" : item.status}
              </Text>
            </View>
          </View>

          <Text style={styles.meta}>
            {item.roomTypeName} • Floor {item.floorNo}
          </Text>

          <Text style={styles.price}>
            PKR {item.basePricePerNight.toLocaleString()} / night
          </Text>
        </View>

        <Ionicons name="bed-outline" size={22} color={Colors.muted} />
      </View>
    );
  };

  if (loading) return <Text style={{ padding: 20 }}>Loading rooms...</Text>;
  if (error)
    return <Text style={{ padding: 20, color: Colors.danger }}>{error}</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Rooms Status</Text>
      </View>

      {/* SEARCH */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={Colors.muted} />
        <TextInput
          placeholder="Search room or type..."
          placeholderTextColor={Colors.muted}
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      {/* FILTER CHIPS */}
      <View style={styles.filterRow}>
        {[
          { key: "ALL", label: "All" },
          { key: "CLEANING", label: "Cleaning" },
          { key: "OCCUPIED", label: "Occupied" },
          { key: "AVAILABLE", label: "Available" },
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

      {/* LIST */}
      <FlatList
        data={filteredRooms}
        keyExtractor={(item) => item.roomId.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchRooms(true)}
            tintColor={Colors.accent}
          />
        }
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40 }}>
            No rooms found
          </Text>
        }
      />
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  /* HEADER */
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

  /* SEARCH */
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

  /* FILTER */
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

  /* CARD */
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
  roomNo: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  meta: {
    marginTop: 4,
    fontSize: 13,
    color: Colors.muted,
  },
  price: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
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
