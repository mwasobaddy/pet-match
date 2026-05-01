import { Text, TextInput, TextInputProps, View } from "react-native";


interface InputProps extends TextInputProps{
    label?: string;
    error?: string;
    rightIcon?: React.ReactNode;
}


export default function Input({ label, error, rightIcon, ...props }: InputProps) {
    return (
        <View className="w-full gap-1">
            {label && (
                <Text className="text-gray-700 text-xl">{label}</Text>
                )}
            <View className="relative">
                <TextInput className={
                        `text-gray-700 rounded-xl border-[3px] px-4 py-2 mt-1 text-xl w-full
                        ${error ? 'border-red-500' : 'border-[#F59245]/30'}
                        ${rightIcon ? 'pr-12' : ''}
                    `}
                    placeholderTextColor={"#99A1AF"}
                    selectionColor={"#F59245"}
                    {...props}
                />
                {rightIcon && (
                    <View className="absolute right-4 top-1/2 -translate-y-1/2">
                        {rightIcon}
                    </View>
                )}
            </View>
            {error && (
                <Text className="text-red-500 text-sm mt-1">{error}</Text>
            )}
        </View>
    );
}