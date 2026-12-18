# The same lockfile drives CI and the deploy image; only runtime dependencies ship.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/image-editor/package.json ./packages/image-editor/
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ARG GIT_SHA
ARG SOURCE_COMMIT=unknown
# A font upload is at most 2 MB (src/lib/brand/fonts.ts); the form around it fits in 3.
ENV APP_GIT_SHA=${GIT_SHA:-$SOURCE_COMMIT} NODE_ENV=production HOST=0.0.0.0 PORT=3000 BODY_SIZE_LIMIT=3M
COPY --from=build --chown=node:node /app/package.json /app/package-lock.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/packages/image-editor ./packages/image-editor
COPY --from=build --chown=node:node /app/build ./build
# The first fill of the brand catalogue runs in the container (staging-app.md § 7):
# the seed script, the modules it imports and the fixtures. Node strips the types.
COPY --from=build --chown=node:node /app/scripts/seed.ts ./scripts/
COPY --from=build --chown=node:node /app/src/lib ./src/lib
COPY --from=build --chown=node:node /app/fixtures/brands ./fixtures/brands
USER node
EXPOSE 3000
HEALTHCHECK CMD wget -q -O /dev/null http://127.0.0.1:3000/health || exit 1
CMD ["node", "build"]
