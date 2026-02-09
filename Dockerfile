# Simplified single-stage build for CTI Assessment Application
# NOTE: Frontend is pre-built locally - run `npm run build` before building this image
FROM node:20-slim

# Install AWS Session Manager plugin (optional, for debugging only)
# Allows build to continue even if installation fails due to architecture mismatch
COPY session-manager-plugin.deb /tmp/session-manager-plugin.deb
RUN (dpkg -i /tmp/session-manager-plugin.deb && echo "✓ Session Manager plugin installed") || \
    (echo "⚠ Session Manager plugin not installed (architecture mismatch - this is OK for production)"); \
    rm -f /tmp/session-manager-plugin.deb

# Create app user for security
RUN groupadd -g 1001 nodejs && \
    useradd -r -u 1001 -g nodejs nodejs

WORKDIR /app

# Copy server code and package files
COPY --chown=nodejs:nodejs server/package*.json ./
COPY --chown=nodejs:nodejs server/*.js ./
COPY --chown=nodejs:nodejs server/routes ./routes
COPY --chown=nodejs:nodejs server/utils ./utils
COPY --chown=nodejs:nodejs server/middleware ./middleware

# Copy pre-built frontend
COPY --chown=nodejs:nodejs dist ./dist

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

# Expose port
EXPOSE 3000

# Install dependencies and start server
# Using sh -c to run npm install at container start
CMD ["sh", "-c", "npm install --production --no-audit --no-fund && node server.js"]
