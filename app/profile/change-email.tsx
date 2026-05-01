import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useState, useCallback } from 'react';
import {
  Alert,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/auth.store';
import { supabase } from '@/lib/supabase';

export default function ChangeEmailScreen() {
  const user = useAuthStore((state) => state.user);
  const [currentEmail, setCurrentEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (user?.email) {
        setCurrentEmail(user.email);
      }
      setLoading(false);
    }, [user])
  );

  const handleSave = async () => {
    if (!newEmail.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    if (newEmail === currentEmail) {
      Alert.alert('Error', 'Please enter a different email address');
      return;
    }
    if (!password) {
      Alert.alert('Error', 'Please enter your password to confirm');
      return;
    }

    setSaving(true);
    try {
      // Verify password first
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: currentEmail,
        password: password,
      });

      if (signInError) {
        Alert.alert('Error', 'Incorrect password. Please try again.');
        setSaving(false);
        return;
      }

      // Update email - Supabase will require email confirmation
      const { error: updateError } = await supabase.auth.updateUser({
        email: newEmail,
      });

      if (updateError) {
        Alert.alert('Error', updateError.message);
      } else {
        Alert.alert(
          'Verification Sent',
          'A verification link has been sent to your new email address. Your email will not be changed until you verify it.',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#F59245" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">Change Email</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator size="small" color="#F59245" />
          ) : (
            <Text className="text-[#F59245] font-semibold">Save</Text>
          )}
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
            <Text className="text-gray-800">{currentEmail || 'No email on file'}</Text>
          </View>
        </View>

        {/* New Email */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-600 mb-1">New Email</Text>
          <TextInput
            className="bg-gray-100 rounded-lg px-4 py-3 text-gray-800"
            value={newEmail}
            onChangeText={setNewEmail}
            placeholder="Enter new email"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Password Confirmation */}
        <View className="mb-6">
          <Text className="text-sm font-medium text-gray-600 mb-1">Confirm Password</Text>
          <View className="relative">
            <TextInput
              className="bg-gray-100 rounded-lg px-4 py-3 text-gray-800 pr-12"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#999"
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity 
              className="absolute right-3 top-1/2 -translate-y-1/2"
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons 
                name={showPassword ? "eye-off" : "eye"} 
                size={20} 
                color="#666" 
              />
            </TouchableOpacity>
          </View>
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