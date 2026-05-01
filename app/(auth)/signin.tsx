import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/button";
import Input from "@/components/ui/input";
import { useAuthStore } from "@/store/auth.store";

import Logo from "@/assets/images/logo-orange.png";
import Entypo from "@expo/vector-icons/build/Entypo";
import SimpleLineIcons from "@expo/vector-icons/build/SimpleLineIcons";
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

export default function SigninScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const { signInWithEmail, loading } = useAuthStore();

  const isValid = email.trim().length > 0 && password.trim().length >= 8;

  const handleSignIn = async () => {
    if (!isValid) return;
    
    setError("");
    const { error: authError } = await signInWithEmail(email, password);
    
    if (authError) {
      setError(authError.message);
    } else {
      // Navigate to explore tab - NavigationGuard will check and redirect if needed
      router.replace("/(tabs)/explore");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 justify-start px-8">
        <View className="justify-center">
          <View className='flex-row gap-2 items-center my-2 mb-6'>
            <Pressable onPress={() => router.push("/welcome")}>
              <MaterialIcons name="arrow-back-ios-new" size={30} color="#F59245" className='font-black' />
            </Pressable>

            <View>
              <Text className="text-[#F59245] text-[32px] font-bold text-center">
                Welcome back
              </Text>
            </View>
          </View>

          <View className="h-[200px] w-[200px] mb-10 self-center">
            <Image source={Logo} className="h-full w-full" resizeMode={"contain"} />
          </View>
        </View>

        {/* Continue with Google */}
        <View className="mb-4">
          <Button
            icon={<SimpleLineIcons name="social-google" size={16} color="white" />}
            label="Continue with Google"
            variant="secondary"
            onPress={() => {
              Alert.alert("Coming Soon", "Google sign-in will be available soon!");
            }}
          />
        </View>

        <View className="relative">
          <View className="border-b border-[#F59245] my-4" />
          <Text className="text-center text-gray-500 mb-4 absolute bg-white top-1 left-[45%] px-4">or</Text>
        </View>

{/* Email Input */}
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
 
{/* Password Input */}
  <View className="mb-2">
  <Input
    label="Password"
    value={password}
    onChangeText={(text) => {
      setPassword(text);
      setError("");
    }}
    placeholder="Enter your password"
    secureTextEntry={!showPassword}
    rightIcon={
      <Pressable onPress={() => setShowPassword(!showPassword)}>
        <MaterialIcons 
          name={showPassword ? "visibility-off" : "visibility"} 
          size={24} 
          color="#666" 
        />
      </Pressable>
    }
    error={error}
  />
  </View>
        
        {/* Forgot Password */}
        <View className="mb-2">
          <Pressable className='rounded-full' onPress={() => router.push('/(auth)/forgotpassword')}>
            <Text className='text-lg text-center py-2'>Forgot password?{' '}<Text className='underline text-[#F59245]'>Reset it</Text></Text>
          </Pressable>
        </View>

        {/* Sign In Button */}
        <View className="my-4">
          <Button
            icon={<Entypo name="login" size={16} color="white" />}
            label={loading ? "" : "Sign In"}
            loading={loading}
            disabled={!isValid || loading}
            onPress={handleSignIn}
          />
        </View>

        {/* Sign Up Link */}
        <Text className="flex-1 mb-0 text-center">
          Don't have an account?{" "}
          <Text 
            className="text-[#F59245] font-semibold"
            onPress={() => router.push("/(auth)/signup")}
          >
            Sign Up
          </Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}