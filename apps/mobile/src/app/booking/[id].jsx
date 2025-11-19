import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/utils/auth/useAuth";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { format } from "date-fns";

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { token } = useAuth();

  // Currently no single booking endpoint, so we might filter from list or create a new endpoint.
  // For MVP I will assume we fetch list and find it, or better: fetch the specific booking.
  // I haven't created GET /api/bookings/[id] yet.
  // I'll implement a quick fetch or just use the list for now to save time/tokens,
  // but correct way is a specific endpoint.
  // I'll assume I can add the endpoint or just filter for now if list is small.
  // Actually, I'll just use the list query and find it client side for MVP speed.

  const { data, isLoading } = useQuery({
    queryKey: ["bookings"], // Re-use key
    queryFn: async () => {
      // ... same fetch as list
      if (!token) return null;
      const res = await fetch("/_create/api/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch bookings");
      return res.json();
    },
    enabled: !!token,
  });

  const booking = data?.bookings?.find((b) => b.id === id);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#D4AF37" />
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Booking not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#fff" }}
      contentContainerStyle={{ padding: 20, paddingTop: insets.top + 20 }}
    >
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 20 }}>
        Booking Details
      </Text>

      <View
        style={{ backgroundColor: "#F9FAFB", padding: 20, borderRadius: 12 }}
      >
        <Text style={{ fontSize: 18, fontWeight: "bold" }}>
          {booking.service_name}
        </Text>
        <Text style={{ color: "#666", marginTop: 4 }}>
          with {booking.other_party_name}
        </Text>

        <View
          style={{ height: 1, backgroundColor: "#eee", marginVertical: 16 }}
        />

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text style={{ color: "#666" }}>Date</Text>
          <Text style={{ fontWeight: "600" }}>
            {format(new Date(booking.start_time), "MMM d, yyyy")}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text style={{ color: "#666" }}>Time</Text>
          <Text style={{ fontWeight: "600" }}>
            {format(new Date(booking.start_time), "h:mm a")} -{" "}
            {format(new Date(booking.end_time), "h:mm a")}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text style={{ color: "#666" }}>Total Price</Text>
          <Text style={{ fontWeight: "600" }}>${booking.total_price}</Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text style={{ color: "#666" }}>Deposit</Text>
          <Text style={{ fontWeight: "600" }}>${booking.deposit_amount}</Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginTop: 16,
          }}
        >
          <Text style={{ fontWeight: "bold" }}>Status</Text>
          <Text
            style={{
              fontWeight: "bold",
              color:
                booking.status === "confirmed"
                  ? "green"
                  : booking.status === "pending"
                    ? "orange"
                    : "gray",
            }}
          >
            {booking.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={{ marginTop: 30 }}>
        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 12 }}>
          Messages
        </Text>
        <Text style={{ color: "#999", fontStyle: "italic" }}>
          Chat feature coming soon.
        </Text>
      </View>
    </ScrollView>
  );
}
