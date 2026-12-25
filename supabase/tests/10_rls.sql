-- =====================================================================
-- اختبارات الصلاحيات (RLS + triggers) — كل سطر "ok - ..." فحص ناجح، وأي فشل يوقف التشغيل.
-- التشغيل: scripts/test-db.sh (محليًا) أو تلقائيًا في GitHub Actions على كل PR.
-- =====================================================================
\set ON_ERROR_STOP 1
\set QUIET 1
set client_min_messages = notice;

-- ---------- البيانات ----------
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@qabas.test',   '{"full_name":"مديرة","username":"admin"}'),
  ('00000000-0000-0000-0000-0000000000b1', 'trainer1@qabas.test', '{"full_name":"مدرب واحد","username":"trainer1"}'),
  ('00000000-0000-0000-0000-0000000000b2', 'trainer2@qabas.test', '{"full_name":"مدرب اثنان","username":"trainer2"}'),
  ('00000000-0000-0000-0000-0000000000c1', null, '{"full_name":"سارة أحمد","username":"sara"}'),
  ('00000000-0000-0000-0000-0000000000c2', null, '{"full_name":"عمر علي","username":"omar"}'),
  ('00000000-0000-0000-0000-0000000000c3', null, '{"full_name":"ليان منصور","username":"layan"}');
update public.profiles set role = 'admin'  where username = 'admin';
update public.profiles set role = 'mentor' where username in ('trainer1', 'trainer2');
insert into public.groups (id, name, mentor_id) values
  ('10000000-0000-0000-0000-000000000001', 'المجموعة 1', '00000000-0000-0000-0000-0000000000b1'),
  ('10000000-0000-0000-0000-000000000002', 'المجموعة 2', '00000000-0000-0000-0000-0000000000b2');
update public.profiles set group_id = '10000000-0000-0000-0000-000000000001' where username = 'sara';
update public.profiles set group_id = '10000000-0000-0000-0000-000000000002' where username = 'omar';
insert into public.weeks (id, number, title, published) values
  ('20000000-0000-0000-0000-000000000001', 1, 'الأسبوع 1', true),
  ('20000000-0000-0000-0000-000000000002', 2, 'الأسبوع 2', false);
insert into public.applications (student_name, grade, area, guardian_name, guardian_phone, has_phone_at_home, guardian_consent)
values ('طالب', 8, 'غزة', 'ولي أمر', '0599000000', true, true);

\warn '== الملفات الشخصية'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
do $$ begin
  begin update public.profiles set role = 'admin' where id = auth.uid(); exception when others then null; end;
end $$;
select t.ok((select role from public.profiles where id = auth.uid()) = 'student', 'الطالب لا يرفع دوره لـ admin');
select t.eq((select count(*) from public.profiles where role = 'student'), 1, 'الطالب لا يرى ملفات الطلاب الآخرين');
select t.eq((select count(*) from public.profiles where role <> 'student'), 3, 'الطالب يرى أسماء الفريق (الإدارة والمدربين)');
select t.ok(t.affected($$update public.profiles set bio = 'أحب الألعاب' where id = auth.uid()$$) = 1, 'الطالب يعدّل نبذته');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
select t.eq((select count(*) from public.profiles where role = 'student'), 1, 'المدرب يرى طلاب مجموعته فقط');
select t.eq(t.affected($$update public.profiles set bio = 'x' where username = 'sara'$$), 0, 'المدرب لا يعدّل ملف طالب');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select t.eq((select count(*) from public.profiles), 6, 'الإدارة ترى الجميع');
reset role;

\warn '== الأسابيع والطلبات'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
select t.eq((select count(*) from public.weeks), 1, 'الطالب يرى الأسابيع المنشورة فقط');
select t.eq((select count(*) from public.applications), 0, 'الطالب لا يرى طلبات التسجيل');
select t.throws($$insert into public.weeks (number, title) values (9, 'x')$$, 'الطالب لا يضيف أسبوعًا');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
select t.eq((select count(*) from public.weeks), 2, 'المدرب يرى المسودات أيضًا');
reset role;

set role anon;
select set_config('request.jwt.claim.sub', '', false);
select t.throws($$insert into public.applications (student_name, grade, area, guardian_name, guardian_phone) values ('a', 8, 'غزة', 'b', '059')$$,
  'الزائر لا يكتب في الجدول مباشرة (النماذج تمر من السيرفر)');
select t.eq((select count(*) from public.applications), 0, 'الزائر لا يقرأ الطلبات');
reset role;

\warn '== التسليمات'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
insert into public.submissions (student_id, week_id, title, game_url)
values (auth.uid(), '20000000-0000-0000-0000-000000000001', 'لعبتي', 'https://scratch.mit.edu/x');
select t.ok(true, 'الطالب يسلّم لنفسه');
select t.throws($$insert into public.submissions (student_id, week_id, title) values ('00000000-0000-0000-0000-0000000000c2', '20000000-0000-0000-0000-000000000001', 'x')$$,
  'الطالب لا يسلّم باسم غيره');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c2', false);
insert into public.submissions (student_id, week_id, title) values (auth.uid(), '20000000-0000-0000-0000-000000000001', 'لعبة عمر');
select t.eq((select count(*) from public.submissions), 1, 'الطالب يرى تسليمه فقط');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
select t.eq((select count(*) from public.submissions), 1, 'المدرب يرى تسليمات مجموعته فقط');
update public.submissions set status = 'reviewed', mentor_feedback = 'ممتاز', title = 'عنوان آخر'
where student_id = '00000000-0000-0000-0000-0000000000c1';
select t.ok((select title from public.submissions where student_id = '00000000-0000-0000-0000-0000000000c1') = 'لعبتي', 'المدرب لا يغيّر عنوان تسليم الطالب');
select t.ok((select reviewed_by is not null and status = 'reviewed' from public.submissions where student_id = '00000000-0000-0000-0000-0000000000c1'),
  'المراجعة تسجّل المدرب والحالة');
select t.eq(t.affected($$update public.submissions set mentor_feedback = 'x' where student_id = '00000000-0000-0000-0000-0000000000c2'$$), 0,
  'المدرب لا يراجع طالبًا من مجموعة أخرى');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
select t.throws($$update public.submissions set title = 'جديد' where student_id = auth.uid()$$, 'الطالب لا يعدّل تسليمًا بعد مراجعته');
select t.eq(t.affected($$delete from public.submissions where student_id = auth.uid()$$), 0, 'الطالب لا يحذف تسليمًا مراجَعًا');
reset role;

\warn '== ملف الإنجاز'
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select t.ok(public.get_portfolio('sara') is null, 'الملف الخاص لا يظهر للزائر');
reset role;
update public.profiles set public_portfolio = true where username = 'sara';
set role anon;
select t.ok(public.get_portfolio('sara') is not null, 'الملف العام يظهر للزائر');
select t.ok(public.get_portfolio('sara') ->> 'full_name' is null, 'الزائر لا يرى الاسم الكامل');
select t.eq(jsonb_array_length(public.get_portfolio('sara') -> 'items'), 1, 'الملف فيه التسليمات المراجَعة فقط');
reset role;

\warn '== الصور (storage)'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
insert into storage.objects (bucket_id, name) values ('avatars', '00000000-0000-0000-0000-0000000000c1/avatar.webp');
select t.ok(true, 'الطالب يرفع في مجلده');
select t.throws($$insert into storage.objects (bucket_id, name) values ('avatars', '00000000-0000-0000-0000-0000000000c2/avatar.webp')$$,
  'الطالب لا يرفع في مجلد غيره');
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c2', false);
select t.eq((select count(*) from storage.objects), 0, 'الطالب لا يرى صور غيره');
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
select t.eq((select count(*) from storage.objects where bucket_id = 'avatars'), 1, 'المدرب يرى صور طلاب مجموعته');
reset role;

