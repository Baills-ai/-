import { createHmac, timingSafeEqual } from "node:crypto";
import { S3Client } from "@aws-sdk/client-s3";

const COOKIE_NAME = "video_room_admin";
const SESSION_MS = 8 * 60 * 60 * 1000;

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}

export function readBody(request) {
  return request.json().catch(() => ({}));
}

function sign(value) {
  return createHmac("sha256", process.env.SESSION_SECRET || "")
    .update(value)
    .digest("hex");
}

export function isAdmin(request) {
  if (!process.env.SESSION_SECRET) return false;
  const cookieHeader = request.headers.get("cookie") || "";
  const pair = cookieHeader.split(";").map(v => v.trim())
    .find(v => v.startsWith(COOKIE_NAME + "="));
  if (!pair) return false;

  let value;
  try { value = decodeURIComponent(pair.slice(COOKIE_NAME.length + 1)); }
  catch { return false; }

  const [expires, signature] = value.split(".");
  if (!expires || !signature || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;

  const expected = sign(expires);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function sessionCookie() {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRETは32文字以上で設定してください");
  }
  const expires = String(Date.now() + SESSION_MS);
  const value = expires + "." + sign(expires);
  return `${COOKIE_NAME}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`;
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
}

export function getR2Config() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const bucket = process.env.R2_BUCKET_NAME;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  if (!accountId || !bucket || !accessKeyId || !secretAccessKey || !publicUrl) {
    throw new Error("動画保存先の設定がまだ完了していません");
  }
  return { accountId, bucket, accessKeyId, secretAccessKey, publicUrl };
}

export function getR2Client() {
  const { accountId, accessKeyId, secretAccessKey } = getR2Config();
  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey }
  });
}

export function publicVideoUrl(key) {
  const { publicUrl } = getR2Config();
  return `${publicUrl}/${key.split("/").map(encodeURIComponent).join("/")}`;
}

export function methodNotAllowed() {
  return json({ error: "この操作は許可されていません" }, 405, { Allow: "GET, POST" });
}
