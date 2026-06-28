import { hashPassword, parseBody, preflight, response, signToken, supabase } from './_shared.mjs';

export async function handler(event) {
  const pre = preflight(event); if (pre) return pre;
  if (event.httpMethod !== 'POST') return response(405, { detail: 'Method not allowed' });
  try {
    const { name, email, password } = parseBody(event);
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim();
    if (!cleanName || !cleanEmail || String(password || '').length < 6) {
      return response(400, { detail: 'Name, valid email, and password with at least 6 characters are required.' });
    }
    const exists = await supabase(`taskflow_users?email=eq.${encodeURIComponent(cleanEmail)}&select=id,email,name&limit=1`, { method: 'GET', prefer: 'return=minimal' });
    if (Array.isArray(exists) && exists.length) return response(409, { detail: 'Email already registered' });
    const rows = await supabase('taskflow_users', {
      method: 'POST',
      body: JSON.stringify([{ email: cleanEmail, name: cleanName, password_hash: hashPassword(String(password)) }])
    });
    const user = rows[0];
    return response(200, { access_token: signToken({ sub: user.id, email: user.email, name: user.name }), name: user.name, email: user.email });
  } catch (error) {
    return response(500, { detail: error.message || 'Registration failed' });
  }
}
