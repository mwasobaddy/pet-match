import { useColorScheme } from "@/hooks/use-color-scheme";
import { Stack } from "expo-router";

export default function AuthLayout() {
  const colorScheme = useColorScheme();
  return (
    <Stack screenOptions={{ 
        headerShown: false,
        contentStyle: { backgroundColor: colorScheme === 'dark' ? '#e36222' : '#f27130', },
        animation: 'slide_from_right',
    }}>
    </Stack>
  );
}