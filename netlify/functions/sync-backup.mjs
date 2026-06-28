import { bearerUser, parseBody, preflight, response, supabase } from './_shared.mjs';

export async function handler(event) {
  const pre = preflight(event); if (pre) return pre;
  if (event.httpMethod !== 'POST') return response(405, { detail: 'Method not allowed' });
  try {
    const user = bearerUser(event);
    const payload = parseBody(event);
    const rows = await supabase('taskflow_backups', {
      method: 'POST',
      body: JSON.stringify([{ user_id: user.sub, payload }])
    });
    return response(200, { ok: true, backup_id: rows[0]?.id, savedAt: rows[0]?.created_at });
  } catch (error) {
    return response(401, { detail: error.message || 'Backup failed' });
  }
}
