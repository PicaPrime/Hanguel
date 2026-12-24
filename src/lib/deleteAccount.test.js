import { describe, expect, it } from 'vitest';
import { deleteAccount } from './deleteAccount.js';

/** A stand-in for the Supabase client that notes what was asked of it, in order. */
function fakeClient({ files = [], fail } = {}) {
  const calls = [];
  const reply = (name, data) => (calls.push(name), Promise.resolve(fail === name ? { data: null, error: new Error(name) } : { data, error: null }));
  return {
    calls,
    storage: { from: () => ({ list: () => reply('list', files), remove: (paths) => reply('remove', paths).then((r) => (calls.push(paths), r)) }) },
    rpc: (name) => reply(name, null),
  };
}

describe('deleting an account', () => {
  it('deletes the photos first, then the account', async () => {
    const client = fakeClient({ files: [{ name: '1.jpg' }, { name: '2.jpg' }] });
    await deleteAccount(client, 'me');
    expect(client.calls).toEqual(['list', 'remove', ['me/1.jpg', 'me/2.jpg'], 'delete_my_account']);
  });

  it('skips the photos when there are none', async () => {
    const client = fakeClient();
    await deleteAccount(client, 'me');
    expect(client.calls).toEqual(['list', 'delete_my_account']);
  });

  it('keeps the account when the photos can’t be deleted', async () => {
    const client = fakeClient({ files: [{ name: '1.jpg' }], fail: 'remove' });
    await expect(deleteAccount(client, 'me')).rejects.toThrow('remove');
    expect(client.calls).not.toContain('delete_my_account');
  });

  it('reports an account that wasn’t deleted', async () => {
    await expect(deleteAccount(fakeClient({ fail: 'delete_my_account' }), 'me')).rejects.toThrow('delete_my_account');
  });
});
