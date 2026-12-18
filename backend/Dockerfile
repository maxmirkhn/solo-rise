# Docker build for Render (used when the Render service's Language is "Docker").
# Render → Settings: Root Directory = backend, Dockerfile Path = ./Dockerfile
FROM node:22-slim

# Prisma needs OpenSSL to talk to the database
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install packages first (cached while package files don't change)
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci --include=dev

# Copy the code and build it (prisma generate + TypeScript → dist/)
COPY . .
RUN npm run build

ENV NODE_ENV=production
# Render gives the port in $PORT; the server reads it (falls back to 4000)
EXPOSE 4000
CMD ["npm", "start"]
