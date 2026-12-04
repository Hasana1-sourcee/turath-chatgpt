# Privacy notice

This notice describes the behaviour of the Turath MCP server as configured by this repository. The hosting provider's own privacy terms also apply.

## Information processed

When a client calls a tool, the server receives the tool arguments (for example, a search query, author ID, book ID, or page number) and forwards the relevant request to Turath through the upstream `turath-sdk` package.

The upstream HTTP server uses the connecting IP address for its in-memory per-IP rate limiter. It also keeps an in-memory cache of Turath responses and in-memory MCP session state. This wrapper does not add an application database, user accounts, analytics, or persistent storage of search histories.

The hosting provider may process connection and operational logs under its own policies.

## Third-party services

Tool requests are sent to Turath's API and, for full-book files, its file service. See [turath.io](https://turath.io) and [the upstream implementation](https://github.com/adelpro/turath-mcp).

The service is hosted by the provider selected by the operator. That provider's privacy and retention policies apply to infrastructure-level data.

## Public access

The endpoint is unauthenticated and read-only. Anyone with its URL may use the tools. Requests are subject to the server's per-IP rate limit. Do not submit passwords, private personal information, confidential documents, or other sensitive content as search queries.

## Contact

For questions about this deployment, open an issue in this repository. For the upstream MCP implementation, contact its maintainer through [adelpro/turath-mcp](https://github.com/adelpro/turath-mcp).
