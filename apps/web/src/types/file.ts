export type AttachmentKind = 'image' | 'document' | 'audio' | 'video' | 'archive' | 'link' | 'text' | 'spreadsheet' | 'presentation' | 'other';

export interface StudyInsight {
  summary?: string;
  keywords?: string[];
  questionCount?: number;
  extractedAt?: string;
}

export interface TaskAttachment {
  id: string;
  taskId?: string;
  projectId?: string;
  name: string;
  kind: AttachmentKind;
  mime?: string;
  size: number;
  createdAt: string;
  dataUrl?: string;
  url?: string;
  note?: string;
  extractedText?: string;
  studyInsight?: StudyInsight;
}
