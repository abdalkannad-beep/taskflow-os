import { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { pick } from '../../utils/i18nHelpers';

type Toast = { id: string; title: string; body: string; createdAt?: string };

type ToastEvent = CustomEvent<{ title?: string; body?: string; createdAt?: string }>;

export function ReminderToast() {
  const { locale } = useI18n();
  const [items, setItems] = useState<Toast[]>([]);

  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as ToastEvent).detail || {};
      const toast: Toast = {
        id: crypto.randomUUID(),
        title: detail.title || pick(locale, 'تنبيه', 'Reminder'),
        body: detail.body || '',
        createdAt: detail.createdAt || new Date().toISOString()
      };
      setItems((current) => [toast, ...current].slice(0, 3));
      window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== toast.id)), 8000);
    };
    window.addEventListener('taskflow:toast', onToast);
    return () => window.removeEventListener('taskflow:toast', onToast);
  }, [locale]);

  if (!items.length) return null;
  return <div className="toast-stack" role="status" aria-live="polite">
    {items.map((item) => <div className="reminder-toast" key={item.id}>
      <BellRing size={18}/>
      <div><strong>{item.title}</strong><p>{item.body}</p></div>
      <button type="button" className="toast-close" onClick={() => setItems((current) => current.filter((candidate) => candidate.id !== item.id))} aria-label={pick(locale, 'إغلاق', 'Close')}><X size={14}/></button>
    </div>)}
  </div>;
}
