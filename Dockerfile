FROM node:22-alpine

WORKDIR /app

# Install dependencies first for layer caching
COPY package.json ./
RUN npm install

# Copy application source and build the production Vite bundle
COPY . .
RUN npm run build

# Production runtime defaults (zero secret keys required)
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000

# Serves the built production SPA from dist/ plus /api/* routes on 0.0.0.0:3000
# Works completely offline with zero .env file or API keys
CMD ["npx", "tsx", "server.ts"]
