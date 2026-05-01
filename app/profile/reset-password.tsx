import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { validatePassword, getPasswordStrength, getStrengthColor, getStrengthLabel } from '@/utils/password';

export default function ResetPasswordScreen() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const newPasswordValidation = validatePassword(newPassword);
  const strength = getPasswordStrength(newPassword);

  const isValid = 
    currentPassword.length >= 8 && 
    newPasswordValidation.isValid && 
    newPassword === confirmPassword;

  const handleSubmit = async () => {
    if (!isValid) return;

    setLoading(true);
    try {
      // First, verify the current password by trying to sign in
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user?.email) {
        Alert.alert('Error', 'Unable to verify your account. Please try again.');
        setLoading(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        Alert.alert('Error', 'Current password is incorrect. Please try again.');
        setLoading(false);
        return;
      }

      // Update the password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        Alert.alert('Error', 'Failed to update password. Please try again.');
      } else {
        Alert.alert('Success', 'Your password has been updated successfully!', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-6">
        {/* Header */}
        <View className="flex-row items-center mb-6">
          <Pressable onPress={() => router.back()} className="mr-4">
            <MaterialCommunityIcons name="arrow-left" size={24} color="#666" />
          </Pressable>
          <Text className="text-2xl font-bold text-gray-800">
            Change Password
          </Text>
        </View>

        {/* Description */}
        <Text className="text-gray-600 mb-6">
          Enter your current password and create a new one to secure your account.
        </Text>

        {/* Current Password */}
        <View className="mb-4">
          <Input
            label="Current Password"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Enter current password"
            secureTextEntry={!showCurrentPassword}
            rightIcon={
              <Pressable onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                <MaterialIcons 
                  name={showCurrentPassword ? "visibility-off" : "visibility"} 
                  size={24} 
                  color="#666" 
                />
              </Pressable>
            }
          />
        </View>

        {/* New Password */}
        <View className="mb-2">
          <Input
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Create a strong password"
            secureTextEntry={!showNewPassword}
            rightIcon={
              <Pressable onPress={() => setShowNewPassword(!showNewPassword)}>
                <MaterialIcons 
                  name={showNewPassword ? "visibility-off" : "visibility"} 
                  size={24} 
                  color="#666" 
                />
              </Pressable>
            }
          />
          
          {/* Password Strength Indicator */}
          {newPassword.length > 0 && (
            <View className="mt-2">
              <View className="flex-row items-center mb-1">
                <View className="flex-1 h-1.5 bg-gray-200 rounded-full mr-2">
                  <View 
                    className="h-full rounded-full" 
                    style={{ 
                      width: strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%',
                      backgroundColor: getStrengthColor(strength)
                    }} 
                  />
                </View>
                <Text 
                  className="text-xs font-medium"
                  style={{ color: getStrengthColor(strength) }}
                >
                  {getStrengthLabel(strength)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Password Requirements */}
        {newPassword.length > 0 && !newPasswordValidation.isValid && (
          <View className="bg-gray-50 p-3 rounded-lg mb-4">
            <Text className="text-xs text-gray-500 font-medium mb-1">Password must have:</Text>
            {newPasswordValidation.errors.map((err, idx) => (
              <Text key={idx} className="text-xs text-red-500">• {err}</Text>
            ))}
          </View>
        )}

        {/* Confirm Password */}
        <View className="mb-2">
          <Input
            label="Confirm New Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password"
            secureTextEntry={!showConfirmPassword}
            rightIcon={
              <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <MaterialIcons 
                  name={showConfirmPassword ? "visibility-off" : "visibility"} 
                  size={24} 
                  color="#666" 
                />
              </Pressable>
            }
          />
        </View>

        {/* Match indicator */}
        {confirmPassword.length > 0 && (
          <View className="flex-row items-center mb-4">
            <MaterialCommunityIcons 
              name={newPassword === confirmPassword ? "check-circle" : "close-circle"} 
              size={16} 
              color={newPassword === confirmPassword ? "#22C55E" : "#EF4444"} 
            />
            <Text className={`ml-2 text-sm ${newPassword === confirmPassword ? 'text-green-600' : 'text-red-500'}`}>
              {newPassword === confirmPassword ? 'Passwords match' : 'Passwords do not match'}
            </Text>
          </View>
        )}
      </View>

      {/* Submit Button */}
      <View className="px-6 pb-6">
        <Button
          icon={<MaterialCommunityIcons name="shield-check" size={16} color="white" />}
          label={loading ? "" : "Update Password"}
          loading={loading}
          disabled={!isValid || loading}
          onPress={handleSubmit}
        />
      </View>
    </SafeAreaView>
  );
}