\warn '== لوحة العمل'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
insert into public.tasks (kind, title, assignee_id, rating, status, present_ids)
values ('session_report', 'جلسة 1', '00000000-0000-0000-0000-0000000000b2', 5, 'done', '{00000000-0000-0000-0000-0000000000c1}');
select t.ok((select assignee_id = auth.uid() and rating is null and status = 'todo' from public.tasks where title = 'جلسة 1'),
  'مهمة المدرب له دائمًا، بلا تقييم ولا اعتماد ذاتي');
select t.ok(t.affected($$update public.tasks set status = 'in_review', covered = 'درسنا التكرار' where title = 'جلسة 1'$$) = 1,
  'المدرب ينقل مهمته للمراجعة');
select t.throws($$update public.tasks set status = 'done' where title = 'جلسة 1'$$, 'المدرب لا يعتمد مهمته');
update public.tasks set rating = 5 where title = 'جلسة 1';
select t.ok((select rating is null from public.tasks where title = 'جلسة 1'), 'المدرب لا يقيّم نفسه');
insert into public.task_comments (task_id, author_id, body) select id, auth.uid(), 'تمت الجلسة' from public.tasks where title = 'جلسة 1';
select t.ok(true, 'المدرب يكتب ملاحظة');
select t.throws($$insert into public.task_comments (task_id, author_id, body, system) select id, auth.uid(), 'مزيف', true from public.tasks where title = 'جلسة 1'$$,
  'المدرب لا يكتب في سجل النظام');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', false);
select t.eq((select count(*) from public.tasks), 0, 'المدرب لا يرى مهام غيره');
select t.eq((select count(*) from public.task_comments), 0, 'ولا ملاحظاتها');
select t.eq(t.affected($$delete from public.tasks$$), 0, 'ولا يحذفها');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
update public.tasks set rating = 4, admin_note = 'تقرير ممتاز', status = 'done' where title = 'جلسة 1';
select t.ok((select rating = 4 and status = 'done' and reviewed_by = auth.uid() and reviewed_at is not null from public.tasks where title = 'جلسة 1'),
  'الإدارة تقيّم وتعتمد، ويُسجَّل المراجِع');
insert into public.tasks (kind, title, assignee_id, due_date, priority)
values ('prep', 'حضّر مادة الأسبوع 2', '00000000-0000-0000-0000-0000000000b2', current_date + 3, 'high');
select t.ok((select assignee_id = '00000000-0000-0000-0000-0000000000b2' from public.tasks where title = 'حضّر مادة الأسبوع 2'),
  'الإدارة تعطي مهمة لمدرب');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
select t.throws($$update public.tasks set covered = 'تعديل' where title = 'جلسة 1'$$, 'المهمة المعتمدة مقفلة على المدرب');
select t.eq(t.affected($$delete from public.tasks where title = 'جلسة 1'$$), 0, 'ولا يحذفها');
select t.ok((select count(*) >= 4 from public.task_comments where system), 'سجل الحركة يُكتب تلقائيًا');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
select t.eq((select count(*) from public.tasks), 0, 'الطالب لا يرى لوحة العمل');
select t.throws($$insert into public.tasks (title, assignee_id) values ('x', auth.uid())$$, 'الطالب لا ينشئ مهمة');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
insert into storage.objects (bucket_id, name) values ('reports', '00000000-0000-0000-0000-0000000000b1/session.webp');
select t.ok(true, 'المدرب يرفع صور تقاريره');
select t.throws($$insert into storage.objects (bucket_id, name) values ('reports', '00000000-0000-0000-0000-0000000000b2/x.webp')$$,
  'وليس في مجلد مدرب آخر');
reset role;

