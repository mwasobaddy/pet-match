import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function ChangeEmailScreen() {
  const [email, setEmail] = useState('john.doe@example.com');
  const [password, setPassword] = useState('');

  const handleSave = () => {
    if (!email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    if (!password) {
      Alert.alert('Error', 'Please enter your password to confirm');
      return;
    }
    
    Alert.alert('Success', 'Email updated successfully!');
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">Change Email</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text className="text-[#F59245] font-semibold">Save</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-1 p-4">
        <Text className="text-gray-600 mb-6">
          Enter your new email address. You'll need to verify it before the change takes effect.
        </Text>

        {/* Current Email (display only) */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-600 mb-1">Current Email</Text>
          <View className="bg-gray-100 rounded-lg px-4 py-3">
            <Text className="text-gray-500">john.doe@example.com</Text>
          </View>
        </View>

        {/* New Email */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-600 mb-1">New Email</Text>
          <TextInput
            className="bg-gray-100 rounded-lg px-4 py-3 text-gray-800"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter new email"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Password Confirmation */}
        <View className="mb-6">
          <Text className="text-sm font-medium text-gray-600 mb-1">Confirm Password</Text>
          <TextInput
            className="bg-gray-100 rounded-lg px-4 py-3 text-gray-800"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor="#999"
            secureTextEntry
          />
        </View>

        {/* Info */}
        <View className="bg-blue-50 rounded-lg p-4 flex-row items-start">
          <Ionicons name="information-circle" size={20} color="#3B82F6" />
          <Text className="ml-2 text-sm text-blue-700 flex-1">
            A verification link will be sent to your new email address. Your email will not be changed until you verify it.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}