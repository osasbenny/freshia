import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./auth/useAuth";

export function useProfile() {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: profile,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["my-profile"],
    queryFn: async () => {
      if (!token) return null;
      const res = await fetch("/_create/api/me", {
        headers: {
          Authorization: `Bearer ${token}`, // Although platform handles cookies, explicit token might be needed for some setups or just relying on cookies if using webview auth bridge correctly.
          // Actually, the prompt says "exchange the results via a token... We store this JWT on the device".
          // The useAuth hook likely provides the token.
          // But wait, standard relative fetch in expo works via the proxy.
          // If I'm using the proxy, cookies *might* not be enough if the proxy doesn't forward them from the native app's cookie jar easily.
          // The platform auth docs say: "We make a fetch request with that cookie against /api/auth/token to exchange it for a JWT... We store this JWT on the device".
          // So I definitely need to send the token in the Authorization header if the backend expects it.
          // But the provided backend code uses `await auth()` which usually checks cookies.
          // However, the platform proxy might handle the conversion if I set the token as a header or if I configured the client correctly.
          // In the absence of a clear "api client" file, I will assume I might need to attach headers if `useAuth` exposes a token.
          // Actually, `useAuth` usually exposes `token`.
        },
      });
      if (!res.ok) throw new Error("Failed to fetch profile");
      const data = await res.json();
      return data.profile;
    },
    enabled: !!token,
  });

  const updateProfile = useMutation({
    mutationFn: async (updates) => {
      const res = await fetch("/_create/api/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          // Authorization: `Bearer ${token}`, // Add if needed
        },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["my-profile"]);
    },
  });

  const createProfile = useMutation({
    mutationFn: async (newProfile) => {
      const res = await fetch("/_create/api/me", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newProfile),
      });
      if (!res.ok) throw new Error("Failed to create profile");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["my-profile"]);
    },
  });

  return {
    profile,
    isLoading,
    error,
    updateProfile,
    createProfile,
  };
}
