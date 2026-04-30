import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PrivacyScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 py-4 border-b border-gray-200">
        <Pressable onPress={() => router.back()} className="mr-4">
          <MaterialIcons name="arrow-back-ios-new" size={24} color="#F59245" />
        </Pressable>
        <Text className="text-xl font-bold text-gray-800">Privacy Policy</Text>
      </View>
      <ScrollView className="flex-1 px-6 py-6">
        <Text className="text-gray-700 leading-6">
          Privacy Policy{'\n\n'}
          Last updated: {new Date().toLocaleDateString()}{'\n\n'}
          1. Information We Collect{'\n'}
          We collect information you provide directly to us, including your name, email, phone number, and pet information.{'\n\n'}
          2. How We Use Information{'\n'}
          We use the information we collect to provide, maintain, and improve our services and to communicate with you.{'\n\n'}
          3. Information Sharing{'\n'}
          We do not share your personal information with third parties except as described in this privacy policy.{'\n\n'}
          4. Data Security{'\n'}
          We take reasonable measures to help protect your personal information from unauthorized access, use, or disclosure.{'\n\n'}
          5. Your Choices{'\n'}
          You may access, update, or delete your personal information at any time by contacting us.{'\n\n'}
          6. Children's Privacy{'\n'}
          Our service is not intended for children under 13 years of age.{'\n\n'}
          7. Changes to Privacy Policy{'\n'}
          We may update our privacy policy from time to time. We will notify you of any changes by posting the new policy on this page.{'\n\n'}
          8. Contact Us{'\n'}
          If you have any questions about this privacy policy, please contact us through the app.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}