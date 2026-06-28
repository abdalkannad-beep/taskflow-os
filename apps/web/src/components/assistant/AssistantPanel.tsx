import { useMemo, useState } from 'react';
import { BookOpen, FilePlus2, GraduationCap, HelpCircle, Layers3, ListChecks, Send, Sparkles } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useTaskStore } from '../../store/taskStore';
import { useFileStore } from '../../store/fileStore';
import { askAssistant, type ChatMessage, type StudyIntent } from '../../services/assistantService';
import { fileService } from '../../services/fileService';
import { pick } from '../../utils/i18nHelpers';

const makeMessage = (role: ChatMessage['role'], content: string): ChatMessage => ({
  id: crypto.randomUUID(),
  role,
  content,
  createdAt: new Date().toISOString()
});

export function AssistantPanel({ expanded = false }: { expanded?: boolean }) {
  const { t, locale } = useI18n();
  const tasks = useTaskStore((s) => s.tasks);
  const files = useFileStore((s) => s.files);
  const refreshFiles = useFileStore((s) => s.refresh);
  const [message, setMessage] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteText, setNoteText] = useState('');
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    makeMessage(
      'assistant',
      pick(
        locale,
        'مرحبًا، أنا مساعد المذاكرة والمهام. ارفع ملفًا أو الصق نص الدرس، ثم اطلب مني تلخيصه أو إنشاء أسئلة أو بطاقات مراجعة.',
        'Hi, I am your study and task assistant. Upload a file or paste lesson text, then ask me to summarize it, create questions, or build flashcards.'
      )
    )
  ]);

  const selectedFiles = useMemo(
    () => files.filter((file) => selectedFileIds.includes(file.id)),
    [files, selectedFileIds]
  );

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    for (const file of picked) await fileService.addFromFile(file);
    refreshFiles();
    e.target.value = '';
  }

  function saveNote() {
    const text = noteText.trim();
    if (!text) return;
    const item = fileService.addTextNote(noteTitle.trim() || pick(locale, 'ملاحظة مذاكرة', 'Study note'), text);
    refreshFiles();
    setSelectedFileIds((ids) => [item.id, ...ids]);
    setNoteText('');
    setNoteTitle('');
  }

  function toggleFile(id: string) {
    setSelectedFileIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]));
  }

  async function run(intent: StudyIntent = 'auto') {
    const finalMessage = message.trim() || pick(locale, 'حلل محتوى الملفات وساعدني بالمذاكرة', 'Analyze the files and help me study');
    const userMessage = makeMessage('user', finalMessage);
    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setMessage('');
    setLoading(true);
    const answer = await askAssistant({
      message: finalMessage,
      tasks,
      locale,
      files: selectedFiles.length ? selectedFiles : files,
      intent,
      history: nextHistory
    });
    setMessages((current) => [...current, makeMessage('assistant', answer)]);
    setLoading(false);
  }

  const actions: Array<[StudyIntent, string, typeof BookOpen]> = [
    ['summary', pick(locale, 'تلخيص', 'Summarize'), BookOpen],
    ['quiz', pick(locale, 'أسئلة', 'Quiz'), HelpCircle],
    ['flashcards', pick(locale, 'بطاقات', 'Flashcards'), Layers3],
    ['study-plan', pick(locale, 'خطة مذاكرة', 'Study plan'), ListChecks]
  ];

  return (
    <div className={`card ai-box study-assistant ${expanded ? 'expanded' : ''}`}>
      <div className="section-title">
        <div>
          <p className="eyebrow">{pick(locale, 'مساعد مذاكرة', 'Study assistant')}</p>
          <h2><Sparkles size={18}/> {t('aiAssistant')}</h2>
        </div>
        <span className="badge"><GraduationCap size={14}/> {pick(locale, 'محلي بدون API', 'Local mode')}</span>
      </div>

      <div className="study-tools">
        <label className="btn primary">
          <FilePlus2 size={16}/>
          {pick(locale, 'رفع ملفات للمذاكرة', 'Upload study files')}
          <input hidden type="file" multiple onChange={onFile}/>
        </label>
        <span className="muted">{pick(locale, 'يدعم النصوص و CSV و MD، ويحفظ PDF/Word مع تنبيه الاستخراج.', 'Supports TXT, CSV, MD, and stores PDF/Word with extraction notes.')}</span>
      </div>

      <div className="note-composer">
        <input className="input" value={noteTitle} onChange={(e)=>setNoteTitle(e.target.value)} placeholder={pick(locale, 'عنوان الملاحظة', 'Note title')}/>
        <textarea className="input" value={noteText} onChange={(e)=>setNoteText(e.target.value)} placeholder={pick(locale, 'الصق نص الدرس هنا إذا كان الملف PDF أو Word ولم يتم استخراج النص تلقائيًا...', 'Paste lesson text here if PDF or Word text was not extracted automatically...')}/>
        <button className="btn" onClick={saveNote}>{pick(locale, 'حفظ كمادة مذاكرة', 'Save as study material')}</button>
      </div>

      {files.length > 0 && (
        <div className="file-selector">
          <strong>{pick(locale, 'اختر الملفات التي تريد أن يذاكرها المساعد:', 'Choose the files the assistant should study:')}</strong>
          <div className="tag-row">
            {files.slice(0, 8).map((file) => (
              <button key={file.id} className={`tag file-chip ${selectedFileIds.includes(file.id) ? 'active' : ''}`} onClick={()=>toggleFile(file.id)}>
                {file.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="chat-window">
        {messages.map((item) => (
          <article className={`chat-bubble ${item.role}`} key={item.id}>
            <small>{item.role === 'assistant' ? pick(locale, 'المساعد', 'Assistant') : pick(locale, 'أنت', 'You')}</small>
            <p>{item.content}</p>
          </article>
        ))}
        {loading && <article className="chat-bubble assistant"><small>{pick(locale, 'المساعد', 'Assistant')}</small><p>{pick(locale, 'يفكر ويجهز الإجابة...', 'Thinking and preparing the answer...')}</p></article>}
      </div>

      <div className="quick-study-actions">
        {actions.map(([intent, label, Icon]) => (
          <button className="btn" key={intent} onClick={()=>run(intent)} disabled={loading}>
            <Icon size={16}/>{label}
          </button>
        ))}
      </div>

      <div className="assistant-send-row">
        <textarea className="input assistant-input" value={message} onChange={(e)=>setMessage(e.target.value)} placeholder={t('askAssistant')} />
        <button className="primary-btn" onClick={()=>run('auto')} disabled={loading}>
          <Send size={16}/>{pick(locale, 'إرسال', 'Send')}
        </button>
      </div>
    </div>
  );
}
