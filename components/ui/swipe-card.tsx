import { useState } from 'react';
import { View, Text, Dimensions, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const ROTATION_ANGLE = 15;

export interface Pet {
  id: string;
  name: string;
  type: 'Dog' | 'Cat' | 'Bird' | 'Other';
  breed: string;
  age: number;
  distance: string;
  image: string;
  owner: string;
}

interface SwipeCardProps {
  pet: Pet;
  onSwipe: (direction: 'left' | 'right' | 'up') => void;
  isFirst: boolean;
}

export default function SwipeCard({ pet, onSwipe, isFirst }: SwipeCardProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(isFirst ? 1 : 0.9);

  const triggerHaptic = (type: 'light' | 'medium' | 'heavy') => {
    if (type === 'light') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (type === 'medium') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
  };

  const handleSwipeComplete = (direction: 'left' | 'right' | 'up') => {
    onSwipe(direction);
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      const shouldSwipeRight = event.translationX > SWIPE_THRESHOLD;
      const shouldSwipeLeft = event.translationX < -SWIPE_THRESHOLD;
      const shouldSwipeUp = event.translationY < -SWIPE_THRESHOLD;

      if (shouldSwipeRight) {
        translateX.value = withTiming(SCREEN_WIDTH * 1.5, { duration: 300 });
        runOnJS(triggerHaptic)('heavy');
        runOnJS(handleSwipeComplete)('right');
      } else if (shouldSwipeLeft) {
        translateX.value = withTiming(-SCREEN_WIDTH * 1.5, { duration: 300 });
        runOnJS(triggerHaptic)('heavy');
        runOnJS(handleSwipeComplete)('left');
      } else if (shouldSwipeUp) {
        translateY.value = withTiming(-SCREEN_HEIGHT, { duration: 300 });
        runOnJS(triggerHaptic)('medium');
        runOnJS(handleSwipeComplete)('up');
      } else {
        translateX.value = withSpring(0, { damping: 15 });
        translateY.value = withSpring(0, { damping: 15 });
      }
    });

  const cardAnimatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
      [-ROTATION_ANGLE, 0, ROTATION_ANGLE],
      Extrapolation.CLAMP
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
        { scale: scale.value },
      ],
    };
  });

  const likeOverlayStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  const rejectOverlayStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  const superLikeOverlayStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateY.value,
      [0, -SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View className="absolute w-full px-4">
        {/* Card Container */}
        <Animated.View
          style={cardAnimatedStyle}
          className="bg-white rounded-3xl overflow-hidden shadow-lg"
        >
          {/* Pet Image */}
          <View className="relative h-[500px] w-full">
            <Image
              source={{ uri: pet.image }}
              className="h-full w-full"
              contentFit="cover"
            />
            
            {/* Gradient Overlay */}
            <View className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/60 to-transparent" />

            {/* Pet Info */}
            <View className="absolute bottom-0 left-0 right-0 p-5">
              <View className="flex-row items-end justify-between">
                <View className="flex-1">
                  <Text className="text-white text-3xl font-bold">
                    {pet.name}
                  </Text>
                  <Text className="text-white/80 text-lg">
                    {pet.breed} • {pet.age} {pet.age === 1 ? 'year' : 'years'} old
                  </Text>
                  <Text className="text-white/70 text-sm mt-1">
                    {pet.distance} away • Owner: {pet.owner}
                  </Text>
                </View>
                <View className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                  <Text className="text-white text-sm font-medium">
                    {pet.type}
                  </Text>
                </View>
              </View>
            </View>

            {/* Like Overlay (Right swipe) */}
            <Animated.View
              style={likeOverlayStyle}
              className="absolute top-8 right-8 border-4 border-green-500 rounded-2xl px-4 py-2"
            >
              <Text className="text-green-500 text-2xl font-bold">LIKE</Text>
            </Animated.View>

            {/* Reject Overlay (Left swipe) */}
            <Animated.View
              style={rejectOverlayStyle}
              className="absolute top-8 left-8 border-4 border-red-500 rounded-2xl px-4 py-2"
            >
              <Text className="text-red-500 text-2xl font-bold">NOPE</Text>
            </Animated.View>

            {/* Super Like Overlay (Up swipe) */}
            <Animated.View
              style={superLikeOverlayStyle}
              className="absolute top-8 left-0 right-0 items-center"
            >
              <View className="bg-blue-500 px-6 py-2 rounded-xl">
                <Text className="text-white text-xl font-bold">SUPER LIKE</Text>
              </View>
            </Animated.View>
          </View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}