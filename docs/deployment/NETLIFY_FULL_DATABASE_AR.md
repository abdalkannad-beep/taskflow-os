# رفع TaskFlow OS بكامل الميزات على Netlify مع قاعدة بيانات

هذه النسخة تدعم طريقتين:

1. تشغيل ثابت بدون قاعدة بيانات من `GO_SERVER_READY`.
2. تشغيل كامل على Netlify مع قاعدة بيانات Supabase و Netlify Functions.

## الطريقة الكاملة الموصى بها

### 1) إنشاء قاعدة بيانات Supabase

- افتح Supabase وأنشئ Project جديد.
- افتح SQL Editor.
- الصق محتوى الملف:

```text
/database/supabase_schema.sql
```

- اضغط Run.

### 2) رفع المشروع إلى GitHub

ارفع المجلد كاملًا إلى GitHub، وليس مجلد `GO_SERVER_READY` فقط.

### 3) ربط GitHub مع Netlify

استخدم الإعدادات التالية:

```text
Build command: npm run build
Publish directory: apps/web/dist
Functions directory: netlify/functions
```

ملف `netlify.toml` موجود وجاهز ويضبط هذه الإعدادات تلقائيًا.

### 4) إضافة Environment Variables في Netlify

من Netlify:

```text
Site configuration > Environment variables
```

أضف:

```text
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
TASKFLOW_JWT_SECRET=اكتب_كلمة_سر_طويلة_عشوائية
VITE_API_BASE_URL=
```

مهم جدًا: لا تضع `SUPABASE_SERVICE_ROLE_KEY` داخل كود الواجهة. ضعه فقط في Netlify Environment variables.

### 5) الاستخدام بعد النشر

- افتح رابط الموقع.
- أنشئ حسابًا حقيقيًا من صفحة الدخول.
- لا تستخدم الوضع التجريبي إذا تريد حفظ البيانات في قاعدة البيانات.
- افتح صفحة المزامنة.
- اضغط: حفظ في قاعدة البيانات.
- عند جهاز آخر: سجّل دخولك ثم اضغط استرجاع آخر نسخة.

## ماذا يتم حفظه في قاعدة البيانات؟

- المهام والتذكيرات.
- المشاريع.
- مركز الطالب والمواد والنقاط.
- الملفات النصية والملاحظات المستخرجة.
- الإعدادات واللغة والبيئة.
- سجل النشاط.

## ملاحظات مهمة

- ملفات PDF/Word/PowerPoint لا يتم استخراج نصها تلقائيًا في النسخة الثابتة، لكن يمكن حفظ بياناتها الأساسية ولصق النص في مركز الطالب أو المساعد.
- التذكيرات تعمل عندما يكون الموقع مفتوحًا، وإشعارات المتصفح تحتاج موافقة المستخدم.
- قاعدة البيانات لا تعمل في Drag & Drop فقط؛ تحتاج ربط GitHub أو رفع المشروع كاملًا حتى تعمل Netlify Functions.
