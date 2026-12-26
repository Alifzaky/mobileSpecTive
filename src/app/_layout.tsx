import "react-native-url-polyfill/auto";

import { Pressable, Text } from "react-native";
import { Stack, useRouter } from "expo-router";

export default function RootLayout() {
  const router = useRouter();

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Spective",
          headerShown: true,
          headerRight: () => (
            <Pressable
              onPress={() => router.push("/modal")}
              accessibilityRole="button"
              accessibilityLabel="Buka demo Expo Router"
              style={{ paddingHorizontal: 8, paddingVertical: 6 }}
            >
              <Text style={{ color: "#0284c7", fontWeight: "600" }}>
                Demo Router
              </Text>
            </Pressable>
          ),
        }}
      />

      <Stack.Screen
        name="modal"
        options={{
          title: "Router Demo",
          presentation: "modal",
        }}
      />
    </Stack>
  );
}