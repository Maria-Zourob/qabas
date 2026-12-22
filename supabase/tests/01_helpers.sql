-- أدوات الاختبار: كل فحص يطبع "ok - ..." أو يوقف الاختبار برسالة واضحة
create schema t;
grant usage on schema t to anon, authenticated;

create function t.ok(cond boolean, name text) returns void language plpgsql as $$
begin
  if cond is distinct from true then
    raise exception 'FAIL - %', name;
  end if;
  raise notice 'ok - %', name;
end $$;

create function t.eq(got bigint, want bigint, name text) returns void language plpgsql as $$
begin
  if got is distinct from want then
    raise exception 'FAIL - % (got %, want %)', name, got, want;
  end if;
  raise notice 'ok - %', name;
end $$;

-- ينفّذ أمرًا ويتوقّع أن يُرفض (خطأ صلاحية أو قاعدة)
create function t.throws(stmt text, name text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    raise notice 'ok - % (رُفض: %)', name, sqlerrm;
    return;
  end;
  raise exception 'FAIL - % (كان يجب أن يُرفض)', name;
end $$;

-- عدد الصفوف التي يغيّرها أمر (لاختبار UPDATE/DELETE الذي تحجبه RLS بصمت)
create function t.affected(stmt text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute stmt;
  get diagnostics n = row_count;
  return n;
end $$;

grant execute on all functions in schema t to anon, authenticated;
