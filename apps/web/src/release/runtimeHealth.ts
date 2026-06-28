export function validateRuntimeHealth() {
  const hasNotification = typeof Notification !== 'undefined';
  const hasIndexedDb = typeof indexedDB !== 'undefined';
  const hasServiceWorker = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  const hasAudio = typeof AudioContext !== 'undefined' || typeof (window as any).webkitAudioContext !== 'undefined';
  return [
    { name:'إشعارات المتصفح', ok: hasNotification, message: hasNotification ? 'واجهة الإشعارات متاحة.' : 'واجهة الإشعارات غير متاحة في هذا المتصفح.' },
    { name:'قاعدة IndexedDB', ok: hasIndexedDb, message: hasIndexedDb ? 'طبقة البيانات المحلية متاحة.' : 'طبقة البيانات المحلية غير متاحة.' },
    { name:'عامل الخدمة', ok: hasServiceWorker, message: hasServiceWorker ? 'يمكن تسجيل عامل PWA.' : 'عامل PWA غير مدعوم.' },
    { name:'محرك الصوت', ok: hasAudio, message: hasAudio ? 'يمكن تشغيل الصوت المحيط والتذكيرات بعد إذن المستخدم.' : 'AudioContext غير متاح.' }
  ];
}
