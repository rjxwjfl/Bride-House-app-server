# Step 1: Build stage
FROM node:20.5.0 AS builder

WORKDIR /app
# 종속성 파일을 먼저 복사하여 캐시 활용
COPY package*.json ./
RUN npm install

# 전체 소스 복사 및 빌드
COPY . .

# Step 2: Production stage
FROM node:20.5.0-alpine

WORKDIR /app

# pm2 및 cross-env 설치
RUN npm install -g pm2 cross-env

# Build Stage에서 node_modules 및 소스 파일 복사
COPY --from=builder /app /app

# 포트 노출
EXPOSE 3000

# 애플리케이션 실행 (pm2로 관리)
CMD ["npm", "run", "start:prod"]