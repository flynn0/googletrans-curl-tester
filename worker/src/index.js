/**
 * Cloudflare Worker that dispatches GitHub Actions `test.yml` on a daily cron
 * (`14 3 * * *` = 03:14 UTC / 10:14 ICT) to avoid GitHub's ~6-24h schedule delay.
 */

async function triggerWorkflow(env) {
  if (!env.GITHUB_TOKEN) {
    throw new Error("Missing GITHUB_TOKEN secret (set via `wrangler secret put GITHUB_TOKEN`).");
  }

  const owner = env.GITHUB_OWNER || "flynn0";
  const repo = env.GITHUB_REPO || "googletrans-curl-tester";
  const workflow = env.GITHUB_WORKFLOW || "test.yml";
  const ref = env.GITHUB_REF || "main";

  const url = `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflow}/dispatches`;
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "googletrans-curl-tester-trigger",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ref }),
  });

  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`GitHub dispatch failed (${resp.status} ${resp.statusText}): ${body}`);
  }

  console.log(`Dispatched ${owner}/${repo}@${ref} workflow ${workflow} (HTTP ${resp.status})`);
}

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(triggerWorkflow(env));
  },

  async fetch(request, env) {
    const owner = env.GITHUB_OWNER || "flynn0";
    const repo = env.GITHUB_REPO || "googletrans-curl-tester";
    const workflow = env.GITHUB_WORKFLOW || "test.yml";
    return Response.json({
      ok: true,
      worker: "googletrans-curl-tester-trigger",
      cron: "14 3 * * *",
      target: `${owner}/${repo}/${workflow}`,
    });
  },
};
