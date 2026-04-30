import { useColorScheme } from "@/hooks/use-color-scheme";
import { Stack } from "expo-router";

export default function OnboardingLayout() {
	const colorScheme = useColorScheme();
	return (
	<Stack screenOptions={{ 
		headerShown: false,
		contentStyle: { backgroundColor: '#FFFFFF' },
		animation: 'slide_from_right',
	}}>
		<Stack.Screen name="name" />
		<Stack.Screen name="mobile" />
		<Stack.Screen name="password" />
		<Stack.Screen name="pet-type" />
		<Stack.Screen name="pet-name" />
		<Stack.Screen name="pet-details" />
		<Stack.Screen name="pet-photos" />
	</Stack>
	);
}