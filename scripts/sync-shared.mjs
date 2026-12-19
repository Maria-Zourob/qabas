// ينسخ قواعد التحقق من packages/shared إلى Edge Functions حتى يبقى مصدرها واحدًا.
// شغّليه بعد أي تعديل على schemas.ts:  pnpm sync:shared
import { readFileSync, writeFileSync } from "node:fs";

const src = "packages/shared/src/schemas.ts";
const dest = "supabase/functions/_shared/schemas.ts";
const header = "// ⚠️ ملف منسوخ تلقائيًا من packages/shared/src/schemas.ts — لا تعدّليه هنا، شغّلي pnpm sync:shared\n";
writeFileSync(dest, header + readFileSync(src, "utf8"));
console.log(`synced ${src} → ${dest}`);
