# Cloudflare Worker: `test.yml` Cron Trigger

Triggers `.github/workflows/test.yml` via GitHub's `workflow_dispatch` API every day at **03:14 UTC** (**10:14 ICT / Vietnam time**), bypassing GitHub Actions' `schedule` queue delays.

## Setup & Deploy

1. Create a fine-grained GitHub Personal Access Token scoped to `flynn0/googletrans-curl-tester` with **Actions: Read and write** permission.
2. Store the token as a Wrangler secret and deploy from `worker/`:

```bash
cd worker
wrangler secret put GITHUB_TOKEN
wrangler deploy
```

## Local Testing

```bash
cd worker
wrangler dev --test-scheduled
# In another terminal:
curl "http://localhost:8787/__scheduled?cron=14+3+*+*+*"
```
