import { api } from './httpClient';
export type AuthPayload = { email: string; password: string; name?: string };
export type AuthResponse = { access_token: string; name: string; email: string };
export async function login(email: string, password: string) {
  const data = await api<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  localStorage.setItem('taskflow_token', data.access_token); localStorage.setItem('taskflow_user', JSON.stringify(data));
  return data;
}
export async function register(name: string, email: string, password: string) {
  const data = await api<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
  localStorage.setItem('taskflow_token', data.access_token); localStorage.setItem('taskflow_user', JSON.stringify(data));
  return data;
}
export function startDemoSession(): AuthResponse {
  const data: AuthResponse = { access_token: 'demo-local-session', name: 'مستخدم تجريبي', email: 'demo@taskflow.local' };
  localStorage.setItem('taskflow_token', data.access_token);
  localStorage.setItem('taskflow_user', JSON.stringify(data));
  return data;
}
export function logout(){ localStorage.removeItem('taskflow_token'); localStorage.removeItem('taskflow_user'); }
export function getUser(){
  const raw=localStorage.getItem('taskflow_user');
  if(!raw) return null;
  try { return JSON.parse(raw); } catch { logout(); return null; }
}
