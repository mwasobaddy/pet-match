import { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';

interface InputOTPProps extends Omit<TextInputProps, 'onChange' | 'value'> {
  /** Number of OTP digits (default 6) */
  length?: number;
  /** Called with the full OTP string whenever it changes */
  onChange: (otp: string) => void;
  /** Current OTP value (controlled) */
  value?: string;
  /** Optional label above the inputs */
  label?: string;
  /** Disable the whole component */
  disabled?: boolean;
  /** Error message to display */
  error?: string;
  /** Auto-focus first input on mount */
  autoFocus?: boolean;
}

export default function InputOTP({
  length = 6,
  onChange,
  value = '',
  label,
  disabled = false,
  error,
  autoFocus = true,
  ...props
}: InputOTPProps) {
  const [internalValue, setInternalValue] = useState(value);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // Sync with controlled value
  useEffect(() => {
    if (value !== internalValue) {
      setInternalValue(value);
    }
  }, [value]);

  // Focus first input on mount if autoFocus is true
  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [autoFocus]);

  const handleChangeText = useCallback((text: string, index: number) => {
    // Only allow numeric digits
    const numericText = text.replace(/[^0-9]/g, '');
    
    if (numericText === '') {
      // Handle backspace - move to previous input
      const newValue = internalValue.slice(0, index) + internalValue.slice(index + 1);
      setInternalValue(newValue);
      onChange(newValue);
      
      // Focus previous input
      if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
      return;
    }

    // Take only the last character (single digit)
    const digit = numericText.slice(-1);
    
    // Build new OTP string
    const digits = internalValue.split('');
    digits[index] = digit;
    const newValue = digits.join('').slice(0, length);
    
    setInternalValue(newValue);
    onChange(newValue);

    // Auto-focus next input if not at the end
    if (index < length - 1 && digit) {
      inputRefs.current[index + 1]?.focus();
    }
  }, [internalValue, length, onChange]);

  const handleKeyPress = useCallback((e: any, index: number) => {
    // Handle backspace when field is empty - move to previous
    if (e.nativeEvent.key === 'Backspace' && internalValue[index] === undefined && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }, [internalValue]);

  const handleFocus = useCallback((index: number) => {
    // Select existing value when focused
    inputRefs.current[index]?.setNativeProps({
      selection: { start: 0, end: internalValue[index] ? 1 : 0 }
    });
  }, [internalValue]);

  // Render digit boxes
  const renderDigitBoxes = () => {
    return Array.from({ length }, (_, index) => {
      const digit = internalValue[index] || '';
      const isFilled = digit !== '';
      
      return (
        <TextInput
          key={index}
          ref={(ref) => { inputRefs.current[index] = ref; }}
          value={digit}
          onChangeText={(text) => handleChangeText(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          onFocus={() => handleFocus(index)}
          keyboardType="number-pad"
          maxLength={1}
          editable={!disabled}
          selectTextOnFocus
          className={`
            h-14 w-10 text-center text-xl font-semibold bg-white
            rounded-lg border-[2px]
            ${isFilled ? 'border-[#F59245]' : 'border-[#F59245]/30'}
            ${disabled ? 'bg-gray-100' : ''}
            ${error ? 'border-red-500' : ''}
          `}
          placeholderTextColor="#99A1AF"
          selectionColor="#F59245"
          {...props}
        />
      );
    });
  };

  return (
    <View className="w-full gap-1">
      {label && (
        <Text className="text-gray-700 text-xl">{label}</Text>
      )}
      <View className="flex-row justify-between">
        {renderDigitBoxes()}
      </View>
      {error && (
        <Text className="text-red-500 text-sm mt-1">{error}</Text>
      )}
    </View>
  );
}