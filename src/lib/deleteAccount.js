/**
 * Delete the learner's photos, then their account, which takes their progress
 * and profile with it (supabase/migrations/20261225000000_delete_account.sql).
 * Throws when any step fails, so the app never says "deleted" when it isn't.
 */
export async function deleteAccount(client, userId) {
  const photos = client.storage.from('avatars');
  const { data: files, error: listError } = await photos.list(userId);
  if (listError) throw listError;
  if (files.length) {
    const { error } = await photos.remove(files.map((f) => `${userId}/${f.name}`));
    if (error) throw error;
  }
  const { error } = await client.rpc('delete_my_account');
  if (error) throw error;
}
