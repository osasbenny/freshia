import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Search as SearchIcon } from "lucide-react-native";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Image } from "expo-image";

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["creatives", search],
    queryFn: async () => {
      const res = await fetch(
        `/_create/api/creatives?search=${encodeURIComponent(search)}`,
      );
      if (!res.ok) throw new Error("Failed to search");
      return res.json();
    },
    enabled: true, // Keep enabled to show initial list or debounce
  });

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", paddingTop: insets.top }}>
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", marginBottom: 20 }}>
          Search
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F3F4F6",
            borderRadius: 12,
            paddingHorizontal: 12,
            height: 50,
          }}
        >
          <SearchIcon size={20} color="#9CA3AF" />
          <TextInput
            style={{ flex: 1, marginLeft: 10, fontSize: 16 }}
            placeholder="Search creatives, services..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <FlatList
        data={data?.creatives || []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 16,
            }}
            onPress={() => router.push(`/creative/${item.id}`)}
          >
            <Image
              source={{
                uri: item.avatar_url || "https://via.placeholder.com/50",
              }}
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: "#eee",
              }}
            />
            <View style={{ marginLeft: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: "600" }}>
                {item.full_name}
              </Text>
              <Text style={{ color: "#666", fontSize: 14 }}>
                {item.role === "creative" ? "Creative" : "Client"}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
