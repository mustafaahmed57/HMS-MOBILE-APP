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

type Invoice = {
  invoiceId: number;
  invoiceNumber: string;
  guestName: string;
  roomNumber: string;
  grandTotal: number;
  paymentStatus: string; // Paid / Unpaid
  createdAt: string;
};

export default function InvoicesScreen() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "PAID" | "UNPAID">("ALL");

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await api.get<Invoice[]>("/Invoices");
      setInvoices(res.data);
      setError(null);
    } catch (err) {
      console.log("INVOICES API ERROR", err);
      setError("Failed to load invoices");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* 🔍 SEARCH + FILTER */
  const filteredInvoices = invoices.filter((i) => {
    const q = search.toLowerCase();

    const matchSearch =
      i.invoiceNumber.toLowerCase().includes(q) ||
      i.guestName.toLowerCase().includes(q);

    const matchFilter =
      filter === "ALL"
        ? true
        : filter === "PAID"
        ? i.paymentStatus === "Paid"
        : i.paymentStatus === "Unpaid";

    return matchSearch && matchFilter;
  });

  const renderItem = ({ item }: { item: Invoice }) => {
    const statusColor =
      item.paymentStatus === "Paid" ? Colors.success : Colors.danger;

    return (
      <Pressable style={styles.card}>
        {/* LEFT BAR */}
        <View style={[styles.leftBar, { backgroundColor: statusColor }]} />

        {/* CONTENT */}
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.invoiceNo}>{item.invoiceNumber}</Text>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusColor + "22" },
              ]}
            >
              <Text style={[styles.statusText, { color: statusColor }]}>
                {item.paymentStatus}
              </Text>
            </View>
          </View>

          <Text style={styles.meta}>
            {item.guestName} • Room {item.roomNumber}
          </Text>

          <Text style={styles.amount}>
            PKR {item.grandTotal.toLocaleString()}
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
      </Pressable>
    );
  };

  if (loading) return <Text style={{ padding: 20 }}>Loading invoices...</Text>;
  if (error)
    return <Text style={{ padding: 20, color: Colors.danger }}>{error}</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Invoices</Text>
      </View>

      {/* SEARCH */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={Colors.muted} />
        <TextInput
          placeholder="Search invoice..."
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
          { key: "PAID", label: "Paid" },
          { key: "UNPAID", label: "Unpaid" },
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
        data={filteredInvoices}
        keyExtractor={(item) => item.invoiceId.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchInvoices(true)}
            tintColor={Colors.accent}
          />
        }
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40 }}>
            No invoices found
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
  invoiceNo: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  meta: {
    marginTop: 4,
    fontSize: 13,
    color: Colors.muted,
  },
  amount: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: "700",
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
