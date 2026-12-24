// حد بسيط ضد الإزعاج: 5 إرسالات لكل جهاز خلال 10 دقائق.
// (في الذاكرة فقط — كافٍ لموقع بحجم قبس؛ يمكن استبداله لاحقًا بـ Upstash أو جدول في Supabase)
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const MAX = 5;

export function allow(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (list.length >= MAX) return false;
  list.push(now);
  hits.set(ip, list);
  return true;
}
