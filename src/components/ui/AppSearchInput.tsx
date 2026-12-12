import { useImperativeHandle, useRef, type ComponentRef } from "react";
import Search from "lucide-react-native/icons/search";
import X from "lucide-react-native/icons/x";
import type { TextInput } from "react-native";
import { AppInput, type AppInputProps } from "./AppInput";

export type AppSearchInputProps = Omit<AppInputProps, "value" | "defaultValue" | "onChangeText" | "leadingIcon" | "secureTextEntry" | "multiline"> & {
  value: string;
  onChangeText: (value: string) => void;
  onClear?: () => void;
  clearLabel?: string;
};

export function AppSearchInput({
  value, onChangeText, onClear, clearLabel = "Clear search", placeholder = "Search",
  trailingAction, disabled, editable, ref, ...props
}: AppSearchInputProps) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => input.current!, []);

  const clearAction = value && !disabled && editable !== false ? {
    icon: X,
    accessibilityLabel: clearLabel,
    onPress: () => { onChangeText(""); input.current?.focus(); onClear?.(); },
  } : undefined;

  return (
    <AppInput
      returnKeyType="search"
      autoCorrect={false}
      autoCapitalize="none"
      {...props}
      ref={input}
      leadingIcon={Search}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      disabled={disabled}
      editable={editable}
      trailingAction={trailingAction ?? clearAction}
    />
  );
}
