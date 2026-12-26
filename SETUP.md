# دليل الإعداد — من الصفر حتى تصلك أول رسالة

هذا الدليل تمشين عليه بالترتيب من اللاب. المدة المتوقعة: ساعة ونص تقريبًا (الخطوات 1–6 للنماذج، والخطوة 7 لتشغيل المنصة).
في النهاية: النماذج في الموقع تُحفظ في قاعدة البيانات، وتصلك نسخة منها على الإيميل.

> قاعدة ذهبية: أي مفتاح يبدأ بـ `sb_secret_` أو `re_`، أو مفتاح `service_role`، **لا يُكتب في الكود ولا يُرسل في الشات**. مكانه فقط في Vercel وفي ملف `apps/web/.env.local` (وهذا الملف لا يُرفع على GitHub).

---

## 0) قبل ما تبدئي: ادمجي التحديثات

كل الفروع مبنية فوق بعض، فآخر فرع فيه كل الشغل. يكفي PR واحد:

1. افتحي https://github.com/Maria-Zourob/qabas/compare/main...feature/tests-ci?expand=1 واضغطي **Create pull request**.
2. استني تعليق Vercel فيه رابط **Preview**، وتصفحي الموقع والمنصة (المنصة على البيانات التجريبية).
3. إذا كله تمام: **Merge pull request ← Confirm**.

بعد الدمج، على اللاب:

```bash
git checkout main
git pull
pnpm install
```

---

## 1) إيميل قبس (Gmail) — 5 دقائق

1. أنشئي حسابًا جديدًا على https://accounts.google.com/signup باسم مثل `qabas.team@gmail.com` (أو أي اسم متاح).
2. فعّلي التحقق بخطوتين، وأضيفي رقم جوال للاسترجاع.
3. هذا الإيميل نستخدمه لـ: Resend، Supabase، Vercel لاحقًا، وحسابات السوشيال ميديا.

✅ تحققي: قدرتِ تدخلي وتستقبلي رسالة.

---

## 2) Resend (إرسال الإيميلات) — 5 دقائق

1. ادخلي https://resend.com وسجّلي **بإيميل قبس نفسه** (مهم: بدون دومين، Resend يرسل فقط للإيميل الذي سجّلتِ به).
2. من القائمة: **API Keys ← Create API Key**
   - الاسم: `qabas-web`
   - الصلاحية: **Sending access**
3. انسخي المفتاح (يبدأ بـ `re_`) واحفظيه مؤقتًا في مكان آمن — يظهر مرة واحدة فقط.

القيم الناتجة:

```
RESEND_API_KEY=re_...
QABAS_INBOX_EMAIL=qabas.team@gmail.com
QABAS_FROM_EMAIL=onboarding@resend.dev
```

> لاحقًا لما يصير عندنا دومين (مثل qabas.ps) نوثّقه في Resend ونغيّر `QABAS_FROM_EMAIL`، وقتها نقدر نرسل لأي إيميل.

---

## 3) Supabase (قاعدة البيانات والحسابات) — 15 دقيقة

### 3.1 إنشاء المشروع

1. ادخلي https://supabase.com ← **Sign in with GitHub** (أو بإيميل قبس).
2. **New project**:
   - Name: `qabas`
   - Database password: أنشئي كلمة قوية واحفظيها (تحتاجينها نادرًا)
   - Region: **Central EU (Frankfurt)** — الأقرب لنا
3. استني دقيقتين لحد ما يجهز.

### 3.2 إنشاء الجداول والصلاحيات

1. من القائمة الجانبية: **SQL Editor ← New query**
2. افتحي من المشروع الملف `supabase/migrations/20261216000001_init.sql`، انسخي **كل** محتواه، الصقيه، واضغطي **Run**.
   - المتوقع: `Success. No rows returned`
