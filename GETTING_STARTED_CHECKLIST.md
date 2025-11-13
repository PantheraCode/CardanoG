# Getting Started Checklist ✅

Follow these steps to get CardanoPay fully operational:

## 1. ✅ Infrastructure Setup (COMPLETED)

- [x] Node.js installed (v24.11.0)
- [x] Docker installed and running
- [x] Aiken installed (v1.1.19)
- [x] PostgreSQL running in Docker
- [x] Redis running in Docker
- [x] Backend API running (http://localhost:3001)
- [x] Frontend running (http://localhost:3000)
- [x] Database migrations completed

## 2. 🔑 Blockfrost Setup (TODO)

Follow these steps to enable Cardano blockchain features:

### Step 2.1: Create Blockfrost Account
- [ ] Go to https://blockfrost.io
- [ ] Click "Sign Up" or "Get Started"
- [ ] Verify your email
- [ ] Log in to dashboard

### Step 2.2: Create a Project
- [ ] Click "Add Project" or "Create New Project"
- [ ] Select **"Cardano Preview"** network (for testing)
- [ ] Name it "CardanoPay Development"
- [ ] Copy your `project_id` (starts with `preview`)

### Step 2.3: Configure Backend
- [ ] Open `backend/.env` file
- [ ] Find the line: `BLOCKFROST_API_KEY="preview-api-key-placeholder"`
- [ ] Replace with: `BLOCKFROST_API_KEY="previewYourActualKey"`
- [ ] Save the file

### Step 2.4: Restart Backend
```bash
docker-compose restart backend
```

### Step 2.5: Verify Connection
```bash
curl http://localhost:3001/health/ready
```

Expected output:
```json
{
  "status": "ready",
  "services": {
    "database": "connected",
    "redis": "connected",
    "cardano": "connected"  // ✅ Should be "connected"
  }
}
```

## 3. 🎨 Frontend Development (READY)

Your frontend is ready for development:

- [ ] Open http://localhost:3000 in browser
- [ ] Explore the landing page
- [ ] Check browser console for any errors
- [ ] Start building UI components

## 4. 🔧 Backend Development (READY)

Your backend API is ready:

- [ ] View API docs: http://localhost:3001/api/docs
- [ ] Test health endpoint: http://localhost:3001/health
- [ ] Explore available endpoints in Swagger UI
- [ ] Start implementing business logic

## 5. 💾 Database Management (READY)

Access your database:

- [ ] Open Adminer: http://localhost:8080
- [ ] Login with:
  - System: PostgreSQL
  - Server: postgres
  - Username: cardanopay
  - Password: cardanopay_dev_password
  - Database: cardanopay
- [ ] Explore database tables
- [ ] Run Prisma Studio: `cd backend && npm run prisma:studio`

## 6. 🔐 Smart Contracts (OPTIONAL)

If you want to work with smart contracts:

- [ ] Navigate to contracts folder: `cd contracts`
- [ ] Build contracts: `npm run build`
- [ ] Review compiled output in `plutus.json`
- [ ] Deploy to testnet (requires Blockfrost setup)

## 7. 🧪 Testing Setup (OPTIONAL)

Set up testing environment:

- [ ] Run backend tests: `cd backend && npm run test`
- [ ] Run frontend tests: `cd frontend && npm run test`
- [ ] Set up E2E tests: `npm run test:e2e`

## 8. 🚀 Next Development Steps

Once Blockfrost is configured:

- [ ] Get a Cardano testnet wallet (Nami, Eternl, or Flint)
- [ ] Get test ADA from Preview faucet: https://docs.cardano.org/cardano-testnet/tools/faucet
- [ ] Test wallet connection in frontend
- [ ] Create your first payment transaction
- [ ] Test escrow functionality
- [ ] Implement payroll features

## Quick Reference

### Start Development
```bash
npm run docker:up    # Start Docker services
npm run dev          # Start frontend + backend
```

### View Logs
```bash
docker-compose logs -f backend
```

### Restart Services
```bash
docker-compose restart backend
```

### Stop Everything
```bash
docker-compose down
```

## 📚 Documentation

- [Setup Complete](./SETUP_COMPLETE.md) - Full setup details
- [Blockfrost Setup](./BLOCKFROST_SETUP.md) - Detailed Blockfrost guide
- [Quick Start](./QUICK_START.md) - Quick reference commands
- [Tech Stack](./.kiro/steering/tech.md) - Technology details
- [Project Structure](./.kiro/steering/structure.md) - Code organization

## 🆘 Need Help?

### Common Issues

**Backend won't start?**
```bash
docker-compose logs backend
docker-compose restart backend
```

**Frontend errors?**
```bash
cd frontend
npm install
npm run dev
```

**Database issues?**
```bash
docker ps  # Check if postgres is healthy
cd backend && npm run prisma:migrate
```

**Cardano service disconnected?**
- Check your Blockfrost API key in `backend/.env`
- Ensure it starts with `preview` for Preview network
- Restart backend: `docker-compose restart backend`

## ✨ You're Ready!

Once you complete the Blockfrost setup (Step 2), you'll have a fully functional CardanoPay development environment. Happy coding! 🚀

---

**Current Status**: Infrastructure ✅ | Blockfrost ⏳ | Ready to Code 🎯
