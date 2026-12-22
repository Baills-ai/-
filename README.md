# ひなの♡ — Video Gallery

A small private video gallery with an admin-only upload and delete interface.

## Required Vercel environment variables

- `ADMIN_PASSWORD`: long, unique admin password.
- `SESSION_SECRET`: random secret, at least 32 bytes.
- `BLOB_READ_WRITE_TOKEN`: token for a **private** Vercel Blob store.

Never commit secrets or tokens to this repository.

## Deploy

Import this repository into Vercel, connect a private Blob store to the project, set the environment variables, then deploy.

## Current upload limit

Uploads are limited to 4 MB because this implementation receives files through a Vercel Function request. Larger video uploads need a direct-upload flow and should be added before using this for large videos.

## Access model

Visitors can view the gallery. Upload and delete endpoints require a signed, HTTP-only admin session cookie. The Blob store must be private.
