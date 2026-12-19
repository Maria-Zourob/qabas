-- =====================================================================
-- قبس — تخزين الصور (خاص، يُعرض عبر روابط موقّعة signed URLs)
-- المسار دائمًا: <user_id>/<اسم الملف>  مثل  2f1c.../avatar.webp
-- =====================================================================

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', false), ('submissions', 'submissions', false)
on conflict (id) do nothing;

-- صاحب المجلد يرفع ويعدّل ويحذف ملفاته
create policy "storage: owner writes own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars', 'submissions')
              and (storage.foldername(name))[1] = auth.uid()::text);

create policy "storage: owner updates own folder"
  on storage.objects for update to authenticated
  using (bucket_id in ('avatars', 'submissions')
         and (storage.foldername(name))[1] = auth.uid()::text);

create policy "storage: owner deletes own folder"
  on storage.objects for delete to authenticated
  using (bucket_id in ('avatars', 'submissions')
         and (storage.foldername(name))[1] = auth.uid()::text);

-- القراءة: صاحب الملف، مرشده، الإدارة
create policy "storage: read own / mentor / admin"
  on storage.objects for select to authenticated
  using (bucket_id in ('avatars', 'submissions')
         and ((storage.foldername(name))[1] = auth.uid()::text
              or public.is_admin()
              or public.is_mentor_of(((storage.foldername(name))[1])::uuid)));

-- ملاحظة: صور الملفات العامة (public_portfolio) تُخدم عبر signed URL يولّدها
-- السيرفر بعد التحقق من get_portfolio، وليس بفتح الـ bucket للعامة.
