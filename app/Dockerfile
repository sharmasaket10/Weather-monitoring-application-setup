# Step 3: Docker image for the weather app
# ----------------------------------------
# We use a small Node image and copy only what we need.
# Multi-stage is optional here; single stage is easier to follow.

FROM node:20-alpine

WORKDIR /app

# Copy package files first (better layer caching)
COPY package.json package-lock.json* ./

# Install production dependencies (use npm ci if you have a lock file)
RUN npm install --omit=dev

# Copy application code
COPY . .

# Default port
ENV PORT=3000
EXPOSE 3000

# Run the app (telemetry.js is required first in server.js)
CMD ["node", "server.js"]
