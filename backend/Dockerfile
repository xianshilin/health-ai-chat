FROM node:18-slim

WORKDIR /app

COPY package*.json ./
RUN rm -f package-lock.json && npm install --production --include=optional

COPY . .

RUN mkdir -p /app/uploads && chmod -R 755 /app/uploads

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["node", "server.js"]