3. Query جديد، ونفس الشيء للملف `supabase/migrations/20261216000002_storage.sql`.
4. Query جديد، ونفس الشيء للملف `supabase/migrations/20261221000003_board_certificates.sql` (لوحة العمل والشهادات).
5. Query جديد، ونفس الشيء للملف `supabase/migrations/20261225000004_api_grants.sql` (صلاحيات الوصول — بدونه لا يُحفظ شيء).
6. Query جديد، ونفس الشيء للملف `supabase/migrations/20261225000005_notifications.sql` (الإشعارات 🔔).
7. Query جديد، ونفس الشيء للملف `supabase/migrations/20261225000006_security.sql` (حماية الدخول والصور — تفاصيله في SECURITY.md).
8. Query جديد، ونفس الشيء للملف `supabase/migrations/20261225000007_game_likes.sql` (إعجابات معرض الألعاب).
9. Query جديد، ونفس الشيء للملف `supabase/seed.sql` (الأسابيع الستة + «المجموعة الأولى»). تقدري تعدّلي العناوين والمهام قبل التشغيل.

✅ تحققي: من **Table Editor** لازم تشوفي الجداول:
`profiles, groups, weeks, submissions, applications, messages, tasks, task_comments, certificates`

### 3.3 إعدادات الدخول

**Authentication ← Sign In / Providers ← Email**:
- أطفئي **Confirm email** (الطلاب يدخلون باسم مستخدم، ولا يوجد إيميل حقيقي للتأكيد)
- ومن **Authentication ← Sign In / Providers** أطفئي **Allow new users to sign up** (الحسابات تُنشأ فقط من لوحة الإدارة)

### 3.4 حسابك كمديرة

1. **Authentication ← Users ← Add user ← Create new user**
   - Email: إيميلك الشخصي أو إيميل قبس
   - Password: كلمة سر قوية
   - فعّلي **Auto Confirm User**
2. افتحي **SQL Editor** وشغّلي (بعد تغيير الإيميل):

```sql
update public.profiles
set role = 'admin', full_name = 'ماريا زعرب', username = 'maria'
where id = (select id from auth.users where email = 'ضعي-إيميلك-هنا');
```

✅ تحققي: في **Table Editor ← profiles** يظهر صف واحد فيه `role = admin`.

### 3.5 نسخ المفاتيح

**Project Settings ← API Keys** (وأيضًا **Data API** للرابط):

