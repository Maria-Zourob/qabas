import type { Portfolio } from "@qabas/shared";
import { unwrap, type Db } from "./client";

/** ملف الإنجاز: يرجع null إذا الملف خاص والزائر غير مسموح له */
export async function getPortfolio(db: Db, username: string) {
  return unwrap(await db.rpc("get_portfolio", { p_username: username })) as Portfolio | null;
}
