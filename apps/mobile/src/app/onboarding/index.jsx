import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { useProfile } from "@/utils/useProfile";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUpload } from "@/utils/useUpload";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { createProfile } = useProfile();
  const [upload, { loading: uploading }] = useUpload();

  const [role, setRole] = useState("client");
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      const uploadResult = await upload({ reactNativeAsset: asset });
      if (uploadResult.url) {
        setAvatarUrl(uploadResult.url);
      }
    }
  };

  const handleSubmit = async () => {
    if (!fullName) return alert("Please enter your full name");

    setSubmitting(true);
    try {
      await createProfile.mutateAsync({
        role,
        full_name: fullName,
        bio,
        location,
        avatar_url: avatarUrl,
      });
      router.replace("/(tabs)/profile");
    } catch (e) {
      alert("Failed to create profile");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#fff" }}
      contentContainerStyle={{ padding: 20, paddingTop: insets.top + 20 }}
    >
      <Text style={{ fontSize: 32, fontWeight: "800", marginBottom: 8 }}>
        Welcome
      </Text>
      <Text style={{ fontSize: 16, color: "#666", marginBottom: 30 }}>
        Create your profile to get started.
      </Text>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: "600", marginBottom: 8 }}>
          I am a...
        </Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <TouchableOpacity
            onPress={() => setRole("client")}
            style={{
              flex: 1,
              padding: 16,
              borderRadius: 12,
              backgroundColor: role === "client" ? "#000" : "#f0f0f0",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: role === "client" ? "#fff" : "#000",
                fontWeight: "600",
              }}
            >
              Client
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setRole("creative")}
            style={{
              flex: 1,
              padding: 16,
              borderRadius: 12,
              backgroundColor: role === "creative" ? "#000" : "#f0f0f0",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: role === "creative" ? "#fff" : "#000",
                fontWeight: "600",
              }}
            >
              Creative
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        onPress={pickImage}
        style={{ alignSelf: "center", marginBottom: 20 }}
      >
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            style={{ width: 100, height: 100, borderRadius: 50 }}
          />
        ) : (
          <View
            style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: "#f0f0f0",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "#999" }}>Add Photo</Text>
          </View>
        )}
      </TouchableOpacity>
      {uploading && (
        <Text style={{ textAlign: "center", marginBottom: 10 }}>
          Uploading...
        </Text>
      )}

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 14, color: "#666", marginBottom: 6 }}>
          Full Name
        </Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          style={{
            backgroundColor: "#f9f9f9",
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#eee",
          }}
          placeholder="John Doe"
        />
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 14, color: "#666", marginBottom: 6 }}>
          Location
        </Text>
        <TextInput
          value={location}
          onChangeText={setLocation}
          style={{
            backgroundColor: "#f9f9f9",
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#eee",
          }}
          placeholder="New York, NY"
        />
      </View>

      <View style={{ marginBottom: 30 }}>
        <Text style={{ fontSize: 14, color: "#666", marginBottom: 6 }}>
          Bio
        </Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={4}
          style={{
            backgroundColor: "#f9f9f9",
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#eee",
            height: 100,
            textAlignVertical: "top",
          }}
          placeholder="Tell us about yourself..."
        />
      </View>

      <TouchableOpacity
        onPress={handleSubmit}
        disabled={submitting || uploading}
        style={{
          backgroundColor: "#D4AF37",
          padding: 18,
          borderRadius: 12,
          alignItems: "center",
        }}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            Create Profile
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}
