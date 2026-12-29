import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthTitle, PasswordField } from '@/components/auth-parts';
import { Button, FormError, Screen } from '@/components/ui';
import { useAuth } from '@/context/auth';
import { describeError, MIN_PASSWORD } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export default function NewPassword() {
  const { setRecovering } = useAuth();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (password.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters.`);
    setBusy(true);
    setError(null);
    const { error: failure } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failure) return setError(describeError(failure));
    setRecovering(false);
  }

  return (
    <Screen>
      <AuthTitle>{'Choose a New\nPassword'}</AuthTitle>
      <View style={styles.form}>
        <PasswordField label="New password" value={password} onChangeText={setPassword} isNew />
        <FormError message={error} />
        <Button title="Save password" onPress={submit} loading={busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { gap: 16 } });
