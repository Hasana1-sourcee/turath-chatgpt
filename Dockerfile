# Lightweight deployment wrapper around the upstream turath-mcp package.
# The MCP implementation and tools remain maintained upstream by adelpro.
FROM node:22-alpine

ENV NODE_ENV=production \
    TRANSPORT=http \
    HOST=0.0.0.0

RUN npm install --global --omit=dev turath-mcp@1.0.0 \
    && npm cache clean --force

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

USER node

CMD ["turath-mcp", "--http"]
