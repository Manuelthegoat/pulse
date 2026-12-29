import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Field, FormError, Header, OptionCard, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { describeError, isEmail } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!isEmail(email)) return setError('Enter the email you signed up with.');
    setBusy(true);
    setError(null);
    const address = email.trim().toLowerCase();
    const { error: failure } = await supabase.auth.resetPasswordForEmail(address);
    setBusy(false);
    if (failure) return setError(describeError(failure));
    router.push({ pathname: '/verify', params: { email: address, mode: 'recovery' } });
  }

  return (
    <Screen
      footer={
        <>
          <FormError message={error} />
          <Button title="Send code" onPress={submit} loading={busy} />
        </>
      }>
      <Header title="" onBack={() => router.back()} />
      <Txt variant="display" center accessibilityRole="header">
        {'Forgot Your\nPassword'}
      </Txt>
      <Txt center color={colors.muted} style={styles.note}>
        Please select an option to reset your password
      </Txt>
      <View style={styles.list} accessibilityRole="radiogroup">
        {/* Needs an SMS provider in Supabase and a verified phone number on the account. */}
        <OptionCard
          icon="phone"
          title="Send Via SMS"
          note="Not available yet"
          selected={false}
          disabled
          onPress={() => {}}
        />
        <OptionCard icon="mail" title="Send Via Email" selected onPress={() => {}} />
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: 8, marginBottom: 28, paddingHorizontal: 32 },
  list: { gap: 12 },
});
