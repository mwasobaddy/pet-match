import { Text, TextInput, TextInputProps, View } from "react-native";


interface InputProps extends TextInputProps{
    label?: string;
    error?: string;
}


export default function Input({ label, error, ...props }: InputProps) {
    return (
        <View className="w-full gap-1">
            {label && (
                <Text className="text-gray-700 text-xl">{label}</Text>
                )}
            <TextInput className={
                    `text-gray-700 rounded-xl border-[3px] px-4 py-2 mt-1 text-xl
                    ${error ? 'border-red-500' : 'border-[#F59245]/30'}
                `}
                placeholderTextColor={"#99A1AF"}
                selectionColor={"#F59245"}
                {...props}
            />
            {error && (
                <Text className="text-red-500 text-sm mt-1">{error}</Text>
            )}
        </View>
    );
}