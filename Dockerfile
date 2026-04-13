FROM oven/bun:latest

WORKDIR /app

# Install dependencies for both directories
COPY package.json bun.lock ./
RUN bun install

COPY ui/package.json ui/bun.lock ./ui/
RUN cd ui && bun install

COPY . .

# Build the UI
RUN cd ui && bun run build

# Install concurrently to run both processes
RUN bun add -g concurrently

# Expose ports (3000 for UI, 4111 for Mastra)
EXPOSE 3000
EXPOSE 4111

# Start script
CMD ["concurrently", "\"mastra dev\"", "\"cd ui && bun start\""]
