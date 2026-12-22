# Video Room

A simple, mobile-friendly video gallery. Visitors can watch videos in the public gallery. Only an authenticated administrator can request upload URLs.

## Hosting

- Netlify hosts the static website and serverless API functions.
- Cloudflare R2 stores video files. Video bytes are uploaded directly from the browser to R2, not through a Netlify Function.

## Netlify setup

Import the GitHub repository and select the `netlify-migration` branch. Netlify reads `netlify.toml`, publishes the site, and builds functions from `netlify/functions`.

Set these environment variables in Netlify site settings. Never commit their values:

- `ADMIN_PASSWORD`: a new, unique administrator password.
- `SESSION_SECRET`: a random secret of at least 32 characters.
- `R2_ACCOUNT_ID`: Cloudflare account ID.
- `R2_BUCKET_NAME`: R2 bucket name.
- `R2_ACCESS_KEY_ID`: bucket-scoped R2 S3 access key.
- `R2_SECRET_ACCESS_KEY`: matching R2 S3 secret.
- `R2_PUBLIC_URL`: public base URL for the bucket, without a trailing slash.

Use an R2 token scoped only to the video bucket with Object Read & Write permissions. Keep credentials in Netlify environment variables.

## Cloudflare R2 setup

1. Create an R2 bucket.
2. Create a bucket-scoped S3 API token with Object Read & Write.
3. Enable public read access only if the videos are intended for anyone with the gallery URL to watch.
4. Set bucket CORS to allow the exact Netlify site origin, methods `PUT`, `GET`, `HEAD`, and header `Content-Type`. Add the final custom domain origin too if one is configured.

A publicly readable bucket means its video files can be accessed by anyone who obtains their URLs. Do not store private or sensitive videos there.

## Current limits in the app

- Maximum file size: 5 GB per upload.
- Maximum video duration: 20 minutes (checked in the browser).
- Maximum gallery size: 50 videos.
- Supported formats: MP4, WebM, MOV.

These are application limits, not an estimate of the R2 account's storage quota or bandwidth allowance.
