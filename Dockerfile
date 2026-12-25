FROM node:20-alpine

ENV NODE_ENV=production
ENV PORT=3001

WORKDIR /app/backend

COPY backend/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY backend/ ./
COPY frontend/ /app/frontend/

USER node

EXPOSE 3001

CMD ["node", "server.js"]
