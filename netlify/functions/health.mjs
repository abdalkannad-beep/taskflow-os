import { preflight, response, requireEnv } from './_shared.mjs';

export async function handler(event) {
  const pre = preflight(event); if (pre) return pre;
  const env = requireEnv();
  return response(200, {
    ok: true,
    service: 'taskflow-os-netlify-functions',
    databaseConfigured: env.ok,
    missing: env.ok ? [] : env.missing,
    version: 'student-pro-cloud-db-1.0'
  });
}
