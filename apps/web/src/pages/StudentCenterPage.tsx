import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Award, BookOpenCheck, Brain, CalendarClock, CheckCircle2, FileText, Flame, FolderPlus, Gauge, GraduationCap, Layers3, Play, Plus, RotateCcw, Sparkles, Target, TimerReset, Trash2, Wand2 } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { useStudentStore } from '../store/studentStore';
import { useTaskStore } from '../store/taskStore';
import { useFileStore } from '../store/fileStore';
import { useUiStore } from '../store/uiStore';
import { fileService } from '../services/fileService';
import { toInputDateTime, formatShort } from '../utils/date';
import { pick } from '../utils/i18nHelpers';
import type { StudentMode, StudentSubject } from '../types/student';
import type { TaskCategory, TaskPriority } from '../types/task';

const modeOptions: Array<{ mode: StudentMode; ar: string; en: string; icon: string; category: TaskCategory; color: string; minutes: number }> = [
  { mode: 'study', ar: 'دراسة', en: 'Study', icon: '📚', category: 'study', color: '#38bdf8', minutes: 45 },
  { mode: 'exam', ar: 'اختبار', en: 'Exam', icon: '🧠', category: 'study', color: '#fb7185', minutes: 60 },
  { mode: 'institute', ar: 'معهد', en: 'Institute', icon: '🏫', category: 'institute', color: '#a78bfa', minutes: 90 },
  { mode: 'work', ar: 'عمل', en: 'Work', icon: '💼', category: 'work', color: '#f59e0b', minutes: 60 },
  { mode: 'reading', ar: 'قراءة', en: 'Reading', icon: '📖', category: 'study', color: '#34d399', minutes: 30 },
  { mode: 'coding', ar: 'برمجة', en: 'Coding', icon: '💻', category: 'project', color: '#60a5fa', minutes: 50 },
  { mode: 'personal', ar: 'شخصي', en: 'Personal', icon: '🌿', category: 'personal', color: '#22c55e', minutes: 25 }
];

type QuizItem = { question: string; correct: string; options: string[] };

type SessionState = { subjectId: string; remaining: number; total: number; running: boolean } | null;

