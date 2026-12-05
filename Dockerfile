# Stage 1: build the Angular front end.
FROM node:24-slim AS frontend
WORKDIR /frontend
COPY FrontAngularFilm/package.json FrontAngularFilm/package-lock.json ./
RUN npm ci
COPY FrontAngularFilm/ ./
RUN npm run build

# Stage 2: the API, which also serves the front end.
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
ENV FRONTEND_DIR=/app/public

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY config.js db.js app.js server.js ./
COPY controller ./controller
COPY middleware ./middleware
COPY model ./model
COPY services ./services
COPY docs/openapi.yaml ./docs/openapi.yaml
COPY --from=frontend /frontend/dist/FrontAngularFilm/browser ./public

EXPOSE 8000
USER node
CMD ["node", "server.js"]
