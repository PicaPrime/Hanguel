// The shared database: the web app and the Android app sign in to the same
// Supabase project, so a learner's progress follows them between the two.
// Without the two settings below (see .env.example) the app works as before,
// keeping progress on this device only.
import { createClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isNative = Capacitor.isNativePlatform();

/** Where Google sends the Android app back to after sign-in: a link only this app opens. */
export const NATIVE_REDIRECT = 'com.hangeulstudy.app://auth/callback';

export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          flowType: 'pkce',
          persistSession: true,
          autoRefreshToken: true,
          // On the web, the sign-in comes back as ?code= on this page. In the
          // Android app it comes back through NATIVE_REDIRECT (see AccountContext).
          detectSessionInUrl: !isNative,
        },
      })
    : null;