\warn '== الشهادات'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
insert into public.certificates (student_id, weeks_done, issued_by) values ('00000000-0000-0000-0000-0000000000c1', 4, auth.uid());
select t.ok((select length(code) = 10 from public.certificates), 'الإدارة تصدر شهادة برمز من 10 خانات');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
select t.eq((select count(*) from public.certificates), 1, 'الطالب يرى شهادته');
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c2', false);
select t.eq((select count(*) from public.certificates), 0, 'وطالب آخر لا يراها');
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
select t.eq((select count(*) from public.certificates), 1, 'مدرب الطالب يراها');
select t.throws($$insert into public.certificates (student_id) values ('00000000-0000-0000-0000-0000000000c1')$$, 'المدرب لا يصدر شهادة');
reset role;

set role anon;
select set_config('request.jwt.claim.sub', '', false);
select t.eq((select count(*) from public.certificates), 0, 'الزائر لا يقرأ جدول الشهادات');
reset role;
select code as cert_code from public.certificates limit 1 \gset
set role anon;
select t.ok(public.verify_certificate(:'cert_code') ->> 'full_name' = 'سارة أحمد', 'رمز QR يتحقق من الشهادة بدون دخول');
select t.ok(public.verify_certificate('XXXXXXXXXX') is null, 'رمز غير موجود لا يرجع شيئًا');
reset role;

\warn '== محاولات الدخول'
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
select t.throws($$select count(*) from public.login_attempts$$, 'لا أحد يقرأ سجل محاولات الدخول');
select t.throws($$select public.login_blocked('sara', null)$$, 'ولا يستدعي فحص الحظر من المتصفح');
reset role;
select set_config('request.jwt.claim.sub', '', false);
select public.log_login('Sara', '1.2.3.4', false) from generate_series(1, 7);
select t.ok(not public.login_blocked('sara', '1.2.3.4'), '7 محاولات فاشلة: لسا مسموح');
select public.log_login('sara', '1.2.3.4', false);
select t.ok(public.login_blocked('SARA', '9.9.9.9'), 'المحاولة الثامنة تحظر الاسم مؤقتًا (بأي حروف)');
select public.log_login('sara', '1.2.3.4', true);
select t.ok(not public.login_blocked('sara', '1.2.3.4'), 'الدخول الناجح يمسح المحاولات');
select public.log_login('user' || i, '5.5.5.5', false) from generate_series(1, 40) i;
select t.ok(public.login_blocked('newuser', '5.5.5.5'), '40 محاولة من نفس الجهاز تحظره');
\warn '== إعجابات معرض الألعاب'
reset role;
select set_config('request.jwt.claim.sub', '', false);
select id as sara_game from public.submissions where student_id = '00000000-0000-0000-0000-0000000000c1' and status = 'reviewed' limit 1 \gset
select id as omar_game from public.submissions where student_id = '00000000-0000-0000-0000-0000000000c2' limit 1 \gset
update public.profiles set public_portfolio = false where username = 'sara';
select t.ok(public.toggle_like(:'sara_game', 'voter-aaaaaaaaaaaaaaaa', '1.1.1.1') is null, 'لا إعجاب قبل موافقة الأهل على النشر');
update public.profiles set public_portfolio = true where username in ('sara', 'omar');
select t.eq(public.toggle_like(:'sara_game', 'voter-aaaaaaaaaaaaaaaa', '1.1.1.1'), 1, 'زائر يعجب بلعبة منشورة');
select t.eq(public.toggle_like(:'sara_game', 'voter-bbbbbbbbbbbbbbbb', '1.1.1.2'), 2, 'زائر ثاني يعجب');
select t.eq(public.toggle_like(:'sara_game', 'voter-aaaaaaaaaaaaaaaa', '1.1.1.1'), 1, 'الضغط مرة ثانية يلغي الإعجاب');
select t.ok(public.toggle_like(:'omar_game', 'voter-aaaaaaaaaaaaaaaa', '1.1.1.1') is null, 'لعبة لم تُراجع بعد لا تُعجب');
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
select t.throws($$select count(*) from public.game_likes$$, 'لا أحد يقرأ جدول الإعجابات مباشرة');
select t.throws($$select public.toggle_like(gen_random_uuid(), 'voter-cccccccccccccccc', null)$$, 'ولا يضغط إعجاب من المتصفح مباشرة');
select t.eq((select likes from public.like_counts(array[:'sara_game'::uuid])), 1::bigint, 'الطالبة ترى عدد إعجابات لعبتها');
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c2', false);
select t.eq((select count(*) from public.like_counts(array[:'sara_game'::uuid])), 0, 'وطالب آخر لا يرى أرقام غيره');
reset role;

