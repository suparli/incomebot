# Stage 1: Build Stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install ALL dependencies (including devDependencies like typescript)
RUN npm install --no-audit --no-fund

# Copy the rest of the source code
COPY . .

# Compile TypeScript to JavaScript (creates dist/ folder)
RUN npm run build

# ==========================================
# Stage 2: Production Stage (Runner)
FROM node:20-alpine AS runner

# Set timezone
ENV TZ=Asia/Jakarta
RUN apk add --no-cache tzdata

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install ONLY production dependencies to save space and clean npm cache
RUN npm install --omit=dev --no-audit --no-fund && npm cache clean --force

# Copy compiled JavaScript code from builder stage
COPY --from=builder /app/dist ./dist

# Start application using compiled JS
CMD ["npm", "start"]
