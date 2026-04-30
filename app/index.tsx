// import { useAuthStore } from "@/store/auth.store";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import * as SecureStore from "expo-secure-store";
// import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

export default function IndexScreen() {
    // const set = useAuthStore((s) => s);

    // useEffect(() => {
    //     const resetApp = async () => {
    //         try {
    //         await SecureStore.deleteItemAsync("access_token");
    //         await SecureStore.deleteItemAsync("refresh_token");
    //         await SecureStore.deleteItemAsync("onboarding_done");

    //         await AsyncStorage.clear();

    //         // Reset zustand manually
    //         set.token = null;
    //         set.hasCompletedOnboarding = false;
    //         set.isHydrated = true;

    //         console.log("Cleared storage and reset auth store");
    //         } catch (e) {
    //             console.error("Error resetting app:", e);
    //         }
    //     }

    //     resetApp();
    // }, []);

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: "#fff",
                justifyContent: "center",
                alignItems: "center",
            }}
        >
            <ActivityIndicator color="#000" size="large" />
        </View>
    );
}