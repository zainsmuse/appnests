# AppNests
Cloudflare Pages + Functions. Env: ADMIN_EMAIL, ADMIN_PASSWORD_HASH (sha256 hex), SESSION_SECRET, ATLAS_DATA_API_URL, ATLAS_DATA_API_KEY, ATLAS_DATA_SOURCE, ATLAS_DB.
APK files: GitHub Releases in zainsmuse/appnests, downloadUrl points there; /api/download/:id counts in Atlas then redirects (download starts, user stays).
Deploy: connect repo to Pages project appnests, build output public.


## Admin login setup
Cloudflare Pages > appnests > Settings > Environment variables (Production): set ADMIN_EMAIL, ADMIN_PASSWORD_HASH = SHA-256 hex of admin password, SESSION_SECRET = long random string. Redeploy. Email is not prefilled; enter manually.
