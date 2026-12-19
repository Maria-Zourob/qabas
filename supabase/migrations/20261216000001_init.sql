-- =====================================================================
-- قبس — قاعدة البيانات الأساسية
-- الأدوار: admin (الإدارة) · mentor (المرشدون) · student (الطلاب)
-- كل الصلاحيات هنا في قاعدة البيانات (RLS) حتى يرثها الموقع والتطبيق معًا
-- =====================================================================

-- ---------- الأنواع ----------
create type public.user_role as enum ('admin', 'mentor', 'student');
create type public.application_status as enum ('new', 'contacted', 'accepted', 'waitlisted', 'rejected');
create type public.submission_status as enum ('submitted', 'needs_changes', 'reviewed');
create type public.message_kind as enum ('contact', 'join', 'partner');

-- ---------- الجداول ----------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  role          public.user_role not null default 'student',
  full_name     text not null default '',
  username      text unique check (username ~ '^[a-z0-9_.]{3,30}$'),
  avatar_path   text,                         -- مسار الصورة داخل bucket avatars
  grade         smallint check (grade in (8, 9)),
  area          text,
  group_id      uuid,
  bio           text check (char_length(bio) <= 300),
  -- الملف العام لا يظهر إلا إذا وافق ولي الأمر وفعّلته الإدارة
  public_portfolio boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  mentor_id   uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

alter table public.profiles
  add constraint profiles_group_fk foreign key (group_id) references public.groups (id) on delete set null;

create table public.weeks (
  id          uuid primary key default gen_random_uuid(),
  number      smallint not null unique check (number > 0),
  title       text not null,
  summary     text,
  task        text,                            -- مهمة الأسبوع
  video_url   text,
  published   boolean not null default false,
  created_at  timestamptz not null default now()
);

create table public.submissions (
  id              uuid primary key default gen_random_uuid(),
  student_id      uuid not null references public.profiles (id) on delete cascade,
  week_id         uuid not null references public.weeks (id) on delete cascade,
  title           text not null check (char_length(title) between 2 and 80),
  game_url        text check (game_url ~ '^https?://'),
  description     text check (char_length(description) <= 1000),
  cover_path      text,                        -- صورة اللعبة داخل bucket submissions
  status          public.submission_status not null default 'submitted',
  mentor_feedback text check (char_length(mentor_feedback) <= 1000),
  reviewed_by     uuid references public.profiles (id) on delete set null,
  reviewed_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (student_id, week_id)                 -- تسليم واحد لكل أسبوع
);

-- طلبات «سجّل اهتمامك» — تُدخل فقط عبر Edge Function (service role)
create table public.applications (
  id                uuid primary key default gen_random_uuid(),
  student_name      text not null,
  grade             smallint not null check (grade in (8, 9)),
  area              text not null,
  guardian_name     text not null,
  guardian_phone    text not null,
  has_phone_at_home boolean not null,
  notes             text,
  guardian_consent  boolean not null check (guardian_consent),
  status            public.application_status not null default 'new',
  student_id        uuid references public.profiles (id) on delete set null,
  handled_by        uuid references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now()
);

-- رسائل التواصل والانضمام والشراكة — تُدخل فقط عبر Edge Function
create table public.messages (
  id            uuid primary key default gen_random_uuid(),
  kind          public.message_kind not null,
  name          text not null,
  email         text,
  phone         text,
  organization  text,
  role_interest text,
  body          text not null,
  is_read       boolean not null default false,
  created_at    timestamptz not null default now()
);

create index on public.profiles (group_id);
create index on public.submissions (student_id);
create index on public.submissions (week_id);
create index on public.applications (status, created_at desc);
create index on public.messages (is_read, created_at desc);

-- ---------- دوال مساعدة للصلاحيات ----------
-- security definer حتى لا تدخل في حلقة RLS عند قراءة profiles
create or replace function public.my_role()
returns public.user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'admin', false);
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin', 'mentor'), false);
$$;

-- هل المستخدم الحالي مرشد مجموعة هذا الطالب؟
create or replace function public.is_mentor_of(student uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles s
    join public.groups g on g.id = s.group_id
    where s.id = student and g.mentor_id = auth.uid()
  );
$$;

-- ---------- Triggers ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger submissions_touch before update on public.submissions
  for each row execute function public.touch_updated_at();

-- إنشاء profile تلقائيًا لكل حساب جديد (الدور دائمًا student، والإدارة ترفعه يدويًا)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'username'
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- الطالب أو المرشد لا يقدر يغيّر دوره أو مجموعته أو اسم المستخدم أو إظهار ملفه
-- (auth.uid() فارغ يعني سياق السيرفر/service role أو محرر SQL — مسموح)
create or replace function public.protect_profile_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if new.role is distinct from old.role
     or new.group_id is distinct from old.group_id
     or new.username is distinct from old.username
     or new.grade is distinct from old.grade
     or new.public_portfolio is distinct from old.public_portfolio then
    raise exception 'غير مسموح بتعديل هذه الحقول' using errcode = '42501';
  end if;
  return new;
