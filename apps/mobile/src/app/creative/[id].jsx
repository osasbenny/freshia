import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Star, Clock, ChevronLeft, Check } from "lucide-react-native";
import { useAuth } from "@/utils/auth/useAuth";
import { useState } from "react";

export default function CreativeDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { token, signIn } = useAuth();
  const [selectedService, setSelectedService] = useState(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["creative", id],
    queryFn: async () => {
      const res = await fetch(`/_create/api/creatives/${id}`);
      if (!res.ok) throw new Error("Failed to fetch creative");
      return res.json();
    },
  });

  const createBooking = useMutation({
    mutationFn: async () => {
      if (!selectedService) return;

      // Simple logic: book for tomorrow at 10am for now as a placeholder
      // In a real app, show a calendar picker
      const startTime = new Date();
      startTime.setDate(startTime.getDate() + 1);
      startTime.setHours(10, 0, 0, 0);

      const endTime = new Date(startTime);
      endTime.setMinutes(
        endTime.getMinutes() + selectedService.duration_minutes,
      );

      const res = await fetch("/_create/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          creative_id: id,
          service_id: selectedService.id,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          total_price: selectedService.price,
          deposit_amount: selectedService.price * 0.5, // 50% deposit
        }),
      });

      if (!res.ok) throw new Error("Failed to book");
      return res.json();
    },
    onSuccess: (data) => {
      Alert.alert("Success", "Booking request sent!", [
        { text: "OK", onPress: () => router.push("/(tabs)/bookings") },
      ]);
    },
    onError: () => {
      Alert.alert("Error", "Failed to create booking");
    },
  });

  const handleBook = () => {
    if (!token) {
      Alert.alert("Sign In Required", "Please sign in to book this service", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign In", onPress: () => signIn() },
      ]);
      return;
    }
    if (!selectedService) {
      Alert.alert("Select Service", "Please select a service to book");
      return;
    }

    Alert.alert(
      "Confirm Booking",
      `Book ${selectedService.name} for $${selectedService.price}?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Book", onPress: () => createBooking.mutate() },
      ],
    );
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#D4AF37" />
      </View>
    );
  }

  if (!data || !data.profile) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Creative not found</Text>
      </View>
    );
  }

  const { profile } = data;

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero Image */}
        <View>
          {profile.portfolio && profile.portfolio.length > 0 ? (
            <Image
              source={{ uri: profile.portfolio[0].media_url }}
              style={{ width: "100%", height: 300 }}
              contentFit="cover"
            />
          ) : (
            <View
              style={{ width: "100%", height: 300, backgroundColor: "#eee" }}
            />
          )}
          <TouchableOpacity
            style={{
              position: "absolute",
              top: insets.top + 10,
              left: 20,
              backgroundColor: "rgba(0,0,0,0.5)",
              padding: 8,
              borderRadius: 20,
            }}
            onPress={() => router.back()}
          >
            <ChevronLeft color="#fff" size={24} />
          </TouchableOpacity>
        </View>

        <View style={{ padding: 20 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 28, fontWeight: "bold" }}>
              {profile.full_name}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#FFFBF0",
                padding: 6,
                borderRadius: 8,
              }}
            >
              <Star size={16} color="#D4AF37" fill="#D4AF37" />
              <Text
                style={{ marginLeft: 4, fontWeight: "bold", color: "#D4AF37" }}
              >
                {profile.rating_avg || "5.0"}
              </Text>
            </View>
          </View>

          <Text style={{ color: "#666", marginTop: 8, fontSize: 16 }}>
            {profile.location}
          </Text>
          <Text
            style={{
              marginTop: 16,
              fontSize: 16,
              lineHeight: 24,
              color: "#333",
            }}
          >
            {profile.bio}
          </Text>

          {/* Services */}
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              marginTop: 30,
              marginBottom: 16,
            }}
          >
            Services
          </Text>
          {profile.services &&
            profile.services.map((service) => (
              <TouchableOpacity
                key={service.id}
                onPress={() => setSelectedService(service)}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor:
                    selectedService?.id === service.id ? "#D4AF37" : "#eee",
                  marginBottom: 12,
                  backgroundColor:
                    selectedService?.id === service.id ? "#FFFBF0" : "#fff",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                    {service.name}
                  </Text>
                  <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                    ${service.price}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: 6,
                  }}
                >
                  <Clock size={14} color="#666" />
                  <Text style={{ color: "#666", marginLeft: 4 }}>
                    {service.duration_minutes} mins
                  </Text>
                </View>
                {service.description && (
                  <Text style={{ color: "#666", marginTop: 8 }}>
                    {service.description}
                  </Text>
                )}
              </TouchableOpacity>
            ))}

          {/* Portfolio Grid */}
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              marginTop: 30,
              marginBottom: 16,
            }}
          >
            Portfolio
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {profile.portfolio &&
              profile.portfolio.map((item, index) => (
                <Image
                  key={item.id}
                  source={{ uri: item.media_url }}
                  style={{ width: "31%", aspectRatio: 1, borderRadius: 8 }}
                />
              ))}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Button */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: 20,
          paddingBottom: insets.bottom + 20,
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderColor: "#eee",
        }}
      >
        <TouchableOpacity
          onPress={handleBook}
          disabled={createBooking.isLoading}
          style={{
            backgroundColor: "#000",
            padding: 18,
            borderRadius: 12,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
          }}
        >
          {createBooking.isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 18 }}>
                {selectedService
                  ? `Book for $${selectedService.price}`
                  : "Select a Service"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
