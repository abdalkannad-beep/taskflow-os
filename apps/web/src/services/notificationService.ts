export async function requestNotifications(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

export function sendReminder(title: string, body: string) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: './icons/icon-192.svg', badge: './icons/icon-192.svg' });
  }
}

export function showInAppReminder(title: string, body: string) {
  window.dispatchEvent(new CustomEvent('taskflow:toast', { detail: { title, body, createdAt: new Date().toISOString() } }));
}

export const notificationService = {
  async request() { return requestNotifications(); },
  notify(title: string, body: string) { sendReminder(title, body); showInAppReminder(title, body); }
};
