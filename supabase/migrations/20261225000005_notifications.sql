-- =====================================================================
-- الإشعارات داخل المنصة 🔔
-- تُنشأ تلقائيًا من القاعدة نفسها (triggers) عند كل حدث مهم، فلا يمكن أن «ينسى» التطبيق إرسالها.
-- كل مستخدم يرى إشعاراته فقط، ويقدر يعلّمها مقروءة — ولا أحد يقدر ينشئ إشعارًا بيده.
-- آمن للتشغيل أكثر من مرة.
-- =====================================================================

create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  kind        text not null,
  title       text not null check (char_length(title) <= 160),
  body        text check (char_length(body) <= 300),
  link        text check (link like '/%'),          -- مسار داخلي فقط
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "notifications: own read" on public.notifications;
create policy "notifications: own read" on public.notifications
  for select using (user_id = auth.uid());

drop policy if exists "notifications: own mark read" on public.notifications;
create policy "notifications: own mark read" on public.notifications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "notifications: own delete" on public.notifications;
create policy "notifications: own delete" on public.notifications
  for delete using (user_id = auth.uid());

-- التعديل الوحيد المسموح: وقت القراءة (لا تغيير للعنوان أو المستلم)
grant select, delete on public.notifications to authenticated;
revoke insert, update on public.notifications from authenticated, anon;
grant update (read_at) on public.notifications to authenticated;
revoke all on public.notifications from anon;

-- ---------- أداة الإرسال ----------
-- ترسل لمجموعة مستخدمين، ولا ترسل للشخص الذي قام بالفعل نفسه.
create or replace function public.notify(uids uuid[], k text, t text, b text, l text)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications (user_id, kind, title, body, link)
  select distinct u, k, left(t, 160), left(b, 300), l
  from unnest(uids) as u
  where u is not null and u is distinct from auth.uid();
$$;
revoke execute on function public.notify(uuid[], text, text, text, text) from public, anon, authenticated;

create or replace function public.admin_ids()
returns uuid[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(id), '{}') from public.profiles where role = 'admin';
$$;
revoke execute on function public.admin_ids() from public, anon, authenticated;

create or replace function public.first_name(full_name text)
returns text language sql immutable as $$
  select case when split_part(full_name, ' ', 1) in ('عبد', 'أبو', 'ابو', 'أم', 'ام')
              then split_part(full_name, ' ', 1) || ' ' || split_part(full_name, ' ', 2)
              else split_part(full_name, ' ', 1) end;
$$;

-- ---------- التسليمات ----------
create or replace function public.notify_submission()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  st public.profiles;
  mentor uuid;
  wk smallint;
begin
  select * into st from public.profiles where id = new.student_id;
  select g.mentor_id into mentor from public.groups g where g.id = st.group_id;
  select number into wk from public.weeks where id = new.week_id;

  if tg_op = 'INSERT' or (old.status is distinct from new.status and new.status = 'submitted') then
    perform public.notify(array[mentor],
      'submission_new',
      case when tg_op = 'INSERT' then 'تسليم جديد من ' else 'تعديل جديد من ' end || public.first_name(st.full_name),
      'الأسبوع ' || wk || ': «' || new.title || '»',
      '/mentor#review');
  elsif old.status is distinct from new.status and new.status = 'reviewed' then
    perform public.notify(array[new.student_id], 'submission_reviewed',
      'أضأت شعلة جديدة 🔥', 'راجع المدرب لعبتك «' || new.title || '»' || coalesce(' — ' || left(new.mentor_feedback, 120), ''),
      '/student');
  elsif old.status is distinct from new.status and new.status = 'needs_changes' then
    perform public.notify(array[new.student_id], 'submission_changes',
      'لعبتك تحتاج تعديلًا بسيطًا', '«' || new.title || '»' || coalesce(' — ' || left(new.mentor_feedback, 120), ''),
      '/student');
  end if;
  return new;
end $$;

drop trigger if exists notify_submission on public.submissions;
create trigger notify_submission after insert or update of status on public.submissions
  for each row execute function public.notify_submission();

-- ---------- لوحة العمل ----------
create or replace function public.notify_task()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.assignee_id is distinct from new.created_by then
      perform public.notify(array[new.assignee_id], 'task_new', 'مهمة جديدة لك', new.title, '/board');
    end if;
  elsif old.status is distinct from new.status then
    if new.status = 'in_review' then
      perform public.notify(public.admin_ids(), 'task_review',
        case when new.kind = 'session_report' then 'تقرير جلسة بانتظار مراجعتك' else 'مهمة بانتظار مراجعتك' end,
        new.title, '/board?quick=review');
    elsif new.status = 'done' then
      perform public.notify(array[new.assignee_id], 'task_done',
        'اعتُمدت مهمتك ✓' || coalesce(' — ' || new.rating || ' من 5', ''), new.title, '/board');
    end if;
  elsif new.assignee_id is distinct from old.assignee_id then
    perform public.notify(array[new.assignee_id], 'task_new', 'مهمة جديدة لك', new.title, '/board');
  end if;
  return new;
end $$;

drop trigger if exists notify_task on public.tasks;
create trigger notify_task after insert or update of status, assignee_id on public.tasks
  for each row execute function public.notify_task();

create or replace function public.notify_task_comment()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  t public.tasks;
  who text;
begin
  if new.system then return new; end if;
  select * into t from public.tasks where id = new.task_id;
  select public.first_name(full_name) into who from public.profiles where id = new.author_id;
  perform public.notify(array[t.assignee_id, t.created_by, t.reviewed_by], 'task_comment',
    'ملاحظة جديدة من ' || coalesce(who, 'الفريق'), '«' || t.title || '»: ' || left(new.body, 140), '/board');
  return new;
end $$;

drop trigger if exists notify_task_comment on public.task_comments;
create trigger notify_task_comment after insert on public.task_comments
  for each row execute function public.notify_task_comment();

-- ---------- الأسابيع ----------
create or replace function public.notify_week()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.published and (tg_op = 'INSERT' or not old.published) then
    perform public.notify(
      (select coalesce(array_agg(id), '{}') from public.profiles where role = 'student'),
      'week_published', 'مهمة الأسبوع ' || new.number || ' صارت متاحة ✨', new.title, '/student');
  end if;
  return new;
end $$;

drop trigger if exists notify_week on public.weeks;
create trigger notify_week after insert or update of published on public.weeks
  for each row execute function public.notify_week();

-- ---------- الطلبات والرسائل (للإدارة) ----------
create or replace function public.notify_application()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.notify(public.admin_ids(), 'application_new',
    'طلب تسجيل جديد', new.student_name || ' — الصف ' || new.grade || '، ' || new.area, '/admin/applications');
  return new;
end $$;

drop trigger if exists notify_application on public.applications;
create trigger notify_application after insert on public.applications
  for each row execute function public.notify_application();

create or replace function public.notify_message()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.notify(public.admin_ids(), 'message_new',
    'رسالة جديدة من ' || new.name, left(new.body, 140), '/admin/messages');
  return new;
end $$;

drop trigger if exists notify_message on public.messages;
create trigger notify_message after insert on public.messages
  for each row execute function public.notify_message();
