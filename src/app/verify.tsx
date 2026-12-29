import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button, FormError, Header, noOutline, Screen, TextLink, Txt } from '@/components/ui';
import { colors, fonts } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { CODE_LENGTH, describeError, type CodeMode } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

const RESEND_SECONDS = 60;

export default function Verify() {
  const { email = '', mode = 'signup' } = useLocalSearchParams<{ email: string; mode: CodeMode }>();
  const { setRecovering } = useAuth();
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(RESEND_SECONDS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function submit() {
    setBusy(true);
    setError(null);
    // Set first: verifying signs the user in, and they must land on "new password", not home.
    if (mode === 'recovery') setRecovering(true);
    const { error: failure } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: mode === 'recovery' ? 'recovery' : 'email',
    });
    setBusy(false);
    if (failure) {
      setRecovering(false);
      setError(describeError(failure));
    }
  }

  async function resend() {
    setError(null);
    const { error: failure } =
      mode === 'recovery'
        ? await supabase.auth.resetPasswordForEmail(email)
        : await supabase.auth.resend({ type: 'signup', email });
    if (failure) return setError(describeError(failure));
    setWait(RESEND_SECONDS);
  }

  return (
    <Screen>
      <Header title="" onBack={() => router.back()} />
      <Txt variant="display" center accessibilityRole="header">
        {`Enter Your\n${CODE_LENGTH}-Digit Code`}
      </Txt>
      <Txt center color={colors.muted} style={styles.note}>
        We sent a verification code to <Txt color={colors.accent}>{email}</Txt>
      </Txt>
      <View style={styles.code}>
        {Array.from({ length: CODE_LENGTH }, (_, i) => (
          <View key={i} style={[styles.digit, i === code.length && styles.digitNext]}>
            <Txt variant="title">{code[i] ?? ' '}</Txt>
          </View>
        ))}
        {/* One invisible input over the digits, so paste and SMS/email autofill work. */}
        <TextInput
          accessibilityLabel={`${CODE_LENGTH}-digit code`}
          value={code}
          onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, CODE_LENGTH))}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          autoFocus
          caretHidden
          style={[styles.input, noOutline]}
        />
      </View>
      <View style={styles.resend}>
        <Txt variant="small">Didn&apos;t receive the code?</Txt>
        {wait > 0 ? (
          <Txt variant="small" color={colors.muted}>
            Resend in {wait}s
          </Txt>
        ) : (
          <TextLink title="Resend code" onPress={resend} />
        )}
      </View>
      <FormError message={error} />
      <Button
        title="Continue"
        onPress={submit}
        loading={busy}
        disabled={code.length < CODE_LENGTH}
        style={styles.submit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: 8, marginBottom: 36, paddingHorizontal: 24 },
  code: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  digit: {
    width: 42,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderColor: colors.dot,
  },
  digitNext: { borderColor: colors.brand },
  input: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.02,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  resend: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginVertical: 24,
  },
  submit: { marginTop: 16 },
});
