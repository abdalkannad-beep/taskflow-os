import type { Task } from '../types/task';
import type { TaskAttachment } from '../types/file';
import { env } from '../config/env';
import { taskScore, isOverdue } from '../utils/taskSelectors';

export type StudyIntent = 'auto' | 'summary' | 'quiz' | 'flashcards' | 'explain' | 'study-plan';
export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
}

export interface AssistantInput {
  message: string;
  tasks: Task[];
  locale: 'ar' | 'en';
  files?: TaskAttachment[];
  intent?: StudyIntent;
  history?: ChatMessage[];
}

export async function askAssistant(input: AssistantInput): Promise<string> {
  try {
    const res = await fetch(`${env.apiBaseUrl}/assistant/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });
    if (res.ok) {
      const data = await res.json();
      return data.answer || data.message || localAnswer(input);
    }
  } catch {}
  return localAnswer(input);
}

function isArabic(locale: 'ar' | 'en') {
  return locale === 'ar';
}

function cleanText(text = '') {
  return text
    .replace(/PDF_FILE_UPLOADED_TEXT_EXTRACTION_NOT_AVAILABLE_IN_STATIC_MODE/g, '')
    .replace(/WORD_FILE_UPLOADED_TEXT_EXTRACTION_NOT_AVAILABLE_IN_STATIC_MODE/g, '')
    .replace(/POWERPOINT_FILE_UPLOADED_TEXT_EXTRACTION_NOT_AVAILABLE_IN_STATIC_MODE/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getStudyText(files: TaskAttachment[] = [], message = '') {
  const textFromFiles = files.map((file) => cleanText(file.extractedText || '')).filter(Boolean).join('\n\n');
  return cleanText(`${textFromFiles}\n\n${message}`);
}

function getSentences(text: string) {
  return cleanText(text)
    .split(/(?<=[.!؟?])\s+|[\n\r]+|؛/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25)
    .slice(0, 80);
}

function getKeywords(text: string) {
  const stop = new Set(['this','that','with','from','have','will','your','about','into','which','there','their','because','should','would','could','also','more','very','على','إلى','الى','هذه','هذا','التي','الذي','ذلك','كما','وقد','ومن','وفي','كان','كانت','يكون','تكون','أو','في','من','عن','مع','هو','هي','أن','إن']);
  const words = cleanText(text)
    .replace(/[\d_<>()[\]{}.,:;!?"'`~@#$%^&*+=/\\|-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 3 && !stop.has(w.toLowerCase()));
  const counts = new Map<string, number>();
  words.forEach((word) => counts.set(word, (counts.get(word) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([word]) => word);
}

function detectIntent(input: AssistantInput): StudyIntent {
  if (input.intent && input.intent !== 'auto') return input.intent;
  const msg = input.message.toLowerCase();
  if (/quiz|test|questions|mcq|اختبار|اسئلة|أسئلة|سؤال/.test(msg)) return 'quiz';
  if (/flash|card|بطاق|فلاش/.test(msg)) return 'flashcards';
  if (/summar|summary|لخص|تلخيص|ملخص/.test(msg)) return 'summary';
  if (/plan|schedule|ذاكر|مذاكرة|خطة/.test(msg)) return 'study-plan';
  if (/explain|اشرح|شرح|وضح/.test(msg)) return 'explain';
  return 'auto';
}

function buildSummary(text: string, locale: 'ar' | 'en') {
  const ar = isArabic(locale);
  const sentences = getSentences(text);
  if (!sentences.length) {
    return ar
      ? 'لم أجد نصًا قابلًا للتحليل داخل الملفات. ارفع ملف TXT/CSV/MD أو الصق النص في مربع الملاحظات، أما PDF وWord في هذه النسخة الثابتة يتم حفظهما لكن لا يتم استخراج النص منهما تلقائيًا.'
      : 'I could not find extractable text inside the files. Upload TXT/CSV/MD or paste the content as a note. In this static build, PDF and Word files are stored, but their text is not extracted automatically.';
  }
  const keywords = getKeywords(text);
  const main = sentences.slice(0, 6);
  return ar
    ? `**ملخص سريع للمذاكرة**\n\n${main.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n**الكلمات المهمة:** ${keywords.join('، ') || 'غير محددة'}\n\n**نصيحة:** ابدأ بحفظ التعاريف والكلمات المهمة، ثم اختبر نفسك بالأسئلة.`
    : `**Quick study summary**\n\n${main.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n**Key terms:** ${keywords.join(', ') || 'Not detected'}\n\n**Tip:** Start with definitions and key terms, then test yourself with questions.`;
}

function buildQuiz(text: string, locale: 'ar' | 'en') {
  const ar = isArabic(locale);
  const sentences = getSentences(text).slice(0, 8);
  const keywords = getKeywords(text);
  if (!sentences.length) return buildSummary(text, locale);
  const questions = sentences.slice(0, 5).map((sentence, index) => {
    const keyword = keywords[index] || (ar ? 'المفهوم الرئيس' : 'the main concept');
    if (ar) {
      return `**س${index + 1}: ما المقصود بـ ${keyword}؟**\nج: ${sentence}\n`;
    }
    return `**Q${index + 1}: What does ${keyword} mean?**\nA: ${sentence}\n`;
  });
  const tf = sentences.slice(5, 8).map((sentence, index) => ar
    ? `**صح أو خطأ ${index + 1}:** ${sentence}\nالإجابة: صحيح، إذا وردت العبارة في الدرس بهذا المعنى.\n`
    : `**True/False ${index + 1}:** ${sentence}\nAnswer: True, if the statement matches the lesson meaning.\n`);
  return ar ? `**أسئلة مذاكرة من الملف**\n\n${questions.concat(tf).join('\n')}` : `**Study questions from the file**\n\n${questions.concat(tf).join('\n')}`;
}

function buildFlashcards(text: string, locale: 'ar' | 'en') {
  const ar = isArabic(locale);
  const sentences = getSentences(text);
  const keywords = getKeywords(text).slice(0, 8);
  if (!keywords.length || !sentences.length) return buildSummary(text, locale);
  const cards = keywords.map((keyword, index) => {
    const answer = sentences.find((s) => s.toLowerCase().includes(keyword.toLowerCase())) || sentences[index % sentences.length];
    return ar
      ? `**بطاقة ${index + 1}**\nالوجه: ${keyword}\nالخلف: ${answer}`
      : `**Card ${index + 1}**\nFront: ${keyword}\nBack: ${answer}`;
  });
  return ar ? `**بطاقات مراجعة**\n\n${cards.join('\n\n')}` : `**Flashcards**\n\n${cards.join('\n\n')}`;
}

function buildStudyPlan(text: string, tasks: Task[], locale: 'ar' | 'en') {
  const ar = isArabic(locale);
  const sentences = getSentences(text);
  const open = tasks.filter((task) => task.status !== 'done');
  const parts = ar
    ? [
        '**خطة مذاكرة مقترحة**',
        '1. 15 دقيقة: قراءة سريعة للعناوين والكلمات المهمة.',
        `2. 25 دقيقة: تلخيص أول ${Math.min(4, Math.max(1, sentences.length))} أفكار رئيسية من الملف.`,
        '3. 20 دقيقة: حل أسئلة قصيرة من غير النظر للملف.',
        '4. 10 دقائق: مراجعة الأخطاء وتحويلها إلى بطاقات حفظ.',
        open.length ? `5. اربط المذاكرة بمهامك المفتوحة: لديك ${open.length} مهام، ابدأ بالأقرب موعدًا.` : '5. لا توجد مهام مفتوحة كثيرة، اجعل الجلسة للمراجعة المركزة.'
      ]
    : [
        '**Suggested study plan**',
        '1. 15 minutes: skim headings and key terms.',
        `2. 25 minutes: summarize the first ${Math.min(4, Math.max(1, sentences.length))} main ideas from the file.`,
        '3. 20 minutes: answer short questions without looking at the file.',
        '4. 10 minutes: review mistakes and turn them into flashcards.',
        open.length ? `5. Connect this with your open tasks: you have ${open.length} open tasks, start with the closest deadline.` : '5. You do not have many open tasks, so use the session for focused review.'
      ];
  return parts.join('\n');
}

function buildExplanation(text: string, message: string, locale: 'ar' | 'en') {
  const ar = isArabic(locale);
  const sentences = getSentences(text);
  const keywords = getKeywords(`${message}\n${text}`);
  const relevant = sentences.filter((sentence) => keywords.some((k) => sentence.toLowerCase().includes(k.toLowerCase()))).slice(0, 5);
  const base = relevant.length ? relevant : sentences.slice(0, 5);
  if (!base.length) return buildSummary(text, locale);
  return ar
    ? `**شرح مبسط**\n\n${base.map((s) => `- ${s}`).join('\n')}\n\nبمعنى أبسط: ركّز على العلاقة بين المصطلحات، ثم اكتبها بكلماتك كأنك تشرحها لطالب آخر.`
    : `**Simple explanation**\n\n${base.map((s) => `- ${s}`).join('\n')}\n\nIn simpler words: focus on how the terms connect, then rewrite the idea in your own words as if you are teaching another student.`;
}

function buildTaskAnswer({ tasks, locale }: AssistantInput) {
  const open = tasks.filter((t) => t.status !== 'done');
  const overdue = open.filter(isOverdue);
  const next = [...open].sort((a, b) => taskScore(b) - taskScore(a))[0];
  if (locale === 'ar') {
    return `لديك ${open.length} مهام مفتوحة، منها ${overdue.length} متأخرة. ${next ? `أنصحك بالبدء بـ: ${next.title} لأنها الأعلى أولوية الآن.` : 'لا توجد مهمة عاجلة الآن.'}`;
  }
  return `You have ${open.length} open tasks, including ${overdue.length} overdue. ${next ? `Start with: ${next.title}. It has the strongest priority score now.` : 'No urgent task right now.'}`;
}

export function localAnswer(input: AssistantInput) {
  const intent = detectIntent(input);
  const studyText = getStudyText(input.files, input.message);
  const hasFiles = (input.files || []).length > 0;
  const hasStudyText = cleanText(studyText).length > 80;

  if (hasFiles || hasStudyText || intent !== 'auto') {
    if (intent === 'summary') return buildSummary(studyText, input.locale);
    if (intent === 'quiz') return buildQuiz(studyText, input.locale);
    if (intent === 'flashcards') return buildFlashcards(studyText, input.locale);
    if (intent === 'study-plan') return buildStudyPlan(studyText, input.tasks, input.locale);
    if (intent === 'explain') return buildExplanation(studyText, input.message, input.locale);
    if (hasStudyText) return buildSummary(studyText, input.locale);
  }

  return buildTaskAnswer(input);
}
