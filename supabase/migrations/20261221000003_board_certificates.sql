-- =====================================================================
-- قبس — لوحة عمل الفريق (مهام المدربين وتقارير الجلسات) + شهادات الإتمام
-- يُشغَّل بعد 0001 و 0002. آمن للتشغيل مرة واحدة.
-- =====================================================================

-- ---------- الأنواع ----------
create type public.task_kind     as enum ('session_report', 'prep', 'follow_up', 'other');
create type public.task_status   as enum ('todo', 'in_progress', 'in_review', 'done');
create type public.task_priority as enum ('low', 'normal', 'high');

-- ---------- المهام ----------
create table public.tasks (
  id            uuid primary key default gen_random_uuid(),
  kind          public.task_kind not null default 'other',
  status        public.task_status not null default 'todo',
  priority      public.task_priority not null default 'normal',
  title         text not null check (char_length(title) between 2 and 120),
  description   text check (char_length(description) <= 2000),
  assignee_id   uuid not null references public.profiles (id) on delete cascade,  -- المدرب
  created_by    uuid references public.profiles (id) on delete set null,
  due_date      date,
  position      double precision not null default extract(epoch from now()),     -- الترتيب داخل العمود

  -- تقرير الجلسة الوجاهية (kind = session_report)
  group_id      uuid references public.groups (id) on delete set null,
  week_id       uuid references public.weeks (id) on delete set null,
  session_date  date,
  present_ids   uuid[] not null default '{}',     -- الطلاب الحاضرون
  covered       text check (char_length(covered) <= 2000),     -- ماذا أنجزنا
  challenges    text check (char_length(challenges) <= 2000),  -- التحديات
  next_steps    text check (char_length(next_steps) <= 2000),  -- الخطوة القادمة
  photos        text[] not null default '{}',     -- مسارات داخل bucket reports (حتى 4)

  -- مراجعة الإدارة
  rating        smallint check (rating between 1 and 5),
  admin_note    text check (char_length(admin_note) <= 2000),
  reviewed_by   uuid references public.profiles (id) on delete set null,
  reviewed_at   timestamptz,

  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint photos_max check (coalesce(array_length(photos, 1), 0) <= 4)
);
create index on public.tasks (assignee_id, status);
create index on public.tasks (status, position);

create trigger tasks_touch before update on public.tasks
  for each row execute function public.touch_updated_at();

