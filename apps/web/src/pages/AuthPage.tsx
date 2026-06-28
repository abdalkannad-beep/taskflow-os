import { useState } from 'react';
import { Languages } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useI18n } from '../i18n/useI18n';
import { useSettingsStore } from '../store/settingsStore';
import { pick } from '../utils/i18nHelpers';

export function AuthPage() {
  const { locale } = useI18n();
  const setLocale = useSettingsStore((s) => s.setLocale);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const demoLogin = useAuthStore((state) => state.demoLogin);
  const error = useAuthStore((state) => state.error);
  const loading = useAuthStore((state) => state.loading);
  const submit = () => (mode === 'login' ? login(email, password) : register(name, email, password));

  return (
    <main className="auth-page glass-card" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <button className="ghost lang-float" onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}>
        <Languages size={16}/> {locale === 'ar' ? 'English' : 'العربية'}
      </button>
      <h1>TaskFlow OS</h1>
      <p>{pick(locale, 'الإصدار 1.0 المرشح - نسخة الدراسة', 'Release Candidate 1.0 - Study Edition')}</p>
      <p className="muted">
        {pick(
          locale,
          'نسخة محسّنة تعمل بوضع التجربة، مع مساعد مذاكرة ورفع ملفات، ويمكن ربطها بالـ API عند تشغيل الخادم.',
          'An improved demo-ready build with a study assistant, file uploads, and optional API connection when the server is running.'
        )}
      </p>
      {mode === 'register' && <input placeholder={pick(locale, 'الاسم', 'Name')} value={name} onChange={(e) => setName(e.target.value)}/>} 
      <input placeholder={pick(locale, 'البريد الإلكتروني', 'Email')} value={email} onChange={(e) => setEmail(e.target.value)}/>
      <input placeholder={pick(locale, 'كلمة المرور', 'Password')} type="password" value={password} onChange={(e) => setPassword(e.target.value)}/>
      <button onClick={submit} disabled={loading}>{loading ? pick(locale, 'جاري التحميل...', 'Loading...') : mode === 'login' ? pick(locale, 'تسجيل الدخول', 'Log in') : pick(locale, 'إنشاء حساب', 'Create account')}</button>
      <button className="ghost" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? pick(locale, 'ليس لديك حساب؟', 'Need an account?') : pick(locale, 'لديك حساب بالفعل؟', 'Already have an account?')}</button>
      <button className="ghost demo" onClick={demoLogin}>{pick(locale, 'دخول تجريبي', 'Enter demo mode')}</button>
      {error && <p className="error">{error}</p>}
    </main>
  );
}
