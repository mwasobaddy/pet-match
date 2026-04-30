import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TermsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 py-4 border-b border-gray-200">
        <Pressable onPress={() => router.back()} className="mr-4">
          <MaterialIcons name="arrow-back-ios-new" size={24} color="#F59245" />
        </Pressable>
        <Text className="text-xl font-bold text-gray-800">Terms of Service</Text>
      </View>
      <ScrollView className="flex-1 px-6 py-6">
        <Text className="text-gray-700 leading-6">
          Terms of Service{'\n\n'}
          Last updated: {new Date().toLocaleDateString()}{'\n\n'}
          1. Acceptance of Terms{'\n'}
          By accessing and using Pet Match, you accept and agree to be bound by the terms and provision of this agreement.{'\n\n'}
          2. Use License{'\n'}
          Permission is granted to temporarily use Pet Match for personal, non-commercial transitory viewing only.{'\n\n'}
          3. Disclaimer{'\n'}
          The materials on Pet Match's website are provided on an 'as is' basis.{'\n\n'}
          4. Limitations{'\n'}
          In no event shall Pet Match be liable for any damages arising out of the use or inability to use the materials.{'\n\n'}
          5. Accuracy of Materials{'\n'}
          The materials appearing on Pet Match could include technical, typographical, or photographic errors.{'\n\n'}
          6. Links{'\n'}
          Pet Match has not reviewed all of the sites linked to its website and is not responsible for the contents of any such linked site.{'\n\n'}
          7. Modifications{'\n'}
          Pet Match may revise these terms of service at any time without notice.{'\n\n'}
          8. Governing Law{'\n'}
          These terms and conditions are governed by and construed in accordance with applicable laws.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}