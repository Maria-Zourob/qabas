# منصة قبس — حزمة البداية

> **أول مرة؟** ابدئي من `START-HERE.md`.
> **جاهزة لربط الإيميل وSupabase؟** اتبعي `SETUP.md` خطوة بخطوة.
> **الاختبارات:** انظري `TESTING.md` — تشتغل تلقائيًا على كل PR.

الموقع والمنصة في مشروع واحد (monorepo)، ومبني بطريقة تخلّي تطبيق الجوال لاحقًا إضافة وليس إعادة بناء.

## الهيكل

```
qabas/
  apps/web/              ← Next.js — الصفحات الثمانية جاهزة (START-HERE.md)
  packages/
    shared/              ← الثوابت + قواعد zod + الأنواع (للموقع والتطبيق والسيرفر)
    api/                 ← كل التعامل مع Supabase — الصفحات لا تكلّم Supabase مباشرة
    tokens/              ← ألوان وخطوط الهوية (index.ts للتطبيق، theme.css لـ Tailwind)
  supabase/
    migrations/          ← الجداول + الأدوار + RLS + التخزين (مُختبرة)
    functions/
      submit-form/          ← النماذج الأربعة → القاعدة + إيميل
      approve-application/  ← قبول طالب → إنشاء حسابه باسم مستخدم
      _shared/schemas.ts    ← نسخة تلقائية من packages/shared (pnpm sync:shared)
  templates/web/         ← ملفات جاهزة تنسخينها داخل apps/web
```

## القواعد الذهبية (حتى ينتقل كل شيء للتطبيق)

1. **لا استعلامات Supabase داخل الصفحات.** أي عملية = دالة في `packages/api`.
2. **الصلاحيات في قاعدة البيانات (RLS)،** لا في الواجهة ولا في الـ middleware.
3. **Server Actions طبقة رفيعة فقط** تستدعي `@qabas/api` (انظري `templates/web/app/login/actions.ts`).
4. **العمليات الحساسة في Edge Functions** (إنشاء حسابات، إرسال إيميل).
5. **ألوان وخطوط من `@qabas/tokens` فقط.**
6. بعد أي تعديل على `packages/shared/src/schemas.ts` شغّلي `pnpm sync:shared`.

## خطوات التشغيل

### 1) Supabase
1. أنشئي مشروعًا على supabase.com (المنطقة: Frankfurt أقرب لنا).
2. ثبّتي الـ CLI ثم من جذر المشروع:
   ```bash
   supabase init            # إذا سألك عن الكتابة فوق المجلد: لا
   supabase link --project-ref <ref>
   supabase db push         # يطبّق ملفات migrations
   ```
3. انسخي محتوى `supabase/config.toml.snippet` إلى `supabase/config.toml`.
4. من Authentication → Providers → Email: **أوقفي** "Allow new users to sign up" (التسجيل فقط عبر الإدارة) و "Confirm email".
5. أنشئي حسابك من Authentication → Users → Add user (بإيميلك الحقيقي)، ثم في SQL Editor:
   ```sql
   update profiles set role = 'admin', username = 'maria' where id = '<id حسابك>';
   ```
   وبنفس الطريقة للأعضاء الأساسيين مع `role = 'mentor'`.

### 2) الموقع
الموقع جاهز في `apps/web` (الصفحات الثمانية) — انظري `START-HERE.md`.
لمرحلة المنصة:
```bash
cd apps/web && pnpm add @supabase/ssr @supabase/supabase-js @qabas/api@workspace:* @qabas/shared@workspace:*
```
- انسخي محتوى `templates/web/` داخل `apps/web/` (يضيف الدخول، الحماية، الداشبورد، ملف الإنجاز).
- `book-print.css` استورديه في `app/portfolio/[username]/page.tsx`.
- **Next.js 16:** ملف `middleware.ts` صار اسمه `proxy.ts` والدالة `proxy` — غيّري الاسمين إذا رقّيتِ لـ 16 (المشروع حاليًا على 15).
- انسخي `.env.example` إلى `apps/web/.env.local` واملئي القيم.