\warn '== الإشعارات'
truncate public.notifications;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
update public.weeks set published = true where number = 2;
reset role;
select t.eq((select count(*) from public.notifications where kind = 'week_published'), 3, 'نشر أسبوع يُشعر كل الطلاب');
select t.eq((select count(*) from public.notifications where user_id = '00000000-0000-0000-0000-0000000000a1'), 0, 'ولا يُشعر من نشره');

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
insert into public.submissions (student_id, week_id, title) values (auth.uid(), '20000000-0000-0000-0000-000000000002', 'النجمة الهاربة');
select t.eq((select count(*) from public.notifications), 1, 'الطالب يرى إشعاراته فقط');
select t.eq(t.affected($$update public.notifications set read_at = now()$$), 1, 'الطالب يعلّم إشعاره مقروءًا');
select t.throws($$update public.notifications set title = 'x'$$, 'ولا يغيّر نص الإشعار');
select t.throws($$insert into public.notifications (user_id, kind, title) values (auth.uid(), 'x', 'x')$$, 'ولا ينشئ إشعارًا بيده');
select t.throws($$select public.notify(array['00000000-0000-0000-0000-0000000000a1'::uuid], 'x', 'x', null, '/x')$$, 'ولا يرسل إشعارًا لغيره');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
select t.ok((select title from public.notifications where kind = 'submission_new') = 'تسليم جديد من سارة', 'مدرب المجموعة يُشعَر بالتسليم');
update public.submissions set status = 'reviewed', mentor_feedback = 'فكرة ذكية' where title = 'النجمة الهاربة';
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', false);
select t.eq((select count(*) from public.notifications), 0, 'مدرب مجموعة أخرى لا يُشعَر');
reset role;
select t.ok((select body like '%فكرة ذكية%' from public.notifications where kind = 'submission_reviewed'
  and user_id = '00000000-0000-0000-0000-0000000000c1'), 'الطالب يُشعَر بالمراجعة مع كلمة المدرب');

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
insert into public.tasks (title, assignee_id) values ('تقرير تجريبي للإشعار', auth.uid());
update public.tasks set status = 'in_review' where title = 'تقرير تجريبي للإشعار';
reset role;
select t.eq((select count(*) from public.notifications where kind = 'task_review' and user_id = '00000000-0000-0000-0000-0000000000a1'), 1,
  'الإدارة تُشعَر بمهمة بانتظار المراجعة');

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
insert into public.task_comments (task_id, author_id, body)
select id, auth.uid(), 'ممتاز، بس أضف صورة' from public.tasks where title = 'تقرير تجريبي للإشعار';
reset role;
select t.eq((select count(*) from public.notifications where kind = 'task_comment' and user_id = '00000000-0000-0000-0000-0000000000b1'), 1,
  'المدرب يُشعَر بملاحظة الإدارة على مهمته');

select set_config('request.jwt.claim.sub', '', false);  -- مثل نموذج الموقع: بدون مستخدم
insert into public.messages (kind, name, body) values ('contact', 'زائر', 'مرحبا');
select t.eq((select count(*) from public.notifications where kind = 'message_new'), 1, 'رسالة من الموقع تُشعر الإدارة');

\warn '== كل الاختبارات نجحت ✓'
