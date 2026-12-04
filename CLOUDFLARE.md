# Deploy Turath MCP on Cloudflare Workers Free

This deployment runs the five read-only Turath MCP tools on Cloudflare Workers using Streamable HTTP at `/mcp`. It does not require Render, a virtual card, a paid server, a database, or a Turath API key.

## Deploy from the Cloudflare dashboard

1. Create a free Cloudflare account at https://dash.cloudflare.com/sign-up.
2. Open **Workers & Pages** and choose **Create** / **Create application**.
3. Choose **Import a repository** and connect GitHub if prompted.
4. Select `Hasana1-sourcee/turath-chatgpt`.
5. Configure the Worker build:
   - Build command: `npm install`
   - Deploy command: `npx wrangler deploy`
   - Root directory: `/`
   - Build output directory: leave empty
6. Deploy. Keep the account on the **Workers Free** plan; do not enable Workers Paid.
7. Cloudflare assigns a URL similar to `https://turath-chatgpt.YOUR-SUBDOMAIN.workers.dev`.

## Verify before connecting ChatGPT

Open these URLs in a browser, replacing the hostname with the one Cloudflare assigned:

- Health check: `https://YOUR-WORKER.workers.dev/health`
- MCP endpoint: `https://YOUR-WORKER.workers.dev/mcp`

The health check should return JSON containing `"status":"ok"`. The MCP endpoint is intended for MCP clients; opening it directly in a browser may not show a normal web page.

## Add it to ChatGPT

In ChatGPT's **Add custom MCP server** form:

- Name: `Turath Library`
- Description: `Search and retrieve books, pages, indexes and author biographies from Turath.`
- Connection: **Server URL**
- Server URL: `https://YOUR-WORKER.workers.dev/mcp`
- Authentication: select **No authentication** (ChatGPT's custom MCP form supports this option; do not leave OAuth selected).

Create the plugin/app, then inspect the discovered tools. Test `search` with a small query and `get_book_info` with a known book ID before using the full-book tool.

## Tools

- `search`
- `get_author`
- `get_book_info`
- `get_page`
- `get_book_file`

All five tools are read-only and call the public Turath API directly. The Worker passes Turath's response through as text and includes the exact source URL.

## Free-tier notes and privacy

Cloudflare Workers Free currently includes 100,000 requests per day and a 10 ms CPU-time limit per invocation. Network waiting time is not counted as CPU time, but parsing/processing is. This implementation deliberately passes Turath's JSON through as text, including full-book files, to avoid parsing large book dumps inside the Worker. Large tool responses may still be subject to ChatGPT's own tool-response limits.

The endpoint is unauthenticated. Anyone who obtains its URL can call the read-only tools. Do not publish the URL if you want to keep access private. Turath receives the search terms and identifiers sent to its API. Cloudflare processes connection and operational data under its own policies.

Cloudflare advertises a Free Workers plan with no credit card required to start. Do not add a payment method or upgrade to Workers Paid for this setup. If Cloudflare presents an unexpected billing or payment screen, stop and check the account plan before continuing.

## Local CLI deployment (optional)

With Node.js 22+ installed:

```bash
npm install
npx wrangler login
npm run deploy
```

Wrangler prints the deployed Worker URL. Add `/mcp` to that hostname in ChatGPT.
