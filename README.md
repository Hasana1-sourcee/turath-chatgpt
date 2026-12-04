# Turath for ChatGPT

A small hosting wrapper that makes the existing **Turath MCP server** available at a public HTTPS endpoint for ChatGPT and other MCP clients.

**This repository does not reimplement Turath search or copy the upstream server.** Its Docker image installs the published `turath-mcp` package (currently pinned to `1.0.0`) and starts its existing Streamable HTTP transport. The five original tools and their schemas remain those of the upstream project.

- Upstream implementation: [adelpro/turath-mcp](https://github.com/adelpro/turath-mcp)
- Upstream npm package: [turath-mcp](https://www.npmjs.com/package/turath-mcp)
- Turath: [turath.io](https://turath.io)

## Tools exposed

The server exposes the five read-only tools supplied by the upstream project:

| Tool | Purpose |
| --- | --- |
| `search` | Search Turath's book corpus, with optional author, book, category, page, precision, and sort filters |
| `get_book_info` | Retrieve book metadata and structural indexes |
| `get_page` | Retrieve an individual parsed page |
| `get_book_file` | Retrieve the full book data file; responses can be large |
| `get_author` | Retrieve an author's biography |

Successful results include a Turath source URL. The tools query Turath through the upstream `turath-sdk`; this project does not create its own search index or generate substitute search results.

For full argument schemas and response examples, see the upstream [tools reference](https://github.com/adelpro/turath-mcp/blob/main/docs/tools.md).

## Recommended: deploy free on Cloudflare Workers

The repository now includes a Cloudflare Workers implementation using Streamable HTTP. This is the recommended route if Render asks for a payment card.

1. Create a free account at https://dash.cloudflare.com/sign-up.
2. Open **Workers & Pages** → **Create application** → **Import a repository**.
3. Connect GitHub and select `Hasana1-sourcee/turath-chatgpt`.
4. Set the root directory to `/`, build command to `npm install`, and deploy command to `npx wrangler deploy`. Leave the build output directory empty.
5. Keep the account on **Workers Free**; do not upgrade to Workers Paid.
6. After deployment, copy the assigned `workers.dev` hostname. The MCP endpoint is `https://YOUR-WORKER.workers.dev/mcp`; the health check is `https://YOUR-WORKER.workers.dev/health`.

Full step-by-step instructions are in [CLOUDFLARE.md](CLOUDFLARE.md).

Cloudflare advertises a free Workers tier with no credit card required to start. Its published limits include 100,000 requests per day and 10 ms CPU time per invocation. The Worker passes Turath JSON through as text to avoid expensive parsing of full-book files. Large responses may still encounter ChatGPT's own tool-output limits.

## Deploy to Render

The repository includes a Render Blueprint and Dockerfile.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Hasana1-sourcee/turath-chatgpt)

1. Open the Deploy to Render link and connect your GitHub account if prompted.
2. Review the service configuration. The Blueprint initially selects Render's **Free** plan so you can test without committing to a paid instance.
3. Deploy the service and wait for the health check to pass.
4. Open the service's **Settings** or **Environment** page and note its assigned hostname, such as `your-service.onrender.com`.
5. Recommended: add an environment variable named `MCP_ALLOWED_HOSTS` with that exact hostname (hostname only: no scheme or path), then redeploy. This enables the upstream server's host allow-list.
6. Check `https://YOUR-HOSTNAME/health`. A healthy service returns JSON with `"status":"ok"`.

### MCP connection URL

Use the service's HTTPS root URL as the MCP endpoint:

```text
https://YOUR-HOSTNAME/
```

The upstream server currently handles MCP requests at `/` and health checks at `/health`. Do not append `/mcp` unless the upstream implementation is changed to support that route.

### Free plan warning

Render Free web services spin down after 15 minutes without inbound traffic and can take about a minute to wake up. Render says Free instances are intended for testing and hobby projects, not production. That can cause slow or failed first connections in ChatGPT. **Before submitting this server for public directory review, upgrade it to an always-on paid web-service plan** and verify the endpoint remains available.

See [Render's Free instance limitations](https://render.com/docs/free) and [web-service documentation](https://render.com/docs/web-services).

## Connect it to ChatGPT

Once the HTTPS endpoint is deployed:

1. In ChatGPT, open the Apps or Plugins area available to your account/workspace.
2. Choose the option to add a custom MCP server or custom app.
3. Enter a name such as **Turath Library** and the HTTPS MCP endpoint shown above.
4. The server is read-only and does not require OAuth credentials.
5. Scan/discover the tools, review the five tools, and test search plus page retrieval.

**Account availability:** OpenAI's published eligibility documentation can differ from staged interface rollouts. The owner of this repository has personally confirmed that the **Add custom MCP server** form is visible in their ChatGPT account. If that form is available to you, use it to connect the deployed HTTPS endpoint. The server URL must be publicly reachable and use Streamable HTTP. Check OpenAI's current [connection guide](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) if the interface or eligibility changes.

## Public ChatGPT app-directory submission

Connecting a private/custom MCP server and publishing an app in the public ChatGPT directory are separate steps. A public listing requires a stable, publicly reachable HTTPS server and the separate OpenAI app-submission process. OpenAI's current review requirements call for identity verification for the individual or business publisher and the `api.apps.write` permission in the OpenAI Platform organization. The current MCP review package also requires a successful production-server tool scan, domain verification, accurate tool annotations with justifications, and exactly five positive plus three negative test cases.

The repository and deployment do not submit or publish an app on your behalf. After deployment and testing, follow the current [OpenAI remote MCP review requirements](https://developers.openai.com/plugins/deploy/app-review) and [app submission guidance](https://developers.openai.com/plugins/deploy/submission).

## Configuration

The upstream server reads these environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `TRANSPORT` | `stdio` | Set to `http` for the hosted MCP transport |
| `HOST` | `0.0.0.0` in this container | Network interface to bind |
| `PORT` | `4000` | HTTP port; the hosting platform supplies this |
| `MCP_ALLOWED_HOSTS` | unset | Optional comma-separated host allow-list |
| `MCP_RATE_LIMIT_PER_MINUTE` | `60` | Per-IP request limit |
| `MCP_SESSION_TTL_MS` | `300000` | MCP session idle timeout |
| `MCP_MAX_SESSIONS` | `500` | Maximum concurrent sessions |
| `TURATH_CACHE_TTL_MS` | `2592000000` | In-memory cache lifetime (30 days) |

No Turath API key is configured in this wrapper. The upstream package makes requests to Turath's public API and file service. Do not add personal secrets to this repository.

## Updating the upstream server

The Dockerfile deliberately pins `turath-mcp@1.0.0` so a new upstream release cannot silently change the deployed tools. To upgrade, review the upstream changelog and release, change the pinned version in the Dockerfile, then commit and redeploy.

## Attribution and licence

The MCP server, tool implementations, and Turath API integration are the work of [adelpro](https://github.com/adelpro) in [adelpro/turath-mcp](https://github.com/adelpro/turath-mcp), distributed under the MIT License. This repository contains deployment configuration and documentation around that package; it is not the upstream project and is not presented as its author.

See [UPSTREAM.md](UPSTREAM.md) for attribution and licence details.

## Privacy

See [PRIVACY.md](PRIVACY.md). The service is a public, unauthenticated, read-only endpoint. Anyone who discovers its URL may call its tools, subject to the upstream per-IP rate limit.
