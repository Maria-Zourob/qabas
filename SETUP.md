# دليل الإعداد — من الصفر حتى تصلك أول رسالة

هذا الدليل تمشين عليه بالترتيب من اللاب. المدة المتوقعة: ساعة تقريبًا.
في النهاية: النماذج في الموقع تُحفظ في قاعدة البيانات، وتصلك نسخة منها على الإيميل.

> قاعدة ذهبية: أي مفتاح يبدأ بـ `sb_secret_` أو `re_`، أو مفتاح `service_role`، **لا يُكتب في الكود ولا يُرسل في الشات**. مكانه فقط في Vercel وفي ملف `apps/web/.env.local` (وهذا الملف لا يُرفع على GitHub).

---

## 0) قبل ما تبدئي: ادمجي الـ PRs

افتحي https://github.com/Maria-Zourob/qabas/pulls وادمجيها **بهذا الترتيب** (كل واحد مبني على الذي قبله):

1. `feature/performance-seo` — صور أسرع، SEO، صورة المشاركة، صفحة 404
2. `feature/forms` — النماذج و `/api/forms`
3. `feature/platform-ui` — واجهات المنصة (بيانات تجريبية)
4. `feature/setup-guide` — هذا الدليل

قبل كل دمج: افتحي رابط الـ Preview الذي يضعه Vercel داخل الـ PR وتصفحي سريعًا.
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

✅ تحققي: من **Table Editor** لازم تشوفي الجداول:
`profiles, groups, weeks, submissions, applications, messages`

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

## 7) بعد ما ينجح

ابعتيلي «اشتغل ✓» ونبدأ الخطوة الجاية:
ربط صفحات المنصة (الدخول، الإدارة، المرشد، الطالب، ملف الإنجاز) بـ Supabase بدل البيانات التجريبية، وتفعيل زر «قبول» ليُنشئ حسابات حقيقية.

حتى ذلك الوقت تبقى صفحات المنصة في **الوضع التجريبي** (الشريط الأصفر فوق)، حتى بعد إضافة المفاتيح.

### قائمة سريعة للمراجعة

- [ ] دمجت الـ 4 PRs بالترتيب
- [ ] إيميل قبس جاهز
- [ ] مفتاح Resend
- [ ] مشروع Supabase + الملفان SQL
- [ ] أطفأت Confirm email و Allow sign up
- [ ] حسابي admin
- [ ] `.env.local` على اللاب
- [ ] المتغيرات في Vercel + Redeploy
- [ ] رسالة تجريبية وصلت الإيميل وانحفظت
- [ ] طلب تسجيل وصل الإيميل وانحفظ
