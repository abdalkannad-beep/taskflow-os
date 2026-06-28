import { useMemo, useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useI18n } from '../i18n/useI18n';
import { isToday } from '../utils/date';
import { formatMonthYear, pick } from '../utils/i18nHelpers';

const weekdaysAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const weekdaysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage() {
  const { t, locale } = useI18n();
  const tasks = useTaskStore((s) => s.tasks);
  const [cursor, setCursor] = useState(new Date());
  const weekdays = locale === 'ar' ? weekdaysAr : weekdaysEn;
  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = first.getDay();
    const list: (Date | null)[] = [];
    for (let i = 0; i < offset; i++) list.push(null);
    for (let d = 1; d <= new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate(); d++) list.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    return list;
  }, [cursor]);
  return (
    <section className="page">
      <header className="page-header">
        <div><p className="eyebrow">{pick(locale, 'تخطيط شهري', 'Monthly planning')}</p><h1>{t('calendar')}</h1></div>
        <div className="toolbar"><button className="ghost-btn" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>‹</button><strong>{formatMonthYear(cursor, locale)}</strong><button className="ghost-btn" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}>›</button></div>
      </header>
      <div className="calendar-grid">
        {weekdays.map((d) => <b className="weekday" key={d}>{d}</b>)}
        {cells.map((day, i) => {
          const dayTasks = day ? tasks.filter((task) => new Date(task.dueAt).toDateString() === day.toDateString()) : [];
          return <div className={`calendar-cell ${day && isToday(day.toISOString()) ? 'today' : ''}`} key={i}>{day && <><span>{day.getDate()}</span>{dayTasks.slice(0, 3).map((task) => <p key={task.id} className={`mini-task ${task.priority}`}>{task.title}</p>)}{dayTasks.length > 3 && <small>+{dayTasks.length - 3}</small>}</>}</div>;
        })}
      </div>
    </section>
  );
}
