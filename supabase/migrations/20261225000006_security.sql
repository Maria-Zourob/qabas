-- =====================================================================
-- تقوية الأمان قبل دخول طلاب حقيقيين
-- 1) حدود للصور المرفوعة (الحجم والنوع) على مستوى التخزين نفسه
-- 2) سياسة قراءة الصور لا تنكسر مع مسار غير متوقع
-- 3) سجل محاولات الدخول لمنع تخمين كلمات السر
-- آمن للتشغيل أكثر من مرة.
-- =====================================================================

-- ---------- 1) حدود الصور ----------
-- التطبيق يضغط الصور قبل الرفع (أقل من 1.5MB)؛ هذا حاجز ثانٍ لو حاول أحد الرفع مباشرة.
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema = 'storage' and table_name = 'buckets' and column_name = 'file_size_limit') then
    update storage.buckets
       set file_size_limit = 2 * 1024 * 1024,
           allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png']
     where id in ('avatars', 'submissions', 'reports');
  end if;
end $$;

-- ---------- 2) قراءة الصور بأمان ----------
-- كانت السياسة تحوّل اسم المجلد إلى uuid مباشرة؛ أي مسار غريب كان يرمي خطأ.
create or replace function public.is_mentor_of_folder(folder text)
returns boolean language plpgsql stable security definer set search_path = public as $$
begin
  return public.is_mentor_of(folder::uuid);
exception when invalid_text_representation then
  return false;
end $$;

drop policy if exists "storage: read own / mentor / admin" on storage.objects;
create policy "storage: read own / mentor / admin"
  on storage.objects for select to authenticated
  using (bucket_id in ('avatars', 'submissions')
         and ((storage.foldername(name))[1] = auth.uid()::text
              or public.is_admin()
              or public.is_mentor_of_folder((storage.foldername(name))[1])));

-- ---------- 3) محاولات الدخول ----------
-- يكتب فيها السيرفر فقط (service role). لا أحد غيره يقرأ أو يكتب.
create table if not exists public.login_attempts (
  id          bigint generated always as identity primary key,
  username    text not null,
  ip          text,
  ok          boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists login_attempts_user_idx on public.login_attempts (username, created_at desc);
create index if not exists login_attempts_ip_idx on public.login_attempts (ip, created_at desc);
alter table public.login_attempts enable row level security;
revoke all on public.login_attempts from anon, authenticated;

-- هل هذا الدخول محظور مؤقتًا؟ (8 محاولات فاشلة لنفس الاسم أو 40 من نفس الجهاز خلال 15 دقيقة)
create or replace function public.login_blocked(u text, client_ip text)
returns boolean language sql stable security definer set search_path = public as $$
  select
    (select count(*) from public.login_attempts
      where username = lower(u) and not ok and created_at > now() - interval '15 minutes') >= 8
    or
    (client_ip is not null and (select count(*) from public.login_attempts
      where ip = client_ip and not ok and created_at > now() - interval '15 minutes') >= 40);
$$;

-- تسجيل محاولة؛ والنجاح يمسح الفشل السابق لنفس الاسم. ويحذف ما هو أقدم من يوم.
create or replace function public.log_login(u text, client_ip text, success boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if success then
    delete from public.login_attempts where username = lower(u) and not ok;
  else
    insert into public.login_attempts (username, ip, ok) values (lower(u), client_ip, false);
  end if;
  delete from public.login_attempts where created_at < now() - interval '1 day';
end $$;

revoke execute on function public.login_blocked(text, text) from public, anon, authenticated;
revoke execute on function public.log_login(text, text, boolean) from public, anon, authenticated;
grant execute on function public.login_blocked(text, text) to service_role;
grant execute on function public.log_login(text, text, boolean) to service_role;
