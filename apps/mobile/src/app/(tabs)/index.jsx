import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Star, MapPin } from "lucide-react-native";

export default function MarketplaceScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ["creatives"],
    queryFn: async () => {
      const res = await fetch("/_create/api/creatives");
      if (!res.ok) throw new Error("Failed to fetch creatives");
      return res.json();
    },
  });

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={{
        marginBottom: 24,
        backgroundColor: "white",
        borderRadius: 12,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
      }}
      onPress={() => router.push(`/creative/${item.id}`)}
    >
      {item.portfolio && item.portfolio.length > 0 ? (
        <Image
          source={{ uri: item.portfolio[0].media_url }}
          style={{ width: "100%", height: 200 }}
          contentFit="cover"
        />
      ) : (
        <View
          style={{
            width: "100%",
            height: 200,
            backgroundColor: "#f0f0f0",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "#999" }}>No Portfolio Image</Text>
        </View>
      )}

      <View style={{ padding: 16 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: "bold" }}>
            {item.full_name}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Star size={16} color="#D4AF37" fill="#D4AF37" />
            <Text style={{ marginLeft: 4, fontWeight: "600" }}>
              {item.rating_avg || "New"}
            </Text>
          </View>
        </View>

        <Text numberOfLines={2} style={{ color: "#666", marginBottom: 8 }}>
          {item.bio}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <MapPin size={14} color="#999" />
          <Text style={{ color: "#999", marginLeft: 4, fontSize: 12 }}>
            {item.location || "Remote"}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#D4AF37" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Error loading creatives</Text>
      </View>
    );
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: "#F9FAFB", paddingTop: insets.top }}
    >
      <View style={{ paddingHorizontal: 20, paddingBottom: 10 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: "#111" }}>
          Discover
        </Text>
        <Text style={{ fontSize: 16, color: "#666" }}>
          Find the best creatives for your next project
        </Text>
      </View>

      <FlatList
        data={data?.creatives || []}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
