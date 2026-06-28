import { AssistantPanel } from '../components/assistant/AssistantPanel';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

export function AssistantPage() {
  const { t, locale } = useI18n();
  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">{pick(locale, 'محادثة وملفات ومذاكرة', 'Chat, files, and study tools')}</p>
          <h1>{t('assistant')}</h1>
          <p className="muted">{pick(locale, 'ارفع ملفاتك أو الصق نص الدرس، ثم اطلب تلخيصًا أو أسئلة أو بطاقات مراجعة.', 'Upload files or paste lesson text, then ask for summaries, questions, or flashcards.')}</p>
        </div>
      </header>
      <AssistantPanel expanded/>
    </section>
  );
}
