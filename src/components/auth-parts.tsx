import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppleLogo, FacebookLogo, GoogleLogo } from './icons';
import { Field, IconButton, Txt } from './ui';

import { colors } from '@/constants/theme';
import { describeError, signInWithProvider, type Provider } from '@/lib/auth';

const PROVIDERS: { id: Provider; label: string; Logo: () => React.JSX.Element }[] = [
  { id: 'google', label: 'Google', Logo: GoogleLogo },
  { id: 'facebook', label: 'Facebook', Logo: FacebookLogo },
  { id: 'apple', label: 'Apple', Logo: AppleLogo },
];

export function SocialButtons({ onError }: { onError: (message: string | null) => void }) {
  return (
    <View style={styles.social}>
      <View style={styles.divider}>
        <View style={styles.rule} />
        <Txt variant="small">or continue with</Txt>
        <View style={styles.rule} />
      </View>
      <View style={styles.row}>
        {PROVIDERS.map(({ id, label, Logo }) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={`Continue with ${label}`}
            style={styles.provider}
            onPress={() => {
              onError(null);
              signInWithProvider(id).catch((error) => onError(describeError(error)));
            }}>
            <Logo />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function PasswordField({
  value,
  onChangeText,
  label = 'Password',
  isNew,
}: {
  value: string;
  onChangeText: (value: string) => void;
  label?: string;
  isNew?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <Field
      label={label}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete={isNew ? 'new-password' : 'current-password'}
      right={
        <IconButton
          icon={visible ? 'eye' : 'lock'}
          label={visible ? 'Hide password' : 'Show password'}
          size={22}
          color={colors.brand}
          onPress={() => setVisible(!visible)}
        />
      }
    />
  );
}

export function AuthTitle({ children }: { children: string }) {
  return (
    <Txt variant="display" center accessibilityRole="header" style={styles.title}>
      {children}
    </Txt>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 56, marginBottom: 36, paddingHorizontal: 40 },
  social: { marginTop: 32, gap: 20 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rule: { flex: 1, height: 1, backgroundColor: colors.border },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 14 },
  provider: {
    width: 64,
    height: 48,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
