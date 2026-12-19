// قبول طلب: الإدارة فقط. ينشئ حساب الطالب باسم مستخدم وكلمة سر مؤقتة
import { createClient } from "@supabase/supabase-js";
import { corsHeaders, json } from "../_shared/cors.ts";
import { approveApplicationSchema } from "../_shared/schemas.ts";

const url = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const internalDomain = Deno.env.get("INTERNAL_EMAIL_DOMAIN")!;

// كلمة سر سهلة القراءة على الجوال: كلمة + 4 أرقام (بدون حروف متشابهة)
function tempPassword() {
  const words = ["qabas", "shoala", "nour", "fikra", "lueba", "najma", "sahm", "qamar"];
  const n = crypto.getRandomValues(new Uint32Array(2));
  return `${words[n[0] % words.length]}${(1000 + (n[1] % 9000)).toString()}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  // 1) التحقق أن المتصل أدمن (من التوكن الخاص به، وليس من الـ body)
  const jwt = req.headers.get("Authorization")?.replace("Bearer ", "");
  if (!jwt) return json({ error: "unauthorized" }, 401);
  const { data: caller } = await admin.auth.getUser(jwt);
  if (!caller.user) return json({ error: "unauthorized" }, 401);
  const { data: callerProfile } = await admin.from("profiles").select("role").eq("id", caller.user.id).single();
  if (callerProfile?.role !== "admin") return json({ error: "forbidden" }, 403);

  // 2) التحقق من المدخلات
  const parsed = approveApplicationSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid", issues: parsed.error.flatten() }, 400);
  const { applicationId, username, groupId } = parsed.data;

  const { data: app } = await admin.from("applications").select("*").eq("id", applicationId).single();
  if (!app) return json({ error: "application not found" }, 404);
  if (app.student_id) return json({ error: "already approved" }, 409);

  const { data: taken } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
  if (taken) return json({ error: "اسم المستخدم مستخدم، اختاري غيره" }, 409);

  // 3) إنشاء الحساب — trigger handle_new_user ينشئ الـ profile تلقائيًا
  const password = tempPassword();
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: `${username}@${internalDomain}`,
    password,
    email_confirm: true,
    user_metadata: { full_name: app.student_name, username },
  });
  if (createErr || !created.user) return json({ error: createErr?.message ?? "create failed" }, 500);

  const studentId = created.user.id;
  await admin
    .from("profiles")
    .update({ grade: app.grade, area: app.area, group_id: groupId ?? null })
    .eq("id", studentId);
  await admin
    .from("applications")
    .update({ status: "accepted", student_id: studentId, handled_by: caller.user.id })
    .eq("id", applicationId);

  // كلمة السر ترجع مرة واحدة فقط ولا تُحفظ في أي مكان
  return json({ studentId, username, password });
});
