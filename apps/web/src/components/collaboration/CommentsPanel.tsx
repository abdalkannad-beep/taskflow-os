import { useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { useCollaborationStore } from '../../store/collaborationStore';
import { useTaskStore } from '../../store/taskStore';
import { useI18n } from '../../i18n/useI18n';
import { formatLocalDate } from '../../utils/i18nHelpers';

export function CommentsPanel() {
  const { t, locale } = useI18n();
  const tasks = useTaskStore((s) => s.tasks);
  const comments = useCollaborationStore((s) => s.comments);
  const add = useCollaborationStore((s) => s.addComment);
  const members = useCollaborationStore((s) => s.members);
  const [taskId, setTaskId] = useState(tasks[0]?.id || 'task-demo');
  const [body, setBody] = useState('');
  function submit() { if (!body.trim()) return; add(taskId, 'member-you', body, tasks.find((x) => x.id === taskId)?.projectId); setBody(''); }
  return <section className="pro-card collab-card wide"><div className="section-title"><h2>{t('teamComments')}</h2><MessageSquarePlus size={20}/></div><div className="comment-composer"><select className="input" value={taskId} onChange={(e) => setTaskId(e.target.value)}>{tasks.map((task) => <option key={task.id} value={task.id}>{task.title}</option>)}</select><input className="input" value={body} onChange={(e) => setBody(e.target.value)} placeholder={t('commentPlaceholder')}/><button className="primary-btn" onClick={submit}>{t('addComment')}</button></div><div className="comment-list">{comments.slice(0, 8).map((comment) => { const member = members.find((m) => m.id === comment.memberId); const task = tasks.find((t) => t.id === comment.taskId); return <article className="comment-row" key={comment.id}><div className="avatar">{member?.avatar || 'U'}</div><div><strong>{member?.name || comment.memberId}</strong><p>{comment.body}</p><small>{task?.title || t('unknownTask')} · {formatLocalDate(comment.createdAt, locale)}</small></div></article>; })}</div></section>;
}
