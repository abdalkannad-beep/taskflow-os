function defaultApiBaseUrl() {
  if (typeof window === 'undefined') return 'http://127.0.0.1:8000';
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  return isLocal ? 'http://127.0.0.1:8000' : '';
}

export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? import.meta.env.TASKFLOW_API_URL ?? defaultApiBaseUrl(),
  wsUrl: import.meta.env.VITE_WS_URL ?? 'ws://127.0.0.1:8000/ws',
  appVersion: '1.0.0-student-pro-cloud-db'
};