end $$;

create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ضبط من يعدّل ماذا في التسليمات:
-- الطالب: المحتوى فقط، وأي تعديل يرجع الحالة إلى «مُسلَّم» — والمرشد: الحالة والملاحظة فقط
create or replace function public.guard_submission_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  if auth.uid() = old.student_id then
    if old.status = 'reviewed' then
      raise exception 'التسليم تمت مراجعته ولا يمكن تعديله' using errcode = '42501';
    end if;
    new.status          := 'submitted';
    new.mentor_feedback := old.mentor_feedback;
    new.reviewed_by     := old.reviewed_by;
    new.reviewed_at     := old.reviewed_at;
    new.student_id      := old.student_id;
    new.week_id         := old.week_id;
    return new;
  end if;

  if public.is_mentor_of(old.student_id) then
    new.title       := old.title;
    new.game_url    := old.game_url;
    new.description := old.description;
    new.cover_path  := old.cover_path;
    new.student_id  := old.student_id;
    new.week_id     := old.week_id;
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
    return new;
  end if;

  raise exception 'غير مسموح' using errcode = '42501';
end $$;

create trigger submissions_guard before update on public.submissions
  for each row execute function public.guard_submission_update();

-- ---------- RLS ----------
alter table public.profiles     enable row level security;
alter table public.groups       enable row level security;
alter table public.weeks        enable row level security;
alter table public.submissions  enable row level security;
alter table public.applications enable row level security;
alter table public.messages     enable row level security;

-- profiles
create policy "profiles: read own, mentor reads group, admin reads all"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin() or public.is_mentor_of(id)
         or (role in ('admin', 'mentor')));   -- الطلاب يرون أسماء الفريق
create policy "profiles: update own or admin"
  on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());
create policy "profiles: admin deletes"
  on public.profiles for delete to authenticated using (public.is_admin());

-- groups
create policy "groups: staff and members read"
  on public.groups for select to authenticated
  using (public.is_staff() or id = (select group_id from public.profiles where id = auth.uid()));
create policy "groups: admin writes"
  on public.groups for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- weeks
create policy "weeks: published for everyone signed in, all for staff"
  on public.weeks for select to authenticated
  using (published or public.is_staff());
create policy "weeks: admin writes"
  on public.weeks for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- submissions
create policy "submissions: read own / mentor / admin"
  on public.submissions for select to authenticated
  using (student_id = auth.uid() or public.is_admin() or public.is_mentor_of(student_id));
create policy "submissions: student inserts own"
  on public.submissions for insert to authenticated
  with check (student_id = auth.uid() and public.my_role() = 'student' and status = 'submitted'
              and mentor_feedback is null);
create policy "submissions: update own / mentor / admin"
  on public.submissions for update to authenticated
  using (student_id = auth.uid() or public.is_admin() or public.is_mentor_of(student_id));
create policy "submissions: student deletes own unreviewed, admin any"
  on public.submissions for delete to authenticated
  using ((student_id = auth.uid() and status <> 'reviewed') or public.is_admin());

-- applications & messages: الإدارة فقط (الإدخال عبر Edge Function بـ service role)
create policy "applications: admin" on public.applications for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "messages: admin" on public.messages for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- ملف الإنجاز العام (بيانات محدودة فقط) ----------
-- يرجع الاسم الأول والصورة والتسليمات المراجَعة فقط، ولا يكشف المنطقة أو الهاتف
create or replace function public.get_portfolio(p_username text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'username',   p.username,
    'first_name', split_part(p.full_name, ' ', 1),
    'full_name',  case when p.id = auth.uid() or public.is_admin() or public.is_mentor_of(p.id)
                       then p.full_name end,
    'avatar_path', p.avatar_path,
    'bio',        p.bio,
    'grade',      p.grade,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'week_number', w.number, 'week_title', w.title,
        'title', s.title, 'game_url', s.game_url, 'description', s.description,
        'cover_path', s.cover_path, 'mentor_feedback', s.mentor_feedback,
        'reviewed_at', s.reviewed_at
      ) order by w.number)
      from public.submissions s join public.weeks w on w.id = s.week_id
      where s.student_id = p.id and s.status = 'reviewed'
    ), '[]'::jsonb)
  )
  from public.profiles p
  where p.username = p_username
    and p.role = 'student'
    and (p.public_portfolio or p.id = auth.uid() or public.is_admin() or public.is_mentor_of(p.id));
$$;

grant execute on function public.get_portfolio(text) to anon, authenticated;
