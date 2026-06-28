import { parseBody, preflight, response, signToken, supabase, verifyPassword } from './_shared.mjs';

export async function handler(event) {
  const pre = preflight(event); if (pre) return pre;
  if (event.httpMethod !== 'POST') return response(405, { detail: 'Method not allowed' });
  try {
    const { email, password } = parseBody(event);
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rows = await supabase(`taskflow_users?email=eq.${encodeURIComponent(cleanEmail)}&select=id,email,name,password_hash&limit=1`, { method: 'GET', prefer: 'return=minimal' });
    const user = Array.isArray(rows) ? rows[0] : null;
    if (!user || !verifyPassword(String(password || ''), user.password_hash)) return response(401, { detail: 'Invalid credentials' });
    return response(200, { access_token: signToken({ sub: user.id, email: user.email, name: user.name }), name: user.name, email: user.email });
  } catch (error) {
    return response(500, { detail: error.message || 'Login failed' });
  }
}
