# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app

ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_APP_NAME="Zen Family Spa — Members"
ARG VITE_APP_MODE="STAG"
ARG VITE_SITE_URL="https://home.zenfamilyspa.id"
ARG VITE_WHATSAPP_CENTRAL="628122000168"

ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
ENV VITE_APP_NAME=$VITE_APP_NAME
ENV VITE_APP_MODE=$VITE_APP_MODE
ENV VITE_SITE_URL=$VITE_SITE_URL
ENV VITE_WHATSAPP_CENTRAL=$VITE_WHATSAPP_CENTRAL

COPY package.json package-lock.json* ./
RUN NODE_ENV=development npm install --include=dev && \
    NODE_ENV=development npm install --no-save @rollup/rollup-linux-x64-musl

COPY . .
RUN node -e "if (!process.env.VITE_SUPABASE_URL || !process.env.VITE_SUPABASE_ANON_KEY) { console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY'); process.exit(1); }"
RUN npm run build

# Stage 2: Nginx Runner
FROM nginx:alpine
RUN apk add --no-cache curl wget
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -fs http://127.0.0.1:80/healthz || wget -q -O - http://127.0.0.1:80/healthz || exit 1
CMD ["nginx", "-g", "daemon off;"]
