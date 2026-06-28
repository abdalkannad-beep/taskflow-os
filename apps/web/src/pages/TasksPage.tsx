import { TaskForm } from '../components/tasks/TaskForm';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskList } from '../components/tasks/TaskList';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

export function TasksPage() {
  const { t, locale } = useI18n();
  return <section className="page"><header className="page-header"><div><p className="eyebrow">{pick(locale, 'قلب النظام', 'System core')}</p><h1>{t('tasks')}</h1></div></header><TaskForm/><TaskFilters/><TaskList/></section>;
}
