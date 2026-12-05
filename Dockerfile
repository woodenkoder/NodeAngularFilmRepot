FROM node:22-slim

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY config.js db.js app.js server.js ./
COPY controller ./controller
COPY model ./model

EXPOSE 8000
USER node
CMD ["node", "server.js"]
