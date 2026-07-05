# Frontend build stage
FROM node:22-alpine AS frontend-builder

WORKDIR /web
COPY web/package*.json ./
RUN npm install
COPY web/ ./
RUN npm run build

# Backend build stage
FROM golang:1.24-alpine AS builder

WORKDIR /app
RUN apk add --no-cache gcc musl-dev sqlite-dev
COPY go.mod go.sum ./
RUN go mod download
COPY . .
# Copy built frontend assets
COPY --from=frontend-builder /web/dist ./web/dist
RUN CGO_ENABLED=1 GOOS=linux go build -o main ./cmd/api/main.go

# Final stage
FROM alpine:latest

WORKDIR /app
RUN apk add --no-cache ca-certificates sqlite-libs
COPY --from=builder /app/main .
COPY --from=builder /app/.env.example .env
COPY --from=builder /app/db/migrations ./db/migrations
COPY --from=builder /app/web/dist ./web/dist

EXPOSE 8080
CMD ["./main"]
