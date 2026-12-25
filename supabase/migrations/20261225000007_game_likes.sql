-- =====================================================================
-- معرض الألعاب: إعجابات الزوار ❤️
-- الزائر لا يحتاج حساب. كل متصفح يعجب باللعبة مرة واحدة (معرّف عشوائي في كوكي).
-- السيرفر فقط يكتب ويقرأ (service role) — ولا نخزّن أي بيانات شخصية عن الزائر.
-- آمن للتشغيل أكثر من مرة.
-- =====================================================================

create table if not exists public.game_likes (
  submission_id uuid not null references public.submissions (id) on delete cascade,
  voter         text not null check (char_length(voter) between 16 and 64),  -- معرّف عشوائي من الكوكي
  ip            text,
  created_at    timestamptz not null default now(),
  primary key (submission_id, voter)
);
create index if not exists game_likes_ip_idx on public.game_likes (ip, created_at desc);
alter table public.game_likes enable row level security;
revoke all on public.game_likes from anon, authenticated;

-- عدد الإعجابات لكل لعبة (للعرض) — مسموح للطالب يشوف عدد إعجابات ألعابه
create or replace function public.like_counts(ids uuid[])
returns table (submission_id uuid, likes bigint) language sql stable security definer set search_path = public as $$
  select l.submission_id, count(*) from public.game_likes l
  where l.submission_id = any (ids)
    and exists (
      select 1 from public.submissions s
      where s.id = l.submission_id
        and (auth.uid() is null or s.student_id = auth.uid() or public.is_admin() or public.is_mentor_of(s.student_id))
    )
  group by l.submission_id;
$$;
revoke execute on function public.like_counts(uuid[]) from public, anon;
grant execute on function public.like_counts(uuid[]) to authenticated, service_role;

-- إعجاب أو إلغاؤه. يرجع العدد الجديد، أو null إذا اللعبة مش منشورة أو تجاوز الحد.
create or replace function public.toggle_like(sub uuid, v text, client_ip text)
returns bigint language plpgsql security definer set search_path = public as $$
declare
  n bigint;
begin
  -- فقط ألعاب تمت مراجعتها لطلاب ملفاتهم منشورة (موافقة الأهل)
  if not exists (
    select 1 from public.submissions s join public.profiles p on p.id = s.student_id
    where s.id = sub and s.status = 'reviewed' and p.public_portfolio
  ) then
    return null;
  end if;

  if exists (select 1 from public.game_likes where submission_id = sub and voter = v) then
    delete from public.game_likes where submission_id = sub and voter = v;
  else
    -- حد بسيط ضد العبث: 60 إعجاب في الساعة لكل جهاز
    if client_ip is not null and (select count(*) from public.game_likes where ip = client_ip and created_at > now() - interval '1 hour') >= 60 then
      return null;
    end if;
    insert into public.game_likes (submission_id, voter, ip) values (sub, v, client_ip);
  end if;
  select count(*) into n from public.game_likes where submission_id = sub;
  return n;
end $$;
revoke execute on function public.toggle_like(uuid, text, text) from public, anon, authenticated;
grant execute on function public.toggle_like(uuid, text, text) to service_role;
