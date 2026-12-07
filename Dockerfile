# Production image for the ScopeSky UI docs site (Next.js, standalone output).
#
#   docker build -t scopesky-ui .
#   docker run -p 3000:3000 scopesky-ui

# ---- Build: install, build @scopesky/ui, generate props docs, build the site ----
FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Manifests first so `npm ci` is cached until dependencies change.
COPY package.json package-lock.json ./
COPY packages/ui/package.json packages/ui/
RUN npm ci

COPY . .
RUN npm run build

# ---- Run: only the standalone server, static assets and public files ----
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

# Run as the image's unprivileged "node" user, not root.
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/" || exit 1
CMD ["node", "server.js"]
