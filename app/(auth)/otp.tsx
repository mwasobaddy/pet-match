import { Button } from '@/components/ui/button';
import InputOTP from '@/components/ui/input-otp';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';

export default function OTPScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [otp, setOtp] = useState('');
  const [isValid, setIsValid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsValid(otp.length === 6);
  }, [otp]);

  const handleSubmit = async () => {
    if (otp.length !== 6) return;
    
    setLoading(true);
    setError('');

    try {
      // Verify OTP from database
      const { data, error: verifyError } = await supabase
        .from('password_resets')
        .select('*')
        .eq('email', email?.toLowerCase())
        .eq('otp', otp)
        .eq('used', false)
        .gte('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (verifyError || !data) {
        setError('Invalid or expired OTP. Please try again.');
        setLoading(false);
        return;
      }

      // Mark OTP as used
      await supabase
        .from('password_resets')
        .update({ used: true })
        .eq('id', data.id);

      // Navigate to reset password
      router.replace(`/(auth)/resetpassword?email=${encodeURIComponent(email || '')}`);
      
    } catch (err) {
      console.error('Error verifying OTP:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    setError('');

    try {
      // Generate new OTP
      const newOTP = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Store new OTP
      const { error: insertError } = await supabase
        .from('password_resets')
        .insert({
          email: email?.toLowerCase(),
          otp: newOTP,
        });

      if (insertError) {
        Alert.alert("Error", "Failed to resend OTP. Please try again.");
      } else {
        Alert.alert(
          "OTP Resent!", 
          `Your new OTP is: ${newOTP}\n\n(In production, this would be sent to your email)`
        );
        setOtp('');
      }
    } catch (err) {
      console.error('Error resending OTP:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-start px-8">
        <View className="flex-1 justify-center">
          <Pressable onPress={() => router.push('/(auth)/forgotpassword')}>
            <MaterialCommunityIcons name="arrow-back-ios-new" size={30} color="#F59245" className="font-black" />
          </Pressable>

          <View className="my-8">
            <View className="flex-row items-center gap-2 mb-6">
              <MaterialCommunityIcons name="shield-refresh" size={16} color="white" />
              <Text className="text-[#F59245] text-[32px] font-bold text-center">
                Enter OTP
              </Text>
            </View>

            <Text className="text-gray-700 text-lg mb-2 font-bold">
              Enter the 6-digit code sent to your email
            </Text>
            
            {email && (
              <Text className="text-gray-500 text-sm mb-6">
                {email}
              </Text>
            )}

            <InputOTP
              onChange={setOtp}
              value={otp}
              length={6}
            />

            {error && (
              <Text className="text-red-500 text-sm mt-2">{error}</Text>
            )}

            <View className="mt-6">
              <Button
                icon={<MaterialCommunityIcons name="checkmark-circle" size={16} color="white" />}
                label="Submit OTP"
                loading={loading}
                disabled={!isValid}
                onPress={handleSubmit}
              />
            </View>

            <View className="mt-4 flex-row justify-center">
              <Text className="text-gray-500">Didn't receive the code? </Text>
              <Pressable onPress={handleResend} disabled={loading}>
                <Text className="text-[#F59245] font-semibold">Resend</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}