import { useState, type PropsWithChildren, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, type IconName } from './icons';

import { colors, fonts, MAX_WIDTH } from '@/constants/theme';

const variants = {
  display: { fontFamily: fonts.medium, fontSize: 36, lineHeight: 42, letterSpacing: -1.4 },
  title: { fontFamily: fonts.medium, fontSize: 26, lineHeight: 32, letterSpacing: -0.6 },
  heading: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 20 },
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
} satisfies Record<string, TextStyle>;

export function Txt({
  variant = 'body',
  color = colors.text,
  center,
  style,
  ...props
}: TextProps & { variant?: keyof typeof variants; color?: string; center?: boolean }) {
  return (
    <Text
      {...props}
      style={[variants[variant], { color }, center && { textAlign: 'center' }, style]}
    />
  );
}

/** Page frame: safe areas, scrolling content, and an optional footer pinned to the bottom. */
export function Screen({
  children,
  footer,
  scroll = true,
  contentStyle,
}: PropsWithChildren<{
  footer?: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}>) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.column}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {scroll ? (
          <ScrollView
            style={styles.fill}
            contentContainerStyle={[styles.content, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, styles.content, contentStyle]}>{children}</View>
        )}
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Button({
  title,
  onPress,
  outline,
  loading,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  outline?: boolean;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        outline && styles.outline,
        pressed && { opacity: 0.8 },
        disabled && { opacity: 0.45 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={outline ? colors.brand : colors.white} />
      ) : (
        <Txt variant="label" color={outline ? colors.brandDark : colors.white}>
          {title}
        </Txt>
      )}
    </Pressable>
  );
}

export function TextLink({
  title,
  onPress,
  color = colors.brand,
  style,
}: {
  title: string;
  onPress: () => void;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={12} style={style}>
      <Txt variant="label" color={color} center>
        {title}
      </Txt>
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  color = colors.text,
  size = 24,
  style,
  disabled,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={[styles.iconButton, disabled && { opacity: 0.3 }, style]}>
      <Icon name={icon} size={size} color={color} />
    </Pressable>
  );
}

export function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <IconButton icon="back" label="Go back" onPress={onBack} />
      <Txt variant="title" style={styles.fill} center accessibilityRole="header">
        {title}
      </Txt>
      <View style={styles.iconButton} />
    </View>
  );
}

export function Field({
  label,
  right,
  style,
  ...props
}: TextInputProps & { label: string; right?: ReactNode }) {
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={[styles.field, focused && { borderColor: colors.brand }, style as StyleProp<ViewStyle>]}>
      <TextInput
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, noOutline]}
        {...props}
      />
      {right}
    </View>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Txt variant="small" color={colors.danger} center accessibilityRole="alert">
      {message}
    </Txt>
  );
}

/** Selectable row used for goals and password-reset options. */
export function OptionCard({
  icon,
  title,
  note,
  selected,
  disabled,
  onPress,
}: {
  icon: IconName;
  title: string;
  note?: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.option, selected && styles.optionSelected, disabled && { opacity: 0.5 }]}>
      <View style={styles.optionIcon}>
        <Icon name={icon} size={30} color={colors.brand} strokeWidth={1.5} />
      </View>
      <View style={styles.fill}>
        <Txt variant="label">{title}</Txt>
        {note && (
          <Txt variant="small" color={colors.muted}>
            {note}
          </Txt>
        )}
      </View>
    </Pressable>
  );
}

/**
 * Browsers outline focused inputs; ours show focus with their own border.
 * 'none' is a web-only value, so React Native's types don't list it.
 */
export const noOutline = Platform.select({ web: { outlineStyle: 'none' } as unknown as TextStyle });

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  column: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  fill: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 24 },
  footer: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 20, gap: 12 },
  button: {
    minHeight: 48,
    borderRadius: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.button,
    borderWidth: 1.5,
    borderColor: colors.button,
  },
  outline: { backgroundColor: colors.white, borderColor: colors.brandDark },
  iconButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    minHeight: 80,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionSelected: { backgroundColor: colors.lilacStrong, borderColor: colors.brand },
  optionIcon: {
    width: 58,
    height: 58,
    borderRadius: 8,
    backgroundColor: colors.lilac,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
