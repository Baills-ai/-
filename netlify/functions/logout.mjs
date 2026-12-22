import { clearSessionCookie, json } from "./_shared.mjs";

export default async function handler(request) {
  if (request.method !== "POST") return json({ error: "この操作は許可されていません" }, 405);
  return json({ ok: true }, 200, {
    "Set-Cookie": clearSessionCookie(),
    "Cache-Control": "no-store"
  });
}
