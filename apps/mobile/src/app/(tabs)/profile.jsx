import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useProfile } from "@/utils/useProfile";
import { useAuth } from "@/utils/auth/useAuth";
import { useRouter } from "expo-router";
import { Settings, LogOut, Edit } from "lucide-react-native";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, isLoading } = useProfile();
  const { signOut, token, signIn } = useAuth();
  const router = useRouter();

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
          Sign in to view your profile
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

  if (!profile) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <Text style={{ fontSize: 18, marginBottom: 20, textAlign: "center" }}>
          You haven't created a profile yet.
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/onboarding")}
          style={{
            backgroundColor: "#000",
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>
            Create Profile
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#fff" }}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Header */}
      <View style={{ height: 200, backgroundColor: "#000" }}>
        {/* Banner or just black background */}
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: -50 }}>
        <Image
          source={{
            uri: profile.avatar_url || "https://via.placeholder.com/100",
          }}
          style={{
            width: 100,
            height: 100,
            borderRadius: 50,
            borderWidth: 4,
            borderColor: "#fff",
          }}
        />

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginTop: 12,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: "bold" }}>
              {profile.full_name}
            </Text>
            <Text style={{ color: "#666", fontSize: 16 }}>
              {profile.role === "creative" ? "Creative" : "Client"}
            </Text>
            <Text style={{ color: "#666", fontSize: 14, marginTop: 4 }}>
              {profile.location}
            </Text>
          </View>
          <TouchableOpacity onPress={() => signOut()} style={{ padding: 8 }}>
            <LogOut color="red" size={24} />
          </TouchableOpacity>
        </View>

        <View style={{ marginTop: 20 }}>
          <Text style={{ fontSize: 16, lineHeight: 24, color: "#333" }}>
            {profile.bio || "No bio yet."}
          </Text>
        </View>

        {profile.role === "creative" && (
          <View style={{ marginTop: 30 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <Text style={{ fontSize: 20, fontWeight: "bold" }}>Services</Text>
              <TouchableOpacity>
                <Text style={{ color: "#D4AF37", fontWeight: "600" }}>
                  Manage
                </Text>
              </TouchableOpacity>
            </View>
            {/* List services here if available in profile object, otherwise fetch separately */}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
