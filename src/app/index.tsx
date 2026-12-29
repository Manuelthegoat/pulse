import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons';
import { Button, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export default function Index() {
  const { status, reloadProfile } = useAuth();

  if (!isSupabaseConfigured) {
    return (
      <Message
        title="Connect Supabase"
        body="Copy .env.example to .env, add your project URL and publishable key, then restart the dev server."
      />
    );
  }
  if (status === 'guest') return <Redirect href="/welcome" />;
  if (status === 'recovering') return <Redirect href="/new-password" />;
  if (status === 'needsSetup') return <Redirect href="/setup" />;
  if (status === 'ready') return <Redirect href="/home" />;
  if (status === 'error') {
    return (
      <Message
        title="We couldn't load your profile"
        body="Check your connection and try again.">
        <Button title="Try again" onPress={reloadProfile} />
        <Button
          title="Sign out"
          outline
          onPress={() => supabase.auth.signOut({ scope: 'local' })}
        />
      </Message>
    );
  }
  return (
    <View style={styles.splash}>
      <Icon name="pulse" size={116} color={colors.white} strokeWidth={2.4} />
    </View>
  );
}

function Message({
  title,
  body,
  children,
}: React.PropsWithChildren<{ title: string; body: string }>) {
  return (
    <Screen contentStyle={styles.message}>
      <Txt variant="title" center>
        {title}
      </Txt>
      <Txt center color={colors.muted}>
        {body}
      </Txt>
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand,
  },
  message: { justifyContent: 'center', gap: 16 },
});
