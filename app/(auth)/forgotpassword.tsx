import React, { useState } from "react";
import { Image, Pressable, Text, View, Alert, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { Button } from "@/components/ui/button";
import Input from "@/components/ui/input";
import { supabase } from "@/lib/supabase";

import Logo from "@/assets/images/logo-orange.png";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const isValid = email.trim().length > 0 && email.includes("@");

  const handleSendResetEmail = async () => {
    if (!isValid) {
      setError("Please enter a valid email address");
      return;
    }
    
    setLoading(true);
    setError("");

    try {
      // Use Supabase's built-in password reset
      const { data, error: resetError } = await supabase.auth.resetPasswordForEmail(email.toLowerCase().trim(), {
        redirectTo: 'petmatch://reset-password', // Custom URL scheme
      });

      if (resetError) {
        console.error('Reset password error:', resetError);
        setError(resetError.message || "Failed to send reset email");
        setLoading(false);
        return;
      }

      // Show success message
      Alert.alert(
        "Reset Email Sent!",
        `We've sent a password reset link to ${email}\n\nCheck your email and click the link to reset your password.\n\nIn development, you can also use the magic link below.`,
        [
          {
            text: "Use Magic Link (Dev)",
            onPress: () => {
              // For development/testing, show the magic link
              Alert.alert(
                "Development Mode",
                "In production, check your email for the reset link.\n\nThe redirect URL is configured in Supabase Dashboard → Authentication → URL Configuration",
                [
                  { text: "OK" }
                ]
              );
            }
          },
          {
            text: "OK",
            onPress: () => {
              setSent(true);
            }
          }
        ]
      );
      
      setLoading(false);
    } catch (err: any) {
      console.error('Error:', err);
      setError(err.message || "An unexpected error occurred");
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-start px-8">
        <View className="justify-center">
          <View className='flex-row gap-2 items-center my-2 mb-6'>
            <Pressable onPress={() => {router.push("/(auth)/signin")}}>
              <MaterialIcons name="arrow-back-ios-new" size={30} color="#F59245" className='font-black' />
            </Pressable>

            <View>
              <Text className="text-[#F59245] text-[32px] font-bold text-center">
                Forgot Password
              </Text>
            </View>
          </View>

          <View className="h-[200px] w-[200px] mb-10 self-center">
            <Image
              source={Logo}
              className="h-full w-full"
              resizeMode={"contain"}
            />
          </View>
        </View>

        <View>
          <Text className="text-gray-700 text-lg mb-6 font-bold">
            Enter your email address and we'll send you a secure link to reset your password.
          </Text>
        </View>

        <View className="mb-5">
          <Input
            label="Email"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setError("");
            }}
            placeholder="furever@gmail.com"
            error={error}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View className="my-4">
          <Button
            icon={<MaterialCommunityIcons name="email-send" size={16} color="white" />}
            label={loading ? "" : "Send Reset Link"}
            loading={loading}
            disabled={!isValid}
            onPress={handleSendResetEmail}
          />
        </View>

        {/* Info Box */}
        <View className="bg-blue-50 p-4 rounded-lg mt-4">
          <Text className="text-sm text-blue-800">
            💡 Tip: Make sure to check your spam folder if you don't receive the email within a few minutes.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}