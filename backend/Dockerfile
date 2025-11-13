# Backend Dockerfile for CardanoPay
FROM node:18-slim

# Install OpenSSL for Prisma
RUN apt-get update -y && apt-get install -y openssl

WORKDIR /app

# Install dependencies first (better caching)
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY shared/package*.json ./shared/

RUN npm install

# Copy source code
COPY backend ./backend
COPY shared ./shared
COPY tsconfig.json ./

# Generate Prisma Client
WORKDIR /app/backend
RUN npx prisma generate

EXPOSE 3001

# Run migrations and start server
CMD npx prisma migrate deploy && npm run dev
