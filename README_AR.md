# ملاحظة مهمة للتشغيل عبر Go Server / Live Server

إذا كنت تستخدم VS Code Go Server أو Live Server، لا تشغل `apps/web/index.html`.
شغّل `index.html` الموجود في جذر المشروع، أو افتح مجلد `GO_SERVER_READY` وشغّل `index.html` منه.
هذه نسخة ثابتة مبنية مسبقًا وتعمل بدون `npm run dev`.

---

# TaskFlow OS Real Build — نسخة معدلة تعمل

هذه النسخة هي Sprint 12 / v1.0 Release Candidate بعد إصلاح أخطاء التشغيل والبناء.

## طريقة التشغيل السريعة على Windows
1. فك الضغط عن الملف.
2. افتح المجلد.
3. اضغط مرتين على الملف:
   `START_HERE_RUN_WEBSITE.bat`
4. انتظر حتى تفتح نافذتان: واحدة للـ API وواحدة للموقع.
5. افتح الرابط:
   `http://127.0.0.1:5173`
6. للدخول السريع بدون حساب اضغط:
   `Enter Demo Mode / دخول تجريبي`

## طريقة التشغيل اليدوية
```bash
npm install
npm run dev
```

وفي نافذة ثانية شغّل الـ API:
```bash
cd apps/api
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## ما تم إصلاحه
- إصلاح خطأ TypeScript في خدمة التحليلات.
- إضافة وضع Demo Mode حتى يعمل الموقع بدون تسجيل أو API.
- تحسين قراءة بيانات المستخدم من LocalStorage حتى لا ينهار التطبيق إذا تلفت البيانات.
- توحيد رابط الـ API من ملف الإعدادات بدل الروابط الثابتة.
- إصلاح سكربتات التشغيل من الجذر ومن داخل مجلد الويب.
- إضافة اختبار Smoke Test للتأكد من أن واجهة الموقع تظهر بدون انهيار.
- تجهيز ملف تشغيل مباشر للموقع على Windows وملف تشغيل لـ macOS/Linux.

## التحقق
تم تشغيل:
```bash
npm run validate
```
وكانت النتيجة ناجحة.

وتم تشغيل اختبارات الـ API:
```bash
cd apps/api
python -m pytest -q
```
وكانت النتيجة ناجحة.
