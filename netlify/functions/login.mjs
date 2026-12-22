import { json, readBody, sessionCookie } from "./_shared.mjs";

export default async function handler(request) {
  if (request.method !== "POST") return json({ error: "この操作は許可されていません" }, 405);
  try {
    const body = await readBody(request);
    const supplied = body?.password;
    const expected = process.env.ADMIN_PASSWORD;
    if (!expected || typeof supplied !== "string" || supplied.length > 200 || supplied !== expected) {
      return json({ error: "パスワードが違います" }, 401);
    }
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(), "Cache-Control": "no-store" });
  } catch (error) {
    return json({ error: error?.message || "ログインできませんでした" }, 500);
  }
}
