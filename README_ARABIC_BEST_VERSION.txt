TaskFlow OS - النسخة العربية الأفضل

طريقة التشغيل عبر VS Code Go Server:
1) فك الضغط عن الملف.
2) افتح مجلد GO_SERVER_READY داخل VS Code.
3) شغل Go Server على ملف index.html.
4) عند صفحة الدخول اضغط: دخول تجريبي.

ملاحظات مهمة:
- لا تشغل apps/web/index.html عبر Go Server لأنه ملف تطوير يحتاج Vite.
- نسخة GO_SERVER_READY مبنية مسبقاً وتعمل كملفات ثابتة.
- تم تعطيل كاش Service Worker القديم حتى لا تظهر نسخة سابقة معطلة.
- الواجهة الافتراضية عربية واتجاهها RTL.
- إذا ظهرت نسخة قديمة، افتحها من نافذة Incognito أو امسح بيانات الموقع للمنفذ المستخدم.

طريقة تشغيل المطورين:
1) افتح المجلد الرئيسي.
2) نفذ: npm install
3) نفذ: npm run dev
4) افتح: http://127.0.0.1:5173

نتيجة الفحص:
- TypeScript: ناجح
- Tests: 3 ناجحة
- Production Build: ناجح
- Release Docs: ناجحة
