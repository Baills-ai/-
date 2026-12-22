# ひなの♡ — Video Gallery

A lightweight video gallery. Visitors can view the public gallery; only an authenticated administrator can request upload URLs or delete videos.

## Vercel environment variables

Keep every value in Vercel Project Settings → Environment Variables. Never commit credentials.

- `ADMIN_PASSWORD`: unique administrator password.
- `SESSION_SECRET`: random secret with at least 32 bytes.
- `R2_ACCOUNT_ID`: Cloudflare account ID.
- `R2_ACCESS_KEY_ID`: R2 S3 access key ID.
- `R2_SECRET_ACCESS_KEY`: R2 S3 secret access key.
- `R2_BUCKET_NAME`: bucket name.
- `R2_PUBLIC_URL`: public base URL for the bucket, without a trailing slash.

Use an R2 API token scoped only to this bucket with Object Read & Write permissions. Do not use account-wide credentials.

## Cloudflare R2 setup

1. Create a bucket in Cloudflare R2.
2. Create an R2 S3 API token scoped to that bucket with Object Read & Write.
3. Enable public read access for the bucket and set its public development URL or a custom domain. Copy that base URL into `R2_PUBLIC_URL`.
4. Configure bucket CORS:
   - Allowed origins: `https://hina-video-room.vercel.app`, `https://hina-video-room-a-491e.vercel.app`, and the exact custom site origin if one is added.
   - Allowed methods: `PUT`, `GET`, `HEAD`.
   - Allowed headers: `Content-Type`.
   - Expose headers: `ETag`.
   - Max age: `3600` seconds.
5. Add the six environment variables in Vercel for Production and Preview, then redeploy.

A public bucket makes every object in it publicly readable. Store only videos intended for public viewing. Never upload private or sensitive material.

## Upload flow

The browser asks the Vercel API for a short-lived presigned upload URL. The API checks the signed admin session before issuing it. The browser uploads directly to R2; the video bytes do not pass through a Vercel Function. Listing and deletion are handled server-side.

The current UI allows videos up to 5 GB and 20 minutes, with a gallery limit of 50 items. A single S3-compatible PutObject upload is used, so the 5 GB cap is intentional.

## Access model

Visitors can view the public gallery. Upload URL issuance and deletion require a signed, HTTP-only administrator session cookie. R2 credentials remain server-side in Vercel environment variables.
