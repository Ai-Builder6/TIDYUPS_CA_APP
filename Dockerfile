FROM node:22-slim

WORKDIR /app

ARG VITE_BRAND_EDITION=tidyups.ca
ENV VITE_BRAND_EDITION=$VITE_BRAND_EDITION
ENV BRAND_EDITION=$VITE_BRAND_EDITION
ENV NODE_ENV=production
ENV PORT=3000

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npx", "tsx", "server.ts"]
