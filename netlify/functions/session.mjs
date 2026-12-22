import { isAdmin, json } from "./_shared.mjs";

export default async function handler(request) {
  if (request.method !== "GET") return json({ error: "この操作は許可されていません" }, 405);
  return json({ isAdmin: isAdmin(request) }, 200, { "Cache-Control": "no-store" });
}
