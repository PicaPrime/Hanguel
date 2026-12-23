// The learner's profile: name, goal and photo, kept in Supabase (the profiles
// table and the private avatars bucket). The last copy seen stays on this
// device, so the name and photo still show offline. Until the learner writes
// a name or picks a photo, their Google ones are used.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { squarePhoto, toDataUrl } from '../lib/photo.js';
import { supabase } from '../lib/supabase.js';
import { useAccount } from './AccountContext.jsx';

const KEY = 'hangeul-profile:v1';
const BUCKET = 'avatars';
const EMPTY = { name: '', goal: '', avatarPath: null, photo: '' };

function cached(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved?.userId === userId ? { ...EMPTY, ...saved.profile } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function remember(userId, profile) {
  try {
    if (userId) localStorage.setItem(KEY, JSON.stringify({ userId, profile }));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage full or blocked: the profile is fetched again next time.
  }
}

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const { user, ready } = useAccount();
  const userId = user?.id ?? null;
  const [profile, setProfile] = useState(EMPTY);
  // 'loading' | 'ready' | 'error'
  const [status, setStatus] = useState('loading');

  // For requests that finish after the learner has signed out or changed account.
  const current = useRef({ userId, profile });
  current.current = { userId, profile };

  const keep = useCallback((forUser, patch) => {
    if (current.current.userId !== forUser) return;
    const next = { ...current.current.profile, ...patch };
    current.current.profile = next;
    setProfile(next);
    remember(forUser, next);
  }, []);

  const refresh = useCallback(async () => {
    if (!supabase || !userId) return;
    setStatus((s) => (s === 'ready' ? s : 'loading'));
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('name, goal, avatar_path')
        .eq('user_id', userId)
        .maybeSingle();
      if (error) throw error;
      const avatarPath = data?.avatar_path ?? null;
      const known = current.current.profile;
      let photo = avatarPath && avatarPath === known.avatarPath ? known.photo : '';
      if (avatarPath && !photo) {
        // A photo that can't be fetched is left out; the rest of the profile still works.
        const { data: file } = await supabase.storage.from(BUCKET).download(avatarPath);
        if (file) photo = await toDataUrl(file);
      }
      keep(userId, { name: data?.name ?? '', goal: data?.goal ?? '', avatarPath, photo });
      if (current.current.userId === userId) setStatus('ready');
    } catch {
      if (current.current.userId === userId) setStatus('error');
    }
  }, [userId, keep]);

  useEffect(() => {
    if (!ready) return;
    const start = userId ? cached(userId) : EMPTY;
    current.current.profile = start;
    setProfile(start);
    setStatus('loading');
    if (userId) refresh();
    else remember(null);
  }, [ready, userId, refresh]);

  /** Store some columns of the learner's row; the others keep their values. */
  const store = useCallback(
    async (columns) => {
      const { error } = await supabase
        .from('profiles')
        .upsert({ user_id: userId, ...columns, updated_at: new Date().toISOString() });
      if (error) throw error;
    },
    [userId],
  );

  const saveDetails = useCallback(
    async ({ name, goal }) => {
      const details = { name: name.trim(), goal: goal.trim() };
      await store(details);
      keep(userId, details);
    },
    [userId, store, keep],
  );

  /** Point the profile at a photo (or at none), then delete the one it replaces. */
  const pointTo = useCallback(
    async (avatarPath, photo) => {
      const old = current.current.profile.avatarPath;
      await store({ avatar_path: avatarPath });
      keep(userId, { avatarPath, photo });
      if (old) await supabase.storage.from(BUCKET).remove([old]);
    },
    [userId, store, keep],
  );

  /** Returns false when the file isn't a picture this browser can open. */
  const savePhoto = useCallback(
    async (file) => {
      const picture = await squarePhoto(file);
      if (!picture) return false;
      // A new name each time, so no device keeps showing an old photo from its cache.
      const path = `${userId}/${Date.now()}.jpg`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, picture, { contentType: picture.type });
      if (error) throw error;
      try {
        await pointTo(path, await toDataUrl(picture));
      } catch (err) {
        await supabase.storage.from(BUCKET).remove([path]);
        throw err;
      }
      return true;
    },
    [userId, pointTo],
  );

  const removePhoto = useCallback(() => pointTo(null, ''), [pointTo]);

  const google = user?.user_metadata ?? {};
  const googleName = google.full_name ?? google.name ?? '';
  const googlePhoto = google.avatar_url ?? google.picture ?? '';

  const value = useMemo(
    () => ({
      status,
      name: profile.name || googleName,
      goal: profile.goal,
      photo: profile.photo || googlePhoto,
      ownPhoto: !!profile.avatarPath,
      googlePhoto,
      refresh,
      saveDetails,
      savePhoto,
      removePhoto,
    }),
    [status, profile, googleName, googlePhoto, refresh, saveDetails, savePhoto, removePhoto],
  );
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside <ProfileProvider>');
  return ctx;
}
