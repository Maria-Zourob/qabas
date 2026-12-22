#!/usr/bin/env bash
# اختبارات قاعدة البيانات على Postgres عادي (محليًا أو في GitHub Actions).
# يبني قاعدة جديدة فاضية، يشغّل المحاكاة + الـ migrations بالترتيب + seed، ثم اختبارات الصلاحيات.
# المتطلبات: psql، ومتغيرات الاتصال المعتادة (PGHOST / PGUSER / PGPASSWORD) إن لزم.
set -euo pipefail
cd "$(dirname "$0")/.."

DB="${TEST_DB:-qabas_test}"
psql -v ON_ERROR_STOP=1 -q -d postgres -c "set client_min_messages = warning" -c "drop database if exists $DB" -c "create database $DB"

run() { psql -v ON_ERROR_STOP=1 -q -d "$DB" -f "$1" >/dev/null; echo "✓ $1"; }
run supabase/tests/00_stub.sql
for f in supabase/migrations/*.sql; do run "$f"; done
run supabase/seed.sql
psql -v ON_ERROR_STOP=1 -q -d "$DB" -c "set client_min_messages = warning; truncate public.weeks, public.groups cascade" >/dev/null  # الاختبارات تبني بياناتها
run supabase/tests/01_helpers.sql

echo "— اختبارات الصلاحيات —"
# نتائج الاستعلامات نخفيها؛ نعرض فقط سطور ok / FAIL والعناوين
psql -v ON_ERROR_STOP=1 -q -d "$DB" -f supabase/tests/10_rls.sql 2>&1 >/dev/null \
  | sed -e 's/^psql:[^:]*:[0-9]*: //' -e 's/^NOTICE:  //' | grep -v '^CONTEXT:\|^PL/pgSQL\|^SQL statement'
exit "${PIPESTATUS[0]}"
