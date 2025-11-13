# Backend Quick Start

## 🚀 Get Started in 3 Steps

### 1. Start Services
```bash
# From project root
docker compose up -d postgres redis
```

### 2. Setup Database
```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

### 3. Start Server
```bash
npm run dev
```

Server runs at: **http://localhost:3001**

## ✅ Verify Installation

Check health endpoints:
- http://localhost:3001/health
- http://localhost:3001/health/ready

## 📝 What's Included

### Infrastructure
- ✅ Express server with TypeScript
- ✅ PostgreSQL database with Prisma ORM
- ✅ Redis for caching and sessions
- ✅ Environment configuration with validation

### Middleware
- ✅ CORS with origin whitelist
- ✅ Helmet security headers
- ✅ Request logging
- ✅ Error handling

### Services
- ✅ Cache service (get, set, delete, TTL)
- ✅ Session service (create, get, refresh, delete)
- ✅ Database client (Prisma)

### Database Models
- User, Company, Employee
- Transaction, PayrollBatch
- Treasury, Proposal, Approval
- Webhook, WebhookDelivery
- AuditLog, RecurringSchedule

## 🔧 Common Commands

```bash
# Development
npm run dev              # Start with hot reload
npm run build            # Build for production
npm start                # Start production server

# Database
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations
npm run prisma:studio    # Open database GUI

# Testing
npm test                 # Run tests
npm run test:watch       # Watch mode
npm run lint             # Lint code
```

## 📚 Documentation

- `SETUP.md` - Detailed setup guide
- `IMPLEMENTATION_SUMMARY.md` - What was built
- `src/config/README.md` - Configuration guide
- `prisma/README.md` - Database guide

## 🐛 Troubleshooting

**Port in use?** Change in `.env`:
```env
PORT=3002
```

**Database error?** Check Docker:
```bash
docker compose ps
docker compose logs postgres
```

**Redis error?** Check Docker:
```bash
docker compose ps
docker compose logs redis
```

**Missing .env?** Copy template:
```bash
cp .env.example .env
```

## 🎯 Next Steps

1. Implement authentication service (Task 5)
2. Add Cardano integration (Task 6)
3. Build API endpoints (Tasks 8-13)
4. Create frontend (Tasks 15-23)

## 💡 Tips

- Use `npm run prisma:studio` to view/edit data
- Check logs for detailed error messages
- Health checks show service status
- All config validated on startup

---

**Need help?** See `SETUP.md` for detailed instructions.
