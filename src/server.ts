import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const API_BASE = "https://api.turath.io/";
const FILES_BASE = "https://files.turath.io/books/";
const API_VERSION = 3;

function apiUrl(path: string, params: Record<string, string | number>): string {
  const url = new URL(path, API_BASE);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function turathText(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "turath-chatgpt-cloudflare/1.0" },
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`Turath returned HTTP ${response.status}: ${body.slice(0, 500)}`);
  }
  return `Source: ${url}\n\n${body}`;
}

function createServer() {
  const server = new McpServer({
    name: "Turath Library",
    version: "1.0.0",
  });

  server.registerTool(
    "search",
    {
      description: "Search the Turath Islamic book corpus. Returns matching passages with book, author, volume/page metadata and source attribution. Use Arabic or English search terms as appropriate. Optional filters can narrow results.",
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
      inputSchema: {
        query: z.string().min(1).describe("Search phrase or words"),
        author: z.number().int().positive().optional().describe("Author ID filter"),
        book: z.number().int().positive().optional().describe("Book ID filter"),
        category: z.number().int().positive().optional().describe("Turath category ID filter"),
        page: z.number().int().positive().optional().describe("Results page"),
        precision: z.number().int().optional().describe("Turath search precision parameter"),
        sortField: z.enum(["page_id"]).optional().describe("Sort field"),
      },
    },
    async ({ query, author, book, category, page, precision, sortField }) => {
      const params: Record<string, string | number> = { q: query, ver: API_VERSION };
      if (author !== undefined) params.author = author;
      if (book !== undefined) params.book = book;
      if (category !== undefined) params.cat_id = category;
      if (page !== undefined) params.page = page;
      if (precision !== undefined) params.precision = precision;
      if (sortField !== undefined) params.sort = sortField;
      const url = apiUrl("search", params);
      return { content: [{ type: "text", text: await turathText(url) }] };
    },
  );

  server.registerTool(
    "get_author",
    {
      description: "Retrieve an author's biography from Turath by numeric author ID.",
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
      inputSchema: { id: z.number().int().positive().describe("Turath author ID") },
    },
    async ({ id }) => {
      const url = apiUrl("author", { id, ver: API_VERSION });
      return { content: [{ type: "text", text: await turathText(url) }] };
    },
  );

  server.registerTool(
    "get_book_info",
    {
      description: "Retrieve Turath book metadata and structural indexes, including headings, page maps and volume bounds.",
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
      inputSchema: { id: z.number().int().positive().describe("Turath book ID") },
    },
    async ({ id }) => {
      const url = apiUrl("book", { id, include: "indexes", ver: API_VERSION });
      return { content: [{ type: "text", text: await turathText(url) }] };
    },
  );

  server.registerTool(
    "get_page",
    {
      description: "Retrieve one parsed page from a Turath book using its book ID and page number.",
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
      inputSchema: {
        book_id: z.number().int().positive().describe("Turath book ID"),
        page_number: z.number().int().positive().describe("Page number / page ID accepted by Turath"),
      },
    },
    async ({ book_id, page_number }) => {
      const url = apiUrl("page", { book_id, pg: page_number, ver: API_VERSION });
      return { content: [{ type: "text", text: await turathText(url) }] };
    },
  );

  server.registerTool(
    "get_book_file",
    {
      description: "Retrieve the complete Turath JSON data file for a book, including metadata, indexes and all rendered pages. This can be a very large response; use get_page when only one page is needed.",
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
      inputSchema: { id: z.number().int().positive().describe("Turath book ID") },
    },
    async ({ id }) => {
      const url = new URL(`${id}.json`, FILES_BASE).toString();
      return { content: [{ type: "text", text: await turathText(url) }] };
    },
  );

  return server;
}

const mcpHandler = createMcpHandler(createServer);

export default {
  fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> | Response {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "turath-chatgpt", transport: "streamable-http" });
    }
    if (url.pathname !== "/mcp") {
      return new Response("Turath MCP is available at /mcp. Health: /health", { status: 404 });
    }
    return mcpHandler(request, env, ctx);
  },
} satisfies ExportedHandler;
