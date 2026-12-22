import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { isAdmin, method } from "./_auth.js";
import { getR2Client, getR2Config } from "./_r2.js";

export default async function handler(req, res) {
  if (!method(req, res, "POST")) return;
  if (!isAdmin(req)) {
    res.status(401).json({ error: "管理者ログインが必要です" });
    return;
  }

  const name = req.body?.name;
  if (typeof name !== "string" || !name.startsWith("videos/") || name.includes("..")) {
    res.status(400).json({ error: "対象の動画が不正です" });
    return;
  }

  try {
    const { bucket } = getR2Config();
    await getR2Client().send(new DeleteObjectCommand({
      Bucket: bucket,
      Key: name
    }));
    res.status(200).json({ ok: true });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "削除できませんでした"
    });
  }
}
