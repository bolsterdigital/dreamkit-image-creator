# The same lockfile drives CI and the deploy image; only runtime dependencies ship.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ARG GIT_SHA
ARG SOURCE_COMMIT=unknown
ENV APP_GIT_SHA=${GIT_SHA:-$SOURCE_COMMIT} NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/package.json /app/package-lock.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/build ./build
USER node
EXPOSE 3000
HEALTHCHECK CMD wget -q -O /dev/null http://127.0.0.1:3000/health || exit 1
CMD ["node", "build"]