| المتغير | من أين | سري؟ |
|---|---|---|
| `SUPABASE_URL` و `NEXT_PUBLIC_SUPABASE_URL` | Project URL (نفس القيمة للاثنين) | لا |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | المفتاح **publishable** (`sb_publishable_...`) أو **anon** من تبويب Legacy | لا (محمي بـ RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | المفتاح **secret** (`sb_secret_...`) أو **service_role** من تبويب Legacy | **نعم، جدًا** |

> الكود يقبل النوعين (الجديد والقديم).

---

## 4) وضع المفاتيح

### 4.1 على اللاب

في مجلد `apps/web` أنشئي ملفًا اسمه `.env.local` (انسخي `.env.example` من جذر المشروع وعبّئي القيم):

```bash
cp .env.example apps/web/.env.local
```

ثم افتحيه وضعي القيم الحقيقية. تأكدي إنه **ما يظهر** في `git status` (إذا ظهر، لا ترفعيه وكلميني).

### 4.2 على Vercel

**Vercel ← مشروع qabas ← Settings ← Environment Variables**، وأضيفي كل متغير لوحده:

```
RESEND_API_KEY
QABAS_INBOX_EMAIL
QABAS_FROM_EMAIL
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
NEXT_PUBLIC_INTERNAL_EMAIL_DOMAIN   ← القيمة: students.qabas.ps
```

اختاري البيئات: **Production** و **Preview**.
بعدها: **Deployments ← آخر نشر ← ⋯ ← Redeploy** (المتغيرات لا تُطبّق إلا بعد نشر جديد).

---

## 5) التجربة — 10 دقائق

### على اللاب

```bash
pnpm dev
```

1. افتحي http://localhost:3000/contact واكتبي رسالة تجريبية وأرسلي.
2. في الطرفية لازم **ما** تشوفي `[forms] dev mode`. إذا شفتيها، المفاتيح ما انقرأت (تأكدي من مكان الملف واسمه، وأعيدي تشغيل `pnpm dev`).
3. افتحي http://localhost:3000/programs/first/register وسجّلي طالبًا تجريبيًا.

### على الموقع المنشور

كرري نفس التجربتين على https://qabas-seven.vercel.app

✅ النجاح يعني الثلاثة معًا:
- وصلت رسالتان على إيميل قبس (شوفي Spam أول مرة، وعلّميها «ليست رسالة مزعجة»)
- في Supabase ← **Table Editor ← messages** صف جديد
- وفي **applications** صف جديد

---

## 6) إذا صار خطأ

| المشكلة | الحل |
|---|---|
| النموذج يقول «صار خطأ عندنا في الإرسال» | Vercel ← Deployments ← آخر نشر ← **Logs**، وابحثي عن `[forms] delivery failed` وابعتيلي السطر (بدون أي مفاتيح) |
| `Supabase 401` أو `Invalid API key` | المفتاح السري منسوخ ناقص، أو حطيتِ الـ publishable مكان الـ secret |
| `Supabase 404` / `relation does not exist` | ملف `init.sql` ما اشتغل كامل — أعيدي تشغيله |
| الإيميل ما وصل لكن الصف انحفظ | `QABAS_INBOX_EMAIL` لازم يطابق إيميل حساب Resend تمامًا |
| `Resend 403` | نفس السبب، أو `QABAS_FROM_EMAIL` مش `onboarding@resend.dev` |

---

## 7) تشغيل المنصة الحقيقية — 15 دقيقة

لحد هون المنصة (الدخول، الإدارة، المرشد، الطالب) لسا على البيانات التجريبية، حتى بعد المفاتيح. هذا مقصود: النماذج أولًا، وبعدها المنصة بقرار واضح.

### 7.1 التفعيل

أضيفي متغيرًا جديدًا في `.env.local` **و** Vercel:

```
NEXT_PUBLIC_PLATFORM_LIVE=1
```

على اللاب أعيدي تشغيل `pnpm dev`، وعلى Vercel اعملي **Redeploy**. الشريط الأصفر «وضع تجريبي» لازم يختفي.

> للرجوع للوضع التجريبي في أي لحظة: احذفي المتغير (أو خليه `0`) واعملي Redeploy.

### 7.2 جرّبي كمديرة

1. افتحي `/login` وادخلي **بإيميلك وكلمة السر** من الخطوة 3.4 (الإدارة والمرشدين يدخلون بالإيميل، الطلاب باسم المستخدم).
2. لازم تفتح `/admin` والأرقام كلها حقيقية (الطلب التجريبي من الخطوة 5 يظهر في «طلبات التسجيل»).

### 7.3 حساب مرشد (لكل مرشد)

1. Supabase ← **Authentication ← Users ← Add user** بإيميل المرشد وكلمة سر، و **Auto Confirm User**.
2. SQL Editor (غيّري الإيميل والاسم):

```sql
update public.profiles
set role = 'mentor', full_name = 'عبد الرحمن شعت', username = 'abdulrahman'
where id = (select id from auth.users where email = 'إيميل-المرشد');

update public.groups
set mentor_id = (select id from auth.users where email = 'إيميل-المرشد')
where name = 'المجموعة الأولى';
```

### 7.4 دورة كاملة (أهم تجربة)

1. **الإدارة ← طلبات التسجيل ← قبول** على الطالب التجريبي، اختاري «المجموعة الأولى»، **إنشاء الحساب**.
   تظهر كلمة سر مؤقتة مرة واحدة — انسخيها.
2. افتحي نافذة خاصة (Incognito) وادخلي باسم المستخدم وكلمة السر المؤقتة.
   لازم يظهر للطالب شريط «غيّر كلمة السر» → غيّريها من «حسابي».
3. كطالب: غيّري الصورة الشخصية، وسلّمي مهمة الأسبوع 1 (مع صورة من اللعبة).
4. ادخلي كمرشد ← راجعي التسليم واكتبي ملاحظة ← «تمت المراجعة».
5. ارجعي كطالب ← افتحي «ملف إنجازي»: لازم يظهر الأسبوع 1 بالكتاب مع الصورة وكلمة المرشد.

6. كمدرب: **لوحة العمل ← + تقرير جلسة**، علّم الحضور، أضف صورة، وانقلها «بانتظار المراجعة».
7. كإدارة: افتح البطاقة ← قيّمها بالشعلات ← **اعتماد**.
8. **الإدارة ← الشهادات ← إصدار** للطالب التجريبي، وافتح الشهادة وامسح رمز QR من جوالك.

✅ إذا مرّت الخطوات كلها، المنصة شغّالة فعليًا.

### إذا صار خطأ في المنصة

| المشكلة | الحل |
|---|---|
| بعد الدخول يرجعك على `/login` | تأكدي من `NEXT_PUBLIC_SUPABASE_URL` و `ANON_KEY`، وإنك عملتِ Redeploy |
| `/admin` يحوّلك على `/student` | حسابك ما صار `admin` — أعيدي SQL الخطوة 3.4 |
| «قبول» يعطي خطأ عن `SERVICE_ROLE_KEY` | المفتاح السري ناقص في Vercel |
| الصور ما بتظهر | ملف `storage.sql` أو `board_certificates.sql` ما اشتغل — أعيديه |
| صفحة الطالب فاضية من المهام | ما في أسبوع منشور — من **الإدارة ← الأسابيع والمهام** فعّلي زر النشر |

ابعتيلي السطر الأحمر من **Vercel ← Logs** (بدون مفاتيح) إذا علقتِ.

## 8) إحصائيات الزيارات (دقيقتين، اختياري)

Vercel ← مشروع qabas ← تبويب **Analytics ← Enable**، وتبويب **Speed Insights ← Enable**.
الكود جاهز؛ بعد التفعيل تشوفي عدد الزوار وأكثر الصفحات زيارة وسرعة الموقع على أجهزة الناس الحقيقية. بدون كوكيز، ومجاني بحدود معقولة.

## 9) ملخص الأسبوع التلقائي كل خميس (3 دقائق)

كل خميس العصر (حوالي 4 بتوقيت غزة) يوصل لإيميل الفريق ملخص: الحضور، التسليمات، المجموعات بدون تقرير، والطلاب اللي بحاجة متابعة. يشتغل لحاله بعد التفعيل (الخطوة 7)، بس يحتاج كلمة سر واحدة:

1. اعملي كلمة سر طويلة عشوائية (مثلًا من https://1password.com/password-generator — 32 حرف وأرقام، بدون رموز).
2. **Vercel ← Settings ← Environment Variables** ← أضيفي `CRON_SECRET` بقيمتها ← **Redeploy**.
3. للتأكد: **Vercel ← Settings ← Cron Jobs** لازم يظهر `/api/cron/weekly-digest`. فيكِ تضغطي **Run** وتشوفي الإيميل.

> بدون `CRON_SECRET` الرابط يرفض أي طلب — ما حد يقدر يشغّله من برّا. وفي أي وقت تقدري تفتحي **ملخص الأسبوع** من لوحة الإدارة وتبعتيه بإيدك.

### قائمة سريعة للمراجعة

- [ ] دمجت التحديثات (PR واحد)
- [ ] إيميل قبس جاهز
- [ ] مفتاح Resend
- [ ] مشروع Supabase + ملفات SQL الثمانية
- [ ] أطفأت Confirm email و Allow sign up
- [ ] حسابي admin
- [ ] `.env.local` على اللاب
- [ ] المتغيرات في Vercel + Redeploy
- [ ] رسالة تجريبية وصلت الإيميل وانحفظت
- [ ] طلب تسجيل وصل الإيميل وانحفظ
- [ ] `NEXT_PUBLIC_PLATFORM_LIVE=1` + Redeploy
- [ ] حساب مرشد مربوط بالمجموعة
- [ ] الدورة الكاملة: قبول ← دخول الطالب ← تسليم ← مراجعة ← ملف الإنجاز
- [ ] `CRON_SECRET` في Vercel وظهر الـ Cron Job
