import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import { getR2Client, getR2Config, json, publicVideoUrl } from "./_shared.mjs";

export default async function handler(request) {
  if (request.method !== "GET") return json({ error: "この操作は許可されていません" }, 405);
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
      .filter(item => item.Key?.startsWith("videos/"))
      .sort((a, b) => new Date(b.LastModified || 0) - new Date(a.LastModified || 0))
      .slice(0, 50)
      .map(item => ({
        pathname: item.Key,
        url: publicVideoUrl(item.Key),
        uploadedAt: item.LastModified || null
      }));

    return json({ videos }, 200, { "Cache-Control": "no-store" });
  } catch (error) {
    return json({ error: error?.message || "動画一覧を取得できません" }, 503);
  }
}