### 3) الإيميل والـ Functions
1. سجّلي في resend.com ووثّقي دومين قبس (يحتاج إضافة سجلات DNS).
2. ```bash
   supabase secrets set RESEND_API_KEY=... QABAS_INBOX_EMAIL=... QABAS_FROM_EMAIL=... INTERNAL_EMAIL_DOMAIN=... ALLOWED_ORIGIN=https://...
   supabase functions deploy submit-form
   supabase functions deploy approve-application
   ```

## كيف يعمل النظام

| | الإدارة | المرشد | الطالب | زائر |
|---|---|---|---|---|
| الطلبات والرسائل | كامل | — | — | يرسل فقط |
| حسابات الطلاب | ينشئ ويعدّل | يرى مجموعته | ملفه فقط | — |
| التسليمات | كامل | مجموعته: الحالة والملاحظة فقط | يضيف ويعدّل قبل المراجعة | — |
| ملف الإنجاز | الكل | مجموعته | ملفه | العام فقط (الاسم الأول بدون المنطقة) |

- **دخول الطالب:** اسم مستخدم + كلمة سر. في الخلفية يتحول إلى `username@INTERNAL_EMAIL_DOMAIN`.
- **قبول طالب:** الإدارة تضغط «قبول» → حساب جديد + كلمة سر مؤقتة تظهر **مرة واحدة** → تُرسل لولي الأمر على واتساب.
- **الصور:** خاصة، وتُعرض بروابط موقّعة مؤقتة. اضغطيها قبل الرفع بـ `lib/compress-image.ts`.
- **ملف الإنجاز:** يُبنى تلقائيًا من التسليمات المراجَعة. التحميل عبر طباعة المتصفح PDF (العربي سليم). لاحقًا: توليد على السيرفر بـ Chromium.
- **ملف عام:** فقط إذا فعّلت الإدارة `public_portfolio` بعد موافقة ولي الأمر.

## ما تم اختباره

- ملفات SQL طُبّقت على Postgres 16 واختُبرت الصلاحيات: الطالب لا يغيّر دوره، ولا يرى تسليمات غيره، ولا يعدّل تسليمًا تمت مراجعته · المرشد يرى مجموعته فقط ولا يغيّر محتوى التسليم · الزائر لا يرى الملف الخاص · التخزين يمنع الرفع في مجلد غيرك.
- `packages/*` تمر بـ TypeScript، وقواعد zod جُرّبت، والـ Edge Functions تمر بـ `deno check`.
- **لم يُجرَّب بعد:** التشغيل على مشروع Supabase حقيقي، وإرسال Resend الفعلي، وملفات `templates/web` داخل Next.

## خطة الأسبوع

| اليوم | المهمة |
|---|---|
| 1 | مشروع Supabase · `db push` · حسابك أدمن · Next + نسخ templates |
| 2 | صفحة الدخول · حماية الصفحات · تجربة الأدوار الثلاثة |
| 3 | النماذج الأربعة في الموقع ← `submitForm` · Resend · نشر الـ Functions |
| 4 | داشبورد الأدمن: الطلبات + القبول + الرسائل + المجموعات |
| 5 | حساب الطالب: الصورة · الملف · الأسابيع · التسليم |
| 6 | لوحة المرشد: طلاب مجموعته · المراجعة والملاحظات |
| 7 | ملف الإنجاز بشكل الكتاب + التحميل · تجربة شاملة · النشر على Vercel |

إذا ضاق الوقت: يُؤجَّل اليوم 7، والباقي أساس لا يُؤجَّل.

## قرارات تحتاج الفريق

- الدومين (لـ Resend وللدومين الداخلي للحسابات).
- إيميل قبس الذي تصله الطلبات.
- من هم المرشدون، وكيف تُقسَّم المجموعات (حسب المنطقة؟ الصف؟).
- صيغة موافقة ولي الأمر على نشر ملف الإنجاز للعامة.
- أدوار «انضم إلى قبس» النهائية (`JOIN_ROLES` في `packages/shared/src/constants.ts`).
