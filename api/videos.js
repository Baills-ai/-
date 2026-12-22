import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import { getR2Client, getR2Config, publicVideoUrl } from "./_r2.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const { bucket } = getR2Config();
    const client = getR2Client();
    const objects = [];
    let continuationToken;

    do {
      const page = await client.send(new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: "videos/",
        MaxKeys: 1000,
        ContinuationToken: continuationToken
      }));
      objects.push(...(page.Contents || []));
      continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
    } while (continuationToken && objects.length < 5000);

    const videos = objects
      .filter((item) => item.Key && item.Key.startsWith("videos/"))
      .sort((a, b) => new Date(b.LastModified || 0) - new Date(a.LastModified || 0))
      .slice(0, 50)
      .map((item) => ({
        pathname: item.Key,
        url: publicVideoUrl(item.Key),
        uploadedAt: item.LastModified || null
      }));

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ videos });
  } catch (error) {
    res.status(500).json({
      error: error?.message || "動画一覧を取得できません。R2の設定を確認してください。"
    });
  }
}
