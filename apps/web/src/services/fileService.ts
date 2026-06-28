import type { AttachmentKind, TaskAttachment } from '../types/file';

const KEY = 'taskflow.attachments.study.v2';
const MAX_EXTRACTED_CHARS = 180_000;
const MAX_DATA_URL_BYTES = 2_500_000;

function read(): TaskAttachment[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function write(items: TaskAttachment[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

function kindFromFile(file: File): AttachmentKind {
  const name = file.name.toLowerCase();
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('audio/')) return 'audio';
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.includes('presentation') || name.endsWith('.ppt') || name.endsWith('.pptx')) return 'presentation';
  if (file.type.includes('spreadsheet') || name.endsWith('.xlsx') || name.endsWith('.xls') || name.endsWith('.csv')) return 'spreadsheet';
  if (file.type.includes('pdf') || file.type.includes('document') || name.endsWith('.doc') || name.endsWith('.docx') || name.endsWith('.pdf')) return 'document';
  if (file.type.startsWith('text/') || ['.txt', '.md', '.json', '.csv', '.html', '.htm', '.xml'].some((ext) => name.endsWith(ext))) return 'text';
  if (name.endsWith('.zip') || name.endsWith('.rar') || name.endsWith('.7z')) return 'archive';
  return 'other';
}

async function toDataUrl(file: File): Promise<string | undefined> {
  if (file.size > MAX_DATA_URL_BYTES && !file.type.startsWith('image/')) return undefined;
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

async function extractText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  const readable = file.type.startsWith('text/') || ['.txt', '.md', '.json', '.csv', '.html', '.htm', '.xml'].some((ext) => name.endsWith(ext));
  if (!readable) {
    if (name.endsWith('.pdf')) return 'PDF_FILE_UPLOADED_TEXT_EXTRACTION_NOT_AVAILABLE_IN_STATIC_MODE';
    if (name.endsWith('.docx') || name.endsWith('.doc')) return 'WORD_FILE_UPLOADED_TEXT_EXTRACTION_NOT_AVAILABLE_IN_STATIC_MODE';
    if (name.endsWith('.pptx') || name.endsWith('.ppt')) return 'POWERPOINT_FILE_UPLOADED_TEXT_EXTRACTION_NOT_AVAILABLE_IN_STATIC_MODE';
    return '';
  }
  try {
    const text = await file.text();
    return text.slice(0, MAX_EXTRACTED_CHARS);
  } catch {
    return '';
  }
}

function keywordsFromText(text: string) {
  const cleaned = text
    .replace(/[\d_<>()[\]{}.,:;!?"'`~@#$%^&*+=/\\|-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !['this','that','with','from','have','will','your','about','كان','على','إلى','الى','هذه','هذا','التي','الذي','ذلك','كما','وقد','ومن','وفي'].includes(w.toLowerCase()));
  const counts = new Map<string, number>();
  cleaned.forEach((word) => counts.set(word, (counts.get(word) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([word]) => word);
}

function buildSummary(text: string, name: string) {
  if (!text || text.includes('TEXT_EXTRACTION_NOT_AVAILABLE')) return '';
  const sentences = text.replace(/\s+/g, ' ').split(/(?<=[.!؟?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const selected = sentences.slice(0, 4).join(' ');
  return selected || `Study file: ${name}`;
}

export const fileService = {
  list: () => read(),

  async addFromFile(file: File, taskId?: string): Promise<TaskAttachment> {
    const kind = kindFromFile(file);
    const [dataUrl, extractedText] = await Promise.all([toDataUrl(file), extractText(file)]);
    const item: TaskAttachment = {
      id: crypto.randomUUID(),
      taskId,
      name: file.name,
      kind,
      mime: file.type,
      size: file.size,
      createdAt: new Date().toISOString(),
      dataUrl,
      extractedText,
      studyInsight: {
        summary: buildSummary(extractedText, file.name),
        keywords: keywordsFromText(extractedText),
        extractedAt: new Date().toISOString()
      }
    };
    write([item, ...read()]);
    return item;
  },

  addTextNote(name: string, text: string, taskId?: string): TaskAttachment {
    const item: TaskAttachment = {
      id: crypto.randomUUID(),
      taskId,
      name: name || 'Study note',
      kind: 'text',
      mime: 'text/plain',
      size: new Blob([text]).size,
      createdAt: new Date().toISOString(),
      extractedText: text.slice(0, MAX_EXTRACTED_CHARS),
      studyInsight: {
        summary: buildSummary(text, name || 'Study note'),
        keywords: keywordsFromText(text),
        extractedAt: new Date().toISOString()
      }
    };
    write([item, ...read()]);
    return item;
  },

  addLink(url: string, name = 'External link', taskId?: string): TaskAttachment {
    const item = { id: crypto.randomUUID(), taskId, name, kind: 'link' as const, size: 0, createdAt: new Date().toISOString(), url };
    write([item, ...read()]);
    return item;
  },

  remove(id: string) {
    write(read().filter((x) => x.id !== id));
  },

  clear() {
    write([]);
  },

  replace(items: TaskAttachment[]) {
    write(Array.isArray(items) ? items : []);
  }
};
