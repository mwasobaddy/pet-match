import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";


interface ButtonProps {
    icon: React.ReactNode;
    label: string;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
    variant?: 'primary' | 'outline' | 'ghost';
    fullWidth?: boolean;
}

export function Button({
    icon,
    label,
    onPress,
    loading = false,
    disabled = false,
    variant = 'primary',
    fullWidth = true 
}: ButtonProps) {
    const isDisabled = disabled || loading;
    
    const baseStyles = 'py-4 rounded-full text-center flex-row items-center justify-center';
    const variantStyles = {
        primary: 'bg-[#F59245]',
        outline: 'border border-[#F59245] bg-[#F59245]/20',
        ghost: 'bg-gray-300',
    };
    const labelStyles = {
        primary: 'text-white',
        outline: 'text-[#F59245]',
        ghost: 'text-gray-700',
    };
    const widthStyles = fullWidth ? 'w-full' : '';
    const combinedStyles = `${baseStyles} ${variantStyles[variant]} ${widthStyles} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`;

    return (
        <TouchableOpacity 
            className={combinedStyles} 
            onPress={onPress} 
            disabled={isDisabled}
            activeOpacity={0.8}
        >
            {loading
            ? <ActivityIndicator  color={ variant === "primary" ? "#fff" : "#ec4899"}/>
            : <View className={`flex-row ${labelStyles[variant]}`}>
                {icon && <Text className="mr-2">{icon}</Text>}
                <Text className={labelStyles[variant]}>{label}</Text>
            </View>}
        </TouchableOpacity>
    );
}