import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useContext, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import Colors from "../constants/Colors";
import { AuthContext } from "../context/AuthContext";
import { loginApi } from "../services/auth";

export default function LoginScreen() {
  const { login } = useContext(AuthContext);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email) {
      Toast.show({ type: "error", text1: "Email is required" });
      return;
    }

    if (!password) {
      Toast.show({ type: "error", text1: "Password is required" });
      return;
    }

    try {
      setLoading(true);

      const user = await loginApi(email, password);
      console.log("LOGIN DATA:", user);

      // ✅ Role check OK (ADMIN)
      if (user.role !== "ADMIN") {
        Toast.show({
          type: "error",
          text1: "Access Denied",
          text2: "Only Admin users are allowed",
        });
        return;
      }

      // ✅ Set auth state
      await login(user);

      Toast.show({
        type: "success",
        text1: "Login successful",
      });

      // ✅ GO TO DASHBOARD
      router.replace("/(tabs)");
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: err.response?.data?.message || "Invalid credentials",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Ionicons name="shield-checkmark" size={72} color={Colors.accent} />

      <Text style={styles.title}>Admin Login</Text>
      <Text style={styles.subtitle}>Hotel Management System</Text>

      {/* Email */}
      <View style={styles.inputBox}>
        <Ionicons name="mail" size={20} color={Colors.muted} />
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />
      </View>

      {/* Password */}
      <View style={styles.inputBox}>
        <Ionicons name="lock-closed" size={20} color={Colors.muted} />
        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry={secure}
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity onPress={() => setSecure(!secure)}>
          <Ionicons
            name={secure ? "eye-off" : "eye"}
            size={20}
            color={Colors.muted}
          />
        </TouchableOpacity>
      </View>

      {/* Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Signing in..." : "Login"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 16,
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.muted,
    marginBottom: 30,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    width: "100%",
    marginBottom: 14,
    elevation: 2,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: Colors.text,
  },
  button: {
    backgroundColor: Colors.accent,
    height: 50,
    width: "100%",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    elevation: 3,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
