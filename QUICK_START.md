# Quick Start Guide

## 🚀 Start Development

```bash
# Start all services
npm run docker:up
npm run dev
```

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Docs**: http://localhost:3001/api/docs
- **Database Admin**: http://localhost:8080

## 🛠️ Common Commands

```bash
# View backend logs
docker-compose logs -f backend

# Restart backend
docker-compose restart backend

# Database migrations
cd backend && npm run prisma:migrate

# Build contracts
cd contracts && npm run build

# Stop all services
docker-compose down
```

## ✅ Health Checks

```bash
# Backend health
curl http://localhost:3001/health

# Services status
docker ps
```

## 📝 Environment Setup

1. Update `backend/.env` with your Blockfrost API key
2. Restart backend: `docker-compose restart backend`

That's it! You're ready to develop. 🎉
