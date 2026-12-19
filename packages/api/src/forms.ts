import { formSubmissionSchema, type FormSubmission } from "@qabas/shared";
import { ApiError, type Db } from "./client";

/** إرسال أي من النماذج الأربعة: يُحفظ في القاعدة ويصل على إيميل الفريق */
export async function submitForm(db: Db, input: FormSubmission) {
  const v = formSubmissionSchema.parse(input);
  const { error } = await db.functions.invoke("submit-form", { body: v });
  if (error) throw new ApiError("صار خطأ في الإرسال، جرّب مرة ثانية");
}
