import { FileText, Link as LinkIcon, Trash2, UploadCloud } from 'lucide-react';
import { fileService } from '../services/fileService';
import { useFileStore } from '../store/fileStore';
import { useUiStore } from '../store/uiStore';
import { useI18n } from '../i18n/useI18n';
import { formatLocalDate, pick } from '../utils/i18nHelpers';

export function FilesPage() {
  const { locale } = useI18n();
  const files = useFileStore((s) => s.files);
  const refresh = useFileStore((s) => s.refresh);
  const remove = useFileStore((s) => s.remove);
  const setView = useUiStore((s) => s.setView);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files || []);
    for (const file of picked) await fileService.addFromFile(file);
    refresh();
    e.target.value = '';
  }

  function addLink() {
    const url = prompt(pick(locale, 'الصق الرابط هنا', 'Paste the link here'));
    if (url) {
      fileService.addLink(url, url);
      refresh();
    }
  }

  function addNote() {
    const text = prompt(pick(locale, 'الصق نص الدرس أو الملاحظة هنا', 'Paste lesson text or notes here'));
    if (text) {
      fileService.addTextNote(pick(locale, 'ملاحظة مذاكرة', 'Study note'), text);
      refresh();
    }
  }

  return (
    <section className="page files-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">{pick(locale, 'مركز المعرفة', 'Knowledge center')}</p>
          <h1>{pick(locale, 'الملفات والمواد الدراسية', 'Files and study materials')}</h1>
          <p className="muted">
            {pick(
              locale,
              'ارفع ملفاتك ليستفيد منها المساعد في التلخيص والأسئلة والمذاكرة. النصوص و CSV و MD تُقرأ مباشرة، أما PDF وWord فتحفظ ويمكنك لصق النص للمذاكرة.',
              'Upload files so the assistant can use them for summaries, quizzes, and studying. TXT, CSV, and MD are read directly; PDF and Word are stored, and you can paste their text for study mode.'
            )}
          </p>
        </div>
        <div className="row actions">
          <label className="btn primary"><UploadCloud size={16}/> {pick(locale, 'رفع ملفات', 'Upload files')}<input hidden type="file" multiple onChange={onFile}/></label>
          <button className="btn" onClick={addNote}><FileText size={16}/> {pick(locale, 'إضافة نص', 'Add text')}</button>
          <button className="btn" onClick={addLink}><LinkIcon size={16}/> {pick(locale, 'إضافة رابط', 'Add link')}</button>
          <button className="btn" onClick={() => setView('assistant')}>{pick(locale, 'فتح المساعد', 'Open assistant')}</button>
        </div>
      </div>

      <div className="grid cards-grid">
        {files.length === 0 && <article className="card empty-state">{pick(locale, 'لم ترفع أي ملفات بعد.', 'No files uploaded yet.')}</article>}
        {files.map((file) => (
          <article className="card file-card" key={file.id}>
            <div className="card-top">
              <strong>{file.name}</strong>
              <button className="icon-btn" onClick={() => remove(file.id)} aria-label={pick(locale, 'حذف', 'Delete')}><Trash2 size={16}/></button>
            </div>
            <p className="muted">{file.kind} · {Math.round(file.size / 1024)} KB · {formatLocalDate(file.createdAt, locale)}</p>
            {file.dataUrl && file.kind === 'image' ? <img className="file-preview" src={file.dataUrl} alt={file.name}/> : null}
            {file.studyInsight?.summary ? <p className="file-summary">{file.studyInsight.summary}</p> : null}
            {file.extractedText?.includes('TEXT_EXTRACTION_NOT_AVAILABLE') ? (
              <p className="warning-text">{pick(locale, 'تم حفظ الملف، لكن استخراج نص PDF/Word يحتاج لصق النص أو تشغيل نسخة API مستقبلًا.', 'The file is saved, but PDF/Word text extraction needs pasted text or a future API build.')}</p>
            ) : null}
            {file.studyInsight?.keywords?.length ? <div className="tag-row">{file.studyInsight.keywords.slice(0, 6).map((k) => <span className="tag" key={k}>{k}</span>)}</div> : null}
            {file.url ? <a className="btn" href={file.url} target="_blank" rel="noreferrer">{pick(locale, 'فتح الرابط', 'Open link')}</a> : null}
          </article>
        ))}
      </div>
    </section>
  );
}
