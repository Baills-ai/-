import { randomUUID } from "node:crypto";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ListObjectsV2Command, PutObjectCommand } from "@aws-sdk/client-s3";
import { isAdmin, method } from "./_auth.js";
import { getR2Client, getR2Config, publicVideoUrl } from "./_r2.js";

const allowedTypes = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const maxBytes = 5 * 1024 * 1024 * 1024;

export default async function handler(req, res) {
  if (!method(req, res, "POST")) return;
  if (!isAdmin(req)) {
    res.status(401).json({ error: "管理者ログインが必要です" });
    return;
  }

  try {
    const { fileName, contentType, size } = req.body || {};
    if (typeof fileName !== "string" || !fileName.trim()) {
      res.status(400).json({ error: "動画ファイル名がありません" });
      return;
    }
    if (!allowedTypes.has(contentType)) {
      res.status(400).json({ error: "対応していない動画形式です" });
      return;
    }
    if (!Number.isFinite(size) || size <= 0 || size > maxBytes) {
      res.status(400).json({ error: "動画は5GB以下にしてください" });
      return;
    }

    const { bucket } = getR2Config();
    const client = getR2Client();
    const current = await client.send(new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: "videos/",
      MaxKeys: 51
    }));
    if ((current.KeyCount || 0) >= 50) {
      res.status(400).json({ error: "登録できる動画は最大50本です" });
      return;
    }

    const safeName = fileName
      .trim()
      .replace(/[\\/\\\\]/g, "-")
      .replace(/[^\\p{L}\\p{N}._-]+/gu, "-")
      .slice(-100) || "video";
    const key = `videos/${randomUUID()}-${safeName}`;
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType
    });
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 600 });

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      uploadUrl,
      pathname: key,
      url: publicVideoUrl(key),
      contentType
    });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "アップロードの準備に失敗しました"
    });
  }
}
