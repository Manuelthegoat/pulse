import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthTitle, PasswordField, SocialButtons } from '@/components/auth-parts';
import { CountryCode } from '@/components/country-code';
import { Button, Field, FormError, Screen, TextLink, Txt } from '@/components/ui';
import { describeError, isEmail, MIN_PASSWORD } from '@/lib/auth';
import { setRememberSession, supabase } from '@/lib/supabase';

export default function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('+234');
  const [mobile, setMobile] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    // People often type the leading 0 used for local calls; it isn't part of the full number.
    const digits = mobile.replace(/\D/g, '').replace(/^0+/, '');
    if (!name.trim()) return setError('Enter your full name.');
    if (password.length < MIN_PASSWORD)
      return setError(`Use at least ${MIN_PASSWORD} characters for your password.`);
    if (!isEmail(email)) return setError('Enter a valid email address.');
    if (mobile.trim() && (digits.length < 6 || digits.length > 14))
      return setError('Check your mobile number, or leave it blank.');

    setBusy(true);
    setError(null);
    setRememberSession(true);
    const address = email.trim().toLowerCase();
    const { data, error: failure } = await supabase.auth.signUp({
      email: address,
      password,
      options: {
        data: { full_name: name.trim(), phone: digits ? `${country}${digits}` : null },
      },
    });
    setBusy(false);
    if (failure) return setError(describeError(failure));
    // Supabase hides existing accounts by returning a user with no identities.
    if (data.user && data.user.identities?.length === 0)
      return setError('That email already has an account. Sign in instead.');
    if (!data.session) router.push({ pathname: '/verify', params: { email: address, mode: 'signup' } });
  }

  return (
    <Screen>
      <AuthTitle>{'Create Your\nAccount'}</AuthTitle>
      <View style={styles.form}>
        <Field label="Full name" value={name} onChangeText={setName} autoComplete="name" />
        <PasswordField value={password} onChangeText={setPassword} isNew />
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />
        <View style={styles.phone}>
          <CountryCode value={country} onChange={setCountry} />
          <Field
            label="Mobile number (optional)"
            value={mobile}
            onChangeText={setMobile}
            keyboardType="phone-pad"
            autoComplete="tel-national"
            style={styles.mobile}
          />
        </View>
        <FormError message={error} />
        <Button title="Sign Up" onPress={submit} loading={busy} style={styles.submit} />
      </View>
      <SocialButtons onError={setError} />
      <View style={styles.switch}>
        <Txt variant="small">Already have an account?</Txt>
        <TextLink title="Sign In" onPress={() => router.replace('/sign-in')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  phone: { flexDirection: 'row', gap: 8 },
  mobile: { flex: 1 },
  submit: { marginTop: 16 },
  switch: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 36 },
});
