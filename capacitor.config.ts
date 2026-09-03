import type { CapacitorConfig } from '@capacitor/cli';

// Points at your deployed Vercel URL so the APK always runs the exact same
// code and Supabase auth flow as the website - no duplicated logic, no
// native auth bridging (the root cause of the StudyWithUs sign-in bug).
const config: CapacitorConfig = {
  appId: 'com.kamiwhooo.bloom',
  appName: 'Bloom',
  webDir: 'public',
  server: {
    url: 'https://REPLACE-WITH-YOUR-VERCEL-URL.vercel.app',
    cleartext: false,
  },
};

export default config;