function cleanText(text = '') {
  return text
    .replace(/PDF_FILE_UPLOADED_TEXT_EXTRACTION_NOT_AVAILABLE_IN_STATIC_MODE/g, '')
    .replace(/WORD_FILE_UPLOADED_TEXT_EXTRACTION_NOT_AVAILABLE_IN_STATIC_MODE/g, '')
    .replace(/POWERPOINT_FILE_UPLOADED_TEXT_EXTRACTION_NOT_AVAILABLE_IN_STATIC_MODE/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function sentencesFromText(text: string) {
  return cleanText(text)
    .split(/(?<=[.!؟?])\s+|[\n\r]+|؛/)
    .map((line) => line.trim())
    .filter((line) => line.length > 28)
    .slice(0, 40);
}

function keywordsFromText(text: string) {
  const stop = new Set(['this','that','with','from','have','will','about','into','which','there','their','because','should','would','could','very','على','إلى','الى','هذه','هذا','التي','الذي','ذلك','كما','وقد','ومن','وفي','كان','كانت','يكون','تكون','أو','في','من','عن','مع','هو','هي','أن','إن','كل','ثم']);
  const counts = new Map<string, number>();
  cleanText(text).replace(/[\d_<>()[\]{}.,:;!?"'`~@#$%^&*+=/\\|-]/g, ' ').split(/\s+/).forEach((word) => {
    const cleaned = word.trim();
    if (cleaned.length > 3 && !stop.has(cleaned.toLowerCase())) counts.set(cleaned, (counts.get(cleaned) || 0) + 1);
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([word]) => word);
}

function buildQuiz(text: string, locale: 'ar' | 'en'): QuizItem[] {
  const sentences = sentencesFromText(text);
  const keywords = keywordsFromText(text);
  if (!sentences.length) return [];
  const optionsPool = keywords.length >= 4 ? keywords : ['المفهوم', 'السبب', 'النتيجة', 'التعريف', 'Concept', 'Reason', 'Result'];
  return sentences.slice(0, 5).map((sentence, index) => {
    const correct = optionsPool[index % optionsPool.length];
    const distractors = optionsPool.filter((item) => item !== correct).slice(index, index + 3);
    const fallback = optionsPool.filter((item) => item !== correct).slice(0, 3);
    const options = [correct, ...(distractors.length >= 3 ? distractors : fallback)].slice(0, 4).sort((a, b) => a.localeCompare(b));
    return {
      question: locale === 'ar' ? `أي مفهوم يرتبط بهذه الفكرة؟ ${sentence.slice(0, 150)}...` : `Which concept is connected to this idea? ${sentence.slice(0, 150)}...`,
      correct,
      options
    };
  });
}

function levelName(points: number, locale: 'ar' | 'en') {
  if (points >= 1200) return pick(locale, 'خبير إنتاجية', 'Productivity Expert');
  if (points >= 800) return pick(locale, 'طالب محترف', 'Pro Student');
  if (points >= 400) return pick(locale, 'طالب نشيط', 'Active Student');
  return pick(locale, 'بداية قوية', 'Strong Start');
}

function modeConfig(mode: StudentMode) {
  return modeOptions.find((item) => item.mode === mode) || modeOptions[0];
}

export function StudentCenterPage() {
  const { locale } = useI18n();
  const subjects = useStudentStore((state) => state.subjects);
  const progress = useStudentStore((state) => state.progress);
  const addSubject = useStudentStore((state) => state.addSubject);
  const removeSubject = useStudentStore((state) => state.removeSubject);
  const addPoints = useStudentStore((state) => state.addPoints);
  const checkIn = useStudentStore((state) => state.checkIn);
  const tasks = useTaskStore((state) => state.tasks);
  const addTask = useTaskStore((state) => state.addTask);
  const files = useFileStore((state) => state.files);
  const refreshFiles = useFileStore((state) => state.refresh);
  const setView = useUiStore((state) => state.setView);

  const [selectedId, setSelectedId] = useState(subjects[0]?.id || '');
  const [newName, setNewName] = useState('');
  const [newMode, setNewMode] = useState<StudentMode>('study');
  const [noteText, setNoteText] = useState('');
  const [toast, setToast] = useState('');
  const [session, setSession] = useState<SessionState>(null);
  const [quiz, setQuiz] = useState<QuizItem[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!subjects.some((subject) => subject.id === selectedId)) setSelectedId(subjects[0]?.id || '');
  }, [selectedId, subjects]);

  useEffect(() => {
    if (!session?.running) return;
    const id = window.setInterval(() => {
      setSession((current) => {
        if (!current) return current;
        if (current.remaining <= 1) {
          addPoints(Math.max(20, Math.round(current.total / 60)));
          setToast(pick(locale, 'أحسنت! انتهت جلسة التركيز وتمت إضافة نقاط.', 'Great! Focus session finished and points were added.'));
          return null;
        }
        return { ...current, remaining: current.remaining - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session?.running, addPoints, locale]);

  const selectedSubject = useMemo(() => subjects.find((subject) => subject.id === selectedId) || subjects[0], [subjects, selectedId]);
  const subjectStats = useMemo(() => subjects.map((subject) => {
    const related = tasks.filter((task) => task.category === subject.category || task.tags.some((tag) => tag.toLowerCase().includes(subject.name.toLowerCase())) || task.title.toLowerCase().includes(subject.name.toLowerCase()));
    const done = related.filter((task) => task.status === 'done').length;
    const open = related.length - done;
    const minutes = related.reduce((sum, task) => sum + (Number(task.estimatedMinutes) || 0), 0);
    return { subject, related, done, open, minutes, completion: related.length ? Math.round((done / related.length) * 100) : 0 };
  }), [subjects, tasks]);

  const todayPlan = useMemo(() => {
    const open = tasks.filter((task) => task.status !== 'done').slice(0, 6);
    if (!open.length) return [pick(locale, 'ابدأ بإضافة مهمة أو إنشاء خطة من مركز الطالب.', 'Start by adding a task or generating a plan from Student Center.')];
    return open.map((task, index) => `${index + 1}. ${task.title} • ${formatShort(task.dueAt, locale)}`);
  }, [tasks, locale]);

  const studyText = useMemo(() => cleanText(files.map((file) => file.extractedText || file.studyInsight?.summary || '').join('\n')), [files]);
  const keywords = useMemo(() => keywordsFromText(studyText), [studyText]);
  const weeklyDays = useMemo(() => Array.from({ length: 5 }, (_, index) => {
    const date = new Date(Date.now() + index * 24 * 60 * 60 * 1000);
    const subject = subjects[index % Math.max(1, subjects.length)];
    return { date, subject };
  }), [subjects]);

  function show(text: string) {
    setToast(text);
    window.setTimeout(() => setToast(''), 3200);
  }

  function addNewSubject() {
    if (!newName.trim()) {
      show(pick(locale, 'اكتب اسم المادة أو المجال أولًا.', 'Write the subject or area name first.'));
      return;
    }
    const config = modeConfig(newMode);
    const id = addSubject({ name: newName.trim(), mode: newMode, category: config.category, icon: config.icon, color: config.color, targetMinutes: config.minutes });
    setSelectedId(id);
    setNewName('');
    show(pick(locale, 'تمت إضافة المادة بنجاح.', 'Subject added successfully.'));
  }

  function createPlan(subject = selectedSubject) {
    if (!subject) return;
    const config = modeConfig(subject.mode);
    const priority: TaskPriority = subject.mode === 'exam' ? 'urgent' : subject.mode === 'work' ? 'high' : 'medium';
    [0, 1, 2].forEach((day) => {
      const due = new Date(Date.now() + (day + 1) * 24 * 60 * 60 * 1000);
      due.setHours(day === 0 ? 18 : day === 1 ? 16 : 20, 0, 0, 0);
      addTask({
        title: pick(locale, `جلسة ${config.ar}: ${subject.name}`, `${config.en} session: ${subject.name}`),
        notes: pick(locale, 'خطة تلقائية من مركز الطالب: اقرأ، لخّص، اختبر نفسك، ثم راجع الأخطاء.', 'Auto plan from Student Center: read, summarize, quiz yourself, then review mistakes.'),
        dueAt: toInputDateTime(due),
        reminderAt: toInputDateTime(new Date(due.getTime() - 30 * 60 * 1000)),
        reminderMinutesBefore: 30,
        estimatedMinutes: subject.targetMinutes,
        priority,
        category: subject.category,
        tags: [subject.name, config.ar]
      });
    });
    addPoints(10);
    show(pick(locale, 'تم إنشاء 3 مهام ذكية لهذه المادة.', 'Created 3 smart tasks for this subject.'));
  }

  function saveStudyNote() {
    if (!selectedSubject || !noteText.trim()) {
      show(pick(locale, 'اختر مادة والصق نصًا للمذاكرة أولًا.', 'Choose a subject and paste study text first.'));
      return;
    }
    fileService.addTextNote(`${selectedSubject.icon} ${selectedSubject.name}`, noteText.trim());
    refreshFiles();
    setNoteText('');
    addPoints(5);
    show(pick(locale, 'تم حفظ النص داخل ملفات المذاكرة.', 'Text saved into study files.'));
  }

  function startSession(subject = selectedSubject) {
    if (!subject) return;
    setSession({ subjectId: subject.id, remaining: Math.max(60, subject.targetMinutes * 60), total: Math.max(60, subject.targetMinutes * 60), running: true });
    checkIn();
    show(pick(locale, 'بدأت جلسة تركيز تفاعلية.', 'Interactive focus session started.'));
  }

  function generateQuiz() {
    const built = buildQuiz(`${studyText}\n${noteText}`, locale);
    if (!built.length) {
      show(pick(locale, 'لا يوجد نص كافٍ للاختبار. ارفع ملف TXT أو الصق نص الدرس.', 'Not enough text for a quiz. Upload a TXT file or paste lesson text.'));
      return;
    }
    setQuiz(built);
    setQuizIndex(0);
    setSelectedAnswer('');
    setScore(0);
    show(pick(locale, 'تم تجهيز اختبار تفاعلي.', 'Interactive quiz is ready.'));
  }

  function answer(option: string) {
    if (!quiz[quizIndex] || selectedAnswer) return;
    setSelectedAnswer(option);
    if (option === quiz[quizIndex].correct) {
      setScore((value) => value + 1);
      addPoints(3);
    }
  }

  function nextQuestion() {
    if (quizIndex + 1 >= quiz.length) {
      addPoints(score >= Math.ceil(quiz.length * 0.6) ? 20 : 8);
      show(pick(locale, `انتهى الاختبار. درجتك ${score}/${quiz.length}.`, `Quiz finished. Score ${score}/${quiz.length}.`));
      return;
    }
    setQuizIndex((value) => value + 1);
    setSelectedAnswer('');
  }

  const activeSubject = session ? subjects.find((subject) => subject.id === session.subjectId) : undefined;
  const sessionPercent = session ? Math.round(((session.total - session.remaining) / session.total) * 100) : 0;
  const currentQuiz = quiz[quizIndex];

  return (
    <section className="page student-page">
      <header className="page-header student-hero">
        <div>
          <p className="eyebrow">Student Pro</p>
          <h1>{pick(locale, 'مركز الطالب التفاعلي', 'Interactive Student Center')}</h1>
          <p className="muted">{pick(locale, 'مواد، ملفات، اختبارات، جلسات تركيز، نقاط، وخطة أسبوعية في مكان واحد بدون الاعتماد على API.', 'Subjects, files, quizzes, focus sessions, points, and weekly planning in one API-free workspace.')}</p>
        </div>
        <div className="student-level-card card">
          <Award size={24}/>
          <strong>{levelName(progress.points, locale)}</strong>
          <span>{progress.points} XP • 🔥 {progress.streak}</span>
        </div>
      </header>

      {toast && <div className="student-toast"><Sparkles size={16}/>{toast}</div>}

      <div className="student-grid-top">
        <article className="card student-command-card">
          <div className="section-title"><h2><FolderPlus size={18}/> {pick(locale, 'إضافة مادة أو مجال', 'Add a subject or area')}</h2></div>
          <div className="student-form-row">
            <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={pick(locale, 'مثال: الإحصاء، الإنجليزي، العمل...', 'Example: Statistics, English, Work...')}/>
            <select className="input" value={newMode} onChange={(e) => setNewMode(e.target.value as StudentMode)}>
              {modeOptions.map((mode) => <option key={mode.mode} value={mode.mode}>{locale === 'ar' ? mode.ar : mode.en}</option>)}
            </select>
            <button className="primary-btn" onClick={addNewSubject}><Plus size={16}/> {pick(locale, 'إضافة', 'Add')}</button>
          </div>
          <div className="quick-study-actions">
            <button className="btn" onClick={() => createPlan()}><Wand2 size={16}/> {pick(locale, 'أنشئ خطة للمادة المحددة', 'Create plan for selected subject')}</button>
            <button className="btn" onClick={() => setView('assistant')}><Brain size={16}/> {pick(locale, 'افتح المساعد', 'Open assistant')}</button>
            <button className="btn" onClick={generateQuiz}><Layers3 size={16}/> {pick(locale, 'اختبار من الملفات', 'Quiz from files')}</button>
          </div>
        </article>

        <article className="card stability-card">
          <div className="section-title"><h2><Gauge size={18}/> {pick(locale, 'حماية الاستقرار', 'Stability guard')}</h2></div>
          <p className="muted">{pick(locale, 'تمت إضافة طبقة حماية تمنع انهيار الموقع كاملًا إذا حدث خطأ في أحد الفروع.', 'A protection layer prevents the whole app from crashing if one branch has an error.')}</p>
          <div className="stability-list">
            <span><CheckCircle2 size={14}/> {pick(locale, 'حفظ محلي آمن', 'Safe local storage')}</span>
            <span><CheckCircle2 size={14}/> {pick(locale, 'اختبارات تفاعل', 'Interaction tests')}</span>
            <span><CheckCircle2 size={14}/> {pick(locale, 'واجهة متجاوبة', 'Responsive layout')}</span>
          </div>
        </article>
      </div>

      <div className="subject-grid">
        {subjectStats.map(({ subject, open, done, completion, minutes }) => (
          <button type="button" key={subject.id} className={`subject-card ${selectedSubject?.id === subject.id ? 'active' : ''}`} onClick={() => setSelectedId(subject.id)} style={{ '--subject-color': subject.color } as CSSProperties}>
            <span className="subject-icon">{subject.icon}</span>
            <strong>{subject.name}</strong>
            <small>{locale === 'ar' ? modeConfig(subject.mode).ar : modeConfig(subject.mode).en}</small>
            <div className="subject-progress"><span style={{ width: `${completion}%` }}/></div>
            <div className="subject-stats"><span>{open} {pick(locale, 'مفتوحة', 'open')}</span><span>{done} {pick(locale, 'مكتملة', 'done')}</span><span>{minutes}m</span></div>
          </button>
        ))}
      </div>

      <div className="student-main-layout">
        <article className="card study-room-card">
          <div className="section-title">
            <h2><BookOpenCheck size={18}/> {selectedSubject ? `${selectedSubject.icon} ${selectedSubject.name}` : pick(locale, 'غرفة المذاكرة', 'Study room')}</h2>
            {selectedSubject && <button className="icon-btn danger" onClick={() => removeSubject(selectedSubject.id)} aria-label="delete subject"><Trash2 size={16}/></button>}
          </div>
          <textarea className="input study-textarea" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder={pick(locale, 'الصق نص الدرس هنا، ثم احفظه أو أنشئ اختبارًا تفاعليًا منه.', 'Paste lesson text here, then save it or create an interactive quiz from it.')}/>
          <div className="actions">
            <button className="btn" onClick={saveStudyNote}><FileText size={16}/> {pick(locale, 'حفظ كمادة مذاكرة', 'Save as study material')}</button>
            <button className="btn" onClick={() => startSession()}><Play size={16}/> {pick(locale, 'ابدأ جلسة', 'Start session')}</button>
            <button className="btn" onClick={generateQuiz}><Brain size={16}/> {pick(locale, 'اختبرني', 'Quiz me')}</button>
          </div>
          {keywords.length > 0 && <div className="keyword-cloud">{keywords.slice(0, 10).map((keyword) => <span key={keyword}>{keyword}</span>)}</div>}
        </article>

        <article className="card focus-session-card">
          <div className="section-title"><h2><TimerReset size={18}/> {pick(locale, 'جلسة التركيز', 'Focus session')}</h2></div>
          {session ? (
            <>
              <div className="session-ring" style={{ '--progress': `${sessionPercent}%` } as CSSProperties}><strong>{Math.ceil(session.remaining / 60)}</strong><span>{pick(locale, 'دقيقة', 'min')}</span></div>
              <p className="muted">{activeSubject?.name || pick(locale, 'جلسة نشطة', 'Active session')}</p>
              <div className="actions">
                <button className="btn" onClick={() => setSession((current) => current ? { ...current, running: !current.running } : current)}>{session.running ? pick(locale, 'إيقاف مؤقت', 'Pause') : pick(locale, 'متابعة', 'Resume')}</button>
                <button className="btn danger" onClick={() => setSession(null)}>{pick(locale, 'إنهاء', 'End')}</button>
              </div>
            </>
          ) : (
            <div className="empty-mini"><Target size={32}/><p>{pick(locale, 'اختر مادة واضغط ابدأ جلسة.', 'Choose a subject and start a session.')}</p></div>
          )}
        </article>

        <article className="card quiz-card-pro">
          <div className="section-title"><h2><GraduationCap size={18}/> {pick(locale, 'اختبار تفاعلي', 'Interactive quiz')}</h2><button className="btn" onClick={generateQuiz}><RotateCcw size={16}/> {pick(locale, 'توليد', 'Generate')}</button></div>
          {currentQuiz ? (
            <div className="quiz-box">
              <p className="muted">{pick(locale, `السؤال ${quizIndex + 1} من ${quiz.length}`, `Question ${quizIndex + 1} of ${quiz.length}`)} • {score}/{quiz.length}</p>
              <h3>{currentQuiz.question}</h3>
              <div className="quiz-options">
                {currentQuiz.options.map((option) => {
                  const state = !selectedAnswer ? '' : option === currentQuiz.correct ? 'correct' : option === selectedAnswer ? 'wrong' : '';
                  return <button key={option} className={`quiz-option ${state}`} onClick={() => answer(option)}>{option}</button>;
                })}
              </div>
              {selectedAnswer && <button className="primary-btn" onClick={nextQuestion}>{quizIndex + 1 >= quiz.length ? pick(locale, 'إنهاء الاختبار', 'Finish quiz') : pick(locale, 'السؤال التالي', 'Next question')}</button>}
            </div>
          ) : <div className="empty-mini"><Brain size={32}/><p>{pick(locale, 'ارفع ملفًا أو الصق نصًا ثم اضغط توليد.', 'Upload a file or paste text, then generate.')}</p></div>}
        </article>
      </div>

      <div className="student-main-layout lower">
        <article className="card weekly-plan-card">
          <div className="section-title"><h2><CalendarClock size={18}/> {pick(locale, 'خطة أسبوعية مقترحة', 'Suggested weekly plan')}</h2></div>
          <div className="week-mini-grid">
            {weeklyDays.map(({ date, subject }, index) => (
              <div key={`${date.toISOString()}-${subject?.id || index}`}>
                <strong>{new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', { weekday: 'short', day: 'numeric' }).format(date)}</strong>
                <span>{subject ? `${subject.icon} ${subject.name}` : pick(locale, 'مراجعة عامة', 'General review')}</span>
                <small>{subject?.targetMinutes || 30} {pick(locale, 'دقيقة', 'min')}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="card today-missions-card">
          <div className="section-title"><h2><Flame size={18}/> {pick(locale, 'مهام اليوم الذكية', 'Smart missions today')}</h2></div>
          <div className="mission-list">{todayPlan.map((line) => <span key={line}>{line}</span>)}</div>
        </article>
      </div>
    </section>
  );
}
