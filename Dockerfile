FROM node:24-slim

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY config.js db.js app.js server.js ./
COPY controller ./controller
COPY middleware ./middleware
COPY model ./model
COPY services ./services
COPY docs/openapi.yaml ./docs/openapi.yaml

EXPOSE 8000
USER node
CMD ["node", "server.js"]
