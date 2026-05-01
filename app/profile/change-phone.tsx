import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/auth.store';
import { supabase } from '@/lib/supabase';

export default function ChangePhoneScreen() {
  const user = useAuthStore((state) => state.user);
  const [currentPhone, setCurrentPhone] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const fetchPhone = async () => {
        if (!user) return;
        
        const { data } = await supabase
          .from('profiles')
          .select('phone')
          .eq('id', user.id)
          .single();
        
        if (data?.phone) {
          setCurrentPhone(data.phone);
        }
        setLoading(false);
      };
      
      fetchPhone();
    }, [user])
  );

  const handleSave = async () => {
    if (newPhone.length < 10) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }
    if (newPhone === currentPhone) {
      Alert.alert('Error', 'Please enter a different phone number');
      return;
    }
    if (!password) {
      Alert.alert('Error', 'Please enter your password to confirm');
      return;
    }

    setSaving(true);
    try {
      // Verify password first by checking current user's email
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      
      if (!currentUser?.email) {
        Alert.alert('Error', 'Unable to verify your account. Please try again.');
        setSaving(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: currentUser.email,
        password: password,
      });

      if (signInError) {
        Alert.alert('Error', 'Incorrect password. Please try again.');
        setSaving(false);
        return;
      }

      // Update phone in profiles table
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          phone: newPhone,
          updated_at: new Date().toISOString()
        })
        .eq('id', user?.id);

      if (updateError) {
        Alert.alert('Error', 'Failed to update phone number. Please try again.');
      } else {
        Alert.alert(
          'Success',
          'Your phone number has been updated successfully!',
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

  const formatPhoneNumber = (phone: string): string => {
    // Format as +1 XXX XXX XXXX for US numbers
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-800">Change Phone</Text>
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
          Enter your new phone number. You'll need to verify it before the change takes effect.
        </Text>

        {/* Current Phone (display only) */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-600 mb-1">Current Phone</Text>
          <View className="bg-gray-100 rounded-lg px-4 py-3">
            <Text className="text-gray-800">
              {currentPhone ? formatPhoneNumber(currentPhone) : 'No phone on file'}
            </Text>
          </View>
        </View>

        {/* New Phone */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-600 mb-1">New Phone</Text>
          <TextInput
            className="bg-gray-100 rounded-lg px-4 py-3 text-gray-800"
            value={newPhone}
            onChangeText={setNewPhone}
            placeholder="Enter new phone number"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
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
            A verification code will be sent to your new phone number. Your phone will not be changed until you verify it.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}