-- ملاحظات المهمة + سجلّ الحركة (system = true: «نقلت المهمة إلى…»)
create table public.task_comments (
  id          uuid primary key default gen_random_uuid(),
  task_id     uuid not null references public.tasks (id) on delete cascade,
  author_id   uuid references public.profiles (id) on delete set null,
  body        text not null check (char_length(body) between 1 and 2000),
  system      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index on public.task_comments (task_id, created_at);

-- ---------- قواعد المهام ----------
-- المدرب: يعدّل مهامه فقط، لا يلمس التقييم، لا ينقل إلى «مكتمل»، ولا يعدّل مهمة مكتملة.
-- الإدارة: كل شيء. التقييم يسجّل المراجِع والوقت تلقائيًا.
create or replace function public.guard_task()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then
    if tg_op = 'UPDATE' and (new.rating is distinct from old.rating or new.admin_note is distinct from old.admin_note) then
      new.reviewed_by := auth.uid();
      new.reviewed_at := now();
    end if;
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.assignee_id := auth.uid();
    new.created_by  := auth.uid();
    new.rating := null; new.admin_note := null; new.reviewed_by := null; new.reviewed_at := null;
    if new.status = 'done' then new.status := 'todo'; end if;
    return new;
  end if;

  -- UPDATE من المدرب
  if old.status = 'done' then
    raise exception 'المهمة مكتملة ومعتمدة، لا يمكن تعديلها' using errcode = '42501';
  end if;
  if new.status = 'done' then
    raise exception 'الإدارة فقط تعتمد المهمة' using errcode = '42501';
  end if;
  new.assignee_id := old.assignee_id;
  new.created_by  := old.created_by;
  new.rating      := old.rating;
  new.admin_note  := old.admin_note;
  new.reviewed_by := old.reviewed_by;
  new.reviewed_at := old.reviewed_at;
  return new;
end $$;

create trigger tasks_guard before insert or update on public.tasks
  for each row execute function public.guard_task();

-- سجل الحركة: كل تغيير حالة أو تقييم يُكتب كملاحظة نظام
create or replace function public.log_task_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  label text;
  st constant jsonb := '{"todo":"مخطّط","in_progress":"قيد التنفيذ","in_review":"بانتظار المراجعة","done":"مكتمل"}';
begin
  if tg_op = 'INSERT' then
    insert into public.task_comments (task_id, author_id, body, system) values (new.id, auth.uid(), 'أنشأ المهمة', true);
    return new;
  end if;
  if new.status is distinct from old.status then
    label := st ->> new.status::text;
    insert into public.task_comments (task_id, author_id, body, system)
    values (new.id, auth.uid(), 'نقل المهمة إلى «' || label || '»', true);
  end if;
  if new.rating is distinct from old.rating and new.rating is not null then
    insert into public.task_comments (task_id, author_id, body, system)
    values (new.id, auth.uid(), 'قيّم المهمة ' || new.rating || ' من 5', true);
  end if;
  return new;
end $$;

create trigger tasks_log after insert or update on public.tasks
  for each row execute function public.log_task_change();

alter table public.tasks         enable row level security;
alter table public.task_comments enable row level security;

create policy "tasks: admin all" on public.tasks for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "tasks: trainer reads own" on public.tasks for select to authenticated
  using (assignee_id = auth.uid());
create policy "tasks: trainer creates own" on public.tasks for insert to authenticated
  with check (public.my_role() = 'mentor');
create policy "tasks: trainer updates own" on public.tasks for update to authenticated
  using (assignee_id = auth.uid()) with check (assignee_id = auth.uid());
create policy "tasks: trainer deletes own unfinished" on public.tasks for delete to authenticated
  using (assignee_id = auth.uid() and status <> 'done');

create or replace function public.can_see_task(t uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from public.tasks where id = t and assignee_id = auth.uid());
$$;

create policy "task_comments: read if task visible" on public.task_comments for select to authenticated
  using (public.can_see_task(task_id));
create policy "task_comments: write own note" on public.task_comments for insert to authenticated
  with check (author_id = auth.uid() and system = false and public.can_see_task(task_id));
create policy "task_comments: delete own note" on public.task_comments for delete to authenticated
  using (author_id = auth.uid() and system = false);

-- صور تقارير الجلسات: المدرب يرفع في مجلده، والإدارة تقرأ الجميع
insert into storage.buckets (id, name, public) values ('reports', 'reports', false)
on conflict (id) do nothing;

create policy "reports: trainer writes own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'reports' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "reports: trainer deletes own folder" on storage.objects for delete to authenticated
  using (bucket_id = 'reports' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "reports: read own or admin" on storage.objects for select to authenticated
  using (bucket_id = 'reports' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- ---------- الشهادات ----------
create table public.certificates (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  student_id  uuid not null references public.profiles (id) on delete cascade,
  program     text not null default 'البرنامج الأول: أساسيات البرمجة وصناعة الألعاب',
  weeks_done  smallint not null default 0,
  issued_by   uuid references public.profiles (id) on delete set null,
  issued_at   timestamptz not null default now(),
  revoked     boolean not null default false,
  unique (student_id, program)
);

alter table public.certificates enable row level security;
create policy "certificates: admin all" on public.certificates for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "certificates: student and trainer read" on public.certificates for select to authenticated
  using (student_id = auth.uid() or public.is_mentor_of(student_id));

-- التحقق العام من الشهادة (رمز QR): يرجع الاسم والبرنامج والتاريخ فقط
create or replace function public.verify_certificate(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'code', c.code, 'full_name', p.full_name, 'program', c.program,
    'weeks_done', c.weeks_done, 'issued_at', c.issued_at, 'revoked', c.revoked
  )
  from public.certificates c join public.profiles p on p.id = c.student_id
  where c.code = upper(p_code);
$$;
grant execute on function public.verify_certificate(text) to anon, authenticated;
