import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Colors from "../../constants/Colors";

export default function HotelHome() {
  return (
    <View style={styles.container}>
      <Pressable
        style={styles.card}
        onPress={() => router.push("/(tabs)/hotel/bookings")}
      >
        <Text style={styles.title}>Bookings</Text>
        <Text style={styles.sub}>View all reservations</Text>
      </Pressable>

      <Pressable
        style={styles.card}
        onPress={() => router.push("/(tabs)/hotel/rooms")}
      >
        <Text style={styles.title}>Rooms Status</Text>
        <Text style={styles.sub}>Occupied / Vacant overview</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  card: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 14,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  sub: {
    marginTop: 4,
    color: Colors.muted,
  },
});
