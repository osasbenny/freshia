import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/utils/auth/useAuth";
import { useRouter } from "expo-router";
import { format } from "date-fns";

export default function BookingsScreen() {
  const insets = useSafeAreaInsets();
  const { token, signIn } = useAuth();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      if (!token) return null;
      const res = await fetch("/_create/api/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch bookings");
      return res.json();
    },
    enabled: !!token,
  });

  if (!token) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <Text style={{ fontSize: 18, marginBottom: 20 }}>
          Sign in to view your bookings
        </Text>
        <TouchableOpacity
          onPress={() => signIn()}
          style={{
            backgroundColor: "#000",
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#D4AF37" />
      </View>
    );
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: "#F9FAFB", paddingTop: insets.top }}
    >
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 28, fontWeight: "800" }}>My Bookings</Text>
      </View>

      <FlatList
        data={data?.bookings || []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40, color: "#666" }}>
            No bookings found.
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{
              backgroundColor: "white",
              padding: 16,
              borderRadius: 12,
              marginBottom: 12,
            }}
            onPress={() => router.push(`/booking/${item.id}`)}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                {item.service_name || "Service"}
              </Text>
              <Text
                style={{
                  color:
                    item.status === "confirmed"
                      ? "green"
                      : item.status === "pending"
                        ? "orange"
                        : "gray",
                  fontWeight: "600",
                }}
              >
                {item.status.toUpperCase()}
              </Text>
            </View>
            <Text style={{ color: "#666", marginBottom: 4 }}>
              with {item.other_party_name}
            </Text>
            <Text style={{ color: "#999" }}>
              {format(new Date(item.start_time), "MMM d, yyyy h:mm a")}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
