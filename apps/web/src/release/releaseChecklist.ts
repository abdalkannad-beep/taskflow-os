
import { ShieldCheck, Gauge, TestTube2, FileCheck2 } from 'lucide-react';
export const releaseMetrics = [
  { key:'security', icon:ShieldCheck, value:'جاهز', labelEn:'Security layer', labelAr:'طبقة الأمان', hintEn:'JWT, session guard and policy docs', hintAr:'JWT وحماية الجلسات ووثائق السياسات' },
  { key:'quality', icon:TestTube2, value:'جودة', labelEn:'Quality gate', labelAr:'بوابة الجودة', hintEn:'Tests, typecheck and build validation', hintAr:'اختبارات وفحص TypeScript وبناء' },
  { key:'docs', icon:FileCheck2, value:'توثيق', labelEn:'Documentation', labelAr:'التوثيق', hintEn:'Architecture, deployment and release notes', hintAr:'المعمارية والنشر وملاحظات الإصدار' },
  { key:'perf', icon:Gauge, value:'سريع', labelEn:'Performance path', labelAr:'مسار الأداء', hintEn:'PWA cache, offline shell and split-ready structure', hintAr:'كاش PWA والعمل دون اتصال وهيكل جاهز للتقسيم' }
];
export const releaseChecklist = [
  {id:'architecture', status:'done', titleEn:'Monorepo architecture reviewed', titleAr:'مراجعة معمارية Monorepo', descriptionEn:'Web, API, desktop, docs, scripts and CI are separated clearly.', descriptionAr:'تم فصل الواجهة والخادم وسطح المكتب والتوثيق والسكريبتات وCI بوضوح.'},
  {id:'build', status:'done', titleEn:'Production build path', titleAr:'مسار بناء الإنتاج', descriptionEn:'The web app has build, test, typecheck and validate scripts.', descriptionAr:'توجد أوامر بناء واختبار وفحص نوعي وتحقق للإنتاج.'},
  {id:'security', status:'done', titleEn:'Security baseline', titleAr:'خط أساس للأمان', descriptionEn:'JWT foundation, CORS policy notes, session guard and backup safety are documented.', descriptionAr:'تأسيس JWT وملاحظات CORS وحماية الجلسات وسلامة النسخ الاحتياطي موثقة.'},
  {id:'observability', status:'warning', titleEn:'Observability prepared', titleAr:'المراقبة مهيأة', descriptionEn:'Local telemetry and error reporter exist; external production sink is still configurable.', descriptionAr:'توجد مراقبة محلية ومراسل أخطاء، ومصدر الإنتاج الخارجي قابل للتهيئة لاحقًا.'},
  {id:'release', status:'done', titleEn:'Release candidate docs', titleAr:'توثيق الإصدار المرشح', descriptionEn:'Release notes, deployment guide and QA checklist are included.', descriptionAr:'تم تضمين ملاحظات الإصدار ودليل النشر وقائمة اختبار الجودة.'}
] as const;
export const securityItems = [
  {id:'auth', titleEn:'Authentication', titleAr:'تسجيل الدخول', descriptionEn:'JWT authentication foundation with session guard on the frontend.', descriptionAr:'تأسيس JWT مع حماية الجلسة في الواجهة.'},
  {id:'storage', titleEn:'Local storage safety', titleAr:'سلامة التخزين المحلي', descriptionEn:'User data export/import paths are separated from runtime preferences.', descriptionAr:'تم فصل مسارات التصدير والاستيراد عن تفضيلات التشغيل.'},
  {id:'uploads', titleEn:'Upload hygiene', titleAr:'تنظيف المرفقات', descriptionEn:'Backend file names are sanitized before being written to disk.', descriptionAr:'يتم تنظيف أسماء الملفات قبل حفظها في الخادم.'},
  {id:'policy', titleEn:'Production policy', titleAr:'سياسة الإنتاج', descriptionEn:'Security checklist describes secrets, HTTPS, CORS and backup handling.', descriptionAr:'قائمة الأمان توضّح الأسرار وHTTPS وCORS والتعامل مع النسخ الاحتياطي.'}
] as const;
