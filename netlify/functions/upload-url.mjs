import { randomUUID } from "node:crypto";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ListObjectsV2Command, PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2Client, getR2Config, isAdmin, json, publicVideoUrl, readBody } from "./_shared.mjs";

const allowedTypes = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const maxBytes = 5 * 1024 * 1024 * 1024;

export default async function handler(request) {
  if (request.method !== "POST") return json({ error: "この操作は許可されていません" }, 405);
  if (!isAdmin(request)) return json({ error: "管理者ログインが必要です" }, 401);

  try {
    const body = await readBody(request);
    const { fileName, contentType, size } = body || {};
    if (typeof fileName !== "string" || !fileName.trim()) return json({ error: "動画ファイルを選んでください" }, 400);
    if (!allowedTypes.has(contentType)) return json({ error: "対応していない動画形式です" }, 400);
    if (!Number.isFinite(size) || size <= 0 || size > maxBytes) return json({ error: "動画は5GB以下にしてください" }, 400);

    const { bucket } = getR2Config();
    const client = getR2Client();
    const current = await client.send(new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: "videos/",
      MaxKeys: 51
    }));
    if ((current.KeyCount || 0) >= 50) return json({ error: "登録できる動画は最大50本です" }, 400);

    const safeName = fileName.trim()
      .replace(/[\\/]/g, "-")
      .replace(/[^A-Za-z0-9._-]+/g, "-")
      .slice(-100) || "video";
    const key = "videos/" + randomUUID() + "-" + safeName;
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType
    });
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 600 });

    return json({
      uploadUrl,
      pathname: key,
      url: publicVideoUrl(key),
      contentType
    }, 200, { "Cache-Control": "no-store" });
  } catch (error) {
    return json({ error: error?.message || "アップロードの準備に失敗しました" }, 500);
  }
}
