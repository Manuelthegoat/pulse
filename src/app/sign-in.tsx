import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AuthTitle, PasswordField, SocialButtons } from '@/components/auth-parts';
import { Icon } from '@/components/icons';
import { Button, Field, FormError, Screen, TextLink, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { describeError, isEmail } from '@/lib/auth';
import { pendingPreferences } from '@/lib/storage';
import { setRememberSession, supabase } from '@/lib/supabase';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!isEmail(email)) return setError('Enter the email you signed up with.');
    if (!password) return setError('Enter your password.');
    setBusy(true);
    setError(null);
    setRememberSession(remember);
    const address = email.trim().toLowerCase();
    const { error: failure } = await supabase.auth.signInWithPassword({ email: address, password });
    setBusy(false);
    if (failure?.code === 'email_not_confirmed') {
      await supabase.auth.resend({ type: 'signup', email: address });
      return router.push({ pathname: '/verify', params: { email: address, mode: 'signup' } });
    }
    if (failure) setError(describeError(failure));
  }

  async function createAccount() {
    // Someone who hasn't answered the setup questions yet starts there.
    router.replace((await pendingPreferences.get()) ? '/sign-up' : '/setup');
  }

  return (
    <Screen>
      <AuthTitle>{'Login to your\nAccount'}</AuthTitle>
      <View style={styles.form}>
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />
        <PasswordField value={password} onChangeText={setPassword} />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: remember }}
          onPress={() => setRemember(!remember)}
          style={styles.remember}>
          <View style={[styles.box, remember && { backgroundColor: colors.brand }]}>
            {remember && <Icon name="check" size={14} color={colors.white} strokeWidth={3} />}
          </View>
          <Txt variant="small">Remember me</Txt>
        </Pressable>
        <FormError message={error} />
        <Button title="Sign In" onPress={submit} loading={busy} />
        <TextLink
          title="Forgot Password?"
          color={colors.accent}
          onPress={() => router.push('/forgot-password')}
          style={styles.forgot}
        />
      </View>
      <SocialButtons onError={setError} />
      <View style={styles.switch}>
        <Txt variant="small">Don&apos;t have an account?</Txt>
        <TextLink title="Sign Up" onPress={createAccount} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  remember: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 8,
    minHeight: 44,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgot: { marginTop: 12 },
  switch: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 36 },
});
