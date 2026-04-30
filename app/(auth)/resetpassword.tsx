import { Button } from '@/components/ui/button';
import Input from '@/components/ui/input';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ResetPasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const isValid = password.length >= 6 && password === confirmPassword;

  const handleSubmit = async () => {
    if (isValid) {
      setLoading(true);
      // TODO: call password reset API
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoading(false);
      // router.replace('/(auth)/login');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FFFFFF]">
      <View className="flex-1 justify-start px-8">
        <View className="flex-1 justify-center">
          <View className="my-8">
            <View className="flex-row items-center gap-2 mb-6">
              <MaterialCommunityIcons name="shield-refresh" size={16} color="white" />
              <Text className="text-[#F59245] text-[32px] font-bold text-center">
                Reset Password
              </Text>
            </View>

            <Text className="text-gray-700 text-lg mb-6 font-bold">
              Create a new password and confirm it to reset your password.
            </Text>

            <View className="flex flex-row gap-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <Input
                  key={i}
                  label={i === 0 ? 'New Password' : 'Confirm Password'}
                  value={i === 0 ? password : confirmPassword}
                  onChangeText={(text) => {
                    if (i === 0) setPassword(text);
                    else setConfirmPassword(text);
                  }}
                  placeholder={i === 0 ? 'Enter new password' : 'Confirm new password'}
                  secureTextEntry={i === 0}
                />
              ))}
            </View>

            <Button
              icon={<MaterialCommunityIcons name="checkmark-circle" size={16} color="white" />}
              label="Submit"
              loading={loading}
              disabled={!isValid}
              onPress={handleSubmit}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}