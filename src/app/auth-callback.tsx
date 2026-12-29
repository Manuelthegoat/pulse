import { Redirect } from 'expo-router';

/** Social sign-in returns here. The code itself is exchanged in lib/auth.ts. */
export default function AuthCallback() {
  return <Redirect href="/" />;
}
