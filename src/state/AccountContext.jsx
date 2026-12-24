// The learner's account: Google sign-in, and keeping this device's progress in
// step with the account's copy in Supabase, which the web app and the Android
// app share. Progress always lives on the device first (ProgressContext), so
// the app works offline; a sync merges the two copies (src/lib/sync.js).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { deleteAccount as deleteFromServer } from '../lib/deleteAccount.js';
import { forAccount, mergeProgress, sameProgress, withoutProgress } from '../lib/sync.js';
import { isNative, NATIVE_REDIRECT, supabase } from '../lib/supabase.js';
import { useProgress } from './ProgressContext.jsx';

const AccountContext = createContext(null);

// Changes are sent in a batch once the learner pauses, not one request per answer.
const SYNC_DELAY = 2000;

/** Google's sign-in page sends the Android app back here; turn the code into a session. */
async function listenForNativeSignIn(onError) {
  const [{ App }, { Browser }] = await Promise.all([import('@capacitor/app'), import('@capacitor/browser')]);
  return App.addListener('appUrlOpen', async ({ url }) => {
    if (!url.startsWith(NATIVE_REDIRECT)) return;
    Browser.close().catch(() => {});
    const params = new URL(url).searchParams;
    const code = params.get('code');
    if (!code) {
      onError(params.get('error_description') ?? params.get('error') ?? 'Sign-in was cancelled.');
      return;
    }
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) onError(error.message);
  });
}

export function AccountProvider({ children }) {
  const progress = useProgress();
  const { replaceState } = progress;
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(!supabase);
  // 'idle' | 'syncing' | 'synced' | 'offline'
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [syncedAt, setSyncedAt] = useState(0);

  const user = session?.user ?? null;
  const userId = user?.id ?? null;

  // The latest progress, for syncs that finish after a re-render.
  const latest = useRef(progress);
  latest.current = progress;
  const sentUpTo = useRef(0); // updatedAt of the copy last stored in the account
  const running = useRef(null);
  const again = useRef(false);
  const deleting = useRef(false); // no syncs while the account is being deleted

  useEffect(() => {
    if (!supabase) return undefined;
    // Reports a sign-in that came back to this page and failed (declined, or a link used twice).
    supabase.auth.initialize().then(({ error: returnError }) => {
      if (returnError) setError(returnError.message);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    // No Supabase calls inside this callback: the client is still busy with its event.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    let native;
    if (isNative) native = listenForNativeSignIn(setError);
    return () => {
      data.subscription.unsubscribe();
      native?.then((handle) => handle.remove());
    };
  }, []);

  /** Read the account's copy, merge this device's into it, and store the result in both places. */
  const sync = useCallback(async () => {
    if (!supabase || !userId || deleting.current) return;
    if (running.current) {
      again.current = true;
      return running.current;
    }
    const run = (async () => {
      setStatus('syncing');
      try {
        const { data, error: readError } = await supabase
          .from('progress')
          .select('data')
          .eq('user_id', userId)
          .maybeSingle();
        if (readError) throw readError;

        // Progress left on this device by a different account is not merged in.
        let local = latest.current;
        if (local.owner && local.owner !== userId) local = withoutProgress(local);
        const remote = data?.data ?? null;
        const merged = { ...mergeProgress(local, remote), owner: userId };

        if (!remote || !sameProgress(forAccount(merged), remote)) {
          const { error: writeError } = await supabase.from('progress').upsert({
            user_id: userId,
            data: forAccount(merged),
            updated_at: new Date(merged.updatedAt || Date.now()).toISOString(),
          });
          if (writeError) throw writeError;
        }
        sentUpTo.current = merged.updatedAt;
        // Anything the learner did while this ran is merged in, not lost.
        replaceState((s) => {
          const next = { ...mergeProgress(s.owner && s.owner !== userId ? withoutProgress(s) : s, merged), owner: userId };
          return sameProgress(next, s) ? s : next;
        });
        setError('');
        setStatus('synced');
        setSyncedAt(Date.now());
      } catch (err) {
        setError(err?.message ?? String(err));
        setStatus('offline');
      }
    })();
    running.current = run;
    await run;
    running.current = null;
    if (again.current) {
      again.current = false;
      await sync();
    }
  }, [userId, replaceState]);

  // On sign-in, and whenever the learner comes back to the app (they may have practised on another device).
  useEffect(() => {
    if (!userId) {
      setStatus('idle');
      return undefined;
    }
    sync();
    const onVisibility = () => {
      // Leaving: send what's waiting now, since a closed app never reaches the end of SYNC_DELAY.
      if (document.visibilityState === 'visible' || latest.current.updatedAt > sentUpTo.current) sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', sync);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', sync);
    };
  }, [userId, sync]);

  // After each change the learner makes, once they pause.
  useEffect(() => {
    if (!userId || progress.updatedAt <= sentUpTo.current) return undefined;
    const timer = setTimeout(sync, SYNC_DELAY);
    return () => clearTimeout(timer);
  }, [userId, progress.updatedAt, sync]);

  /** Open Google's sign-in page. Returns false, with the reason in `error`, when it couldn't be opened. */
  const signIn = useCallback(async () => {
    if (!supabase) return false;
    setError('');
    if (isNative) {
      // Google doesn't allow sign-in inside an app's web view, so it opens in a browser tab.
      const { data, error: signInError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: NATIVE_REDIRECT, skipBrowserRedirect: true },
      });
      if (signInError) {
        setError(signInError.message);
        return false;
      }
      const { Browser } = await import('@capacitor/browser');
      await Browser.open({ url: data.url });
      return true;
    }
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${window.location.pathname}` },
    });
    if (signInError) setError(signInError.message);
    return !signInError;
  }, []);

  /**
   * Sign out of this device only: anything not yet stored is sent first, then
   * this device's progress is cleared. Returns false, still signed in, when
   * something couldn't be stored, since clearing it would lose it.
   */
  const signOut = useCallback(async () => {
    if (!supabase) return true;
    while (running.current) await running.current;
    if (latest.current.updatedAt > sentUpTo.current) await sync();
    if (latest.current.updatedAt > sentUpTo.current) return false;
    // Supabase's default would sign the learner out on their other devices too.
    await supabase.auth.signOut({ scope: 'local' });
    sentUpTo.current = 0;
    replaceState((s) => withoutProgress(s));
    return true;
  }, [sync, replaceState]);

  /**
   * Delete the account and everything in it, then this device's copy. Returns
   * false, still signed in with nothing cleared here, when the account is still there.
   */
  const deleteAccount = useCallback(async () => {
    if (!supabase || !userId) return false;
    deleting.current = true;
    try {
      while (running.current) await running.current;
      await deleteFromServer(supabase, userId);
      await supabase.auth.signOut({ scope: 'local' });
      sentUpTo.current = 0;
      replaceState((s) => withoutProgress(s));
      return true;
    } catch {
      return false;
    } finally {
      deleting.current = false;
    }
  }, [userId, replaceState]);

  const value = useMemo(
    () => ({
      // False when this build has no Supabase project set up: progress stays on the device.
      available: !!supabase,
      ready,
      user,
      name: user?.user_metadata?.full_name ?? user?.user_metadata?.name ?? '',
      email: user?.email ?? '',
      status,
      error,
      syncedAt,
      signIn,
      signOut,
      deleteAccount,
      syncNow: sync,
    }),
    [ready, user, status, error, syncedAt, signIn, signOut, deleteAccount, sync],
  );
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used inside <AccountProvider>');
  return ctx;
}
