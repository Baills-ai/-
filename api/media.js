import { publicVideoUrl } from "./_r2.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).end();
    return;
  }
  const name = req.query?.name;
  if (typeof name !== "string" || !name.startsWith("videos/") || name.includes("..")) {
    res.status(404).end();
    return;
  }
  try {
    res.setHeader("Cache-Control", "public, max-age=300");
    res.statusCode = 302;
    res.setHeader("Location", publicVideoUrl(name));
    res.end();
  } catch {
    res.status(503).json({ error: "動画保存先の設定が完了していません" });
  }
}
