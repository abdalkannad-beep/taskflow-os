import { bearerUser, preflight, response, supabase } from './_shared.mjs';

export async function handler(event) {
  const pre = preflight(event); if (pre) return pre;
  if (event.httpMethod !== 'GET') return response(405, { detail: 'Method not allowed' });
  try {
    const user = bearerUser(event);
    const rows = await supabase(`taskflow_backups?user_id=eq.${encodeURIComponent(user.sub)}&select=id,payload,created_at&order=created_at.desc&limit=1`, { method: 'GET', prefer: 'return=minimal' });
    const latest = Array.isArray(rows) ? rows[0] : null;
    return response(200, { ok: true, payload: latest?.payload || null, backup_id: latest?.id, savedAt: latest?.created_at });
  } catch (error) {
    return response(401, { detail: error.message || 'Restore failed' });
  }
}
