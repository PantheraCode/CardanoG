# 🎉 Welcome to CardanoPay!

Your development environment is **95% ready**! Just one more step to enable full Cardano blockchain features.

## ⚡ Quick Status

| Component | Status | URL |
|-----------|--------|-----|
| Frontend | ✅ Running | http://localhost:3000 |
| Backend API | ✅ Running | http://localhost:3001 |
| API Docs | ✅ Available | http://localhost:3001/api/docs |
| PostgreSQL | ✅ Healthy | localhost:5432 |
| Redis | ✅ Healthy | localhost:6379 |
| Database Admin | ✅ Running | http://localhost:8080 |
| **Cardano Service** | ⚠️ **Needs API Key** | See below ⬇️ |

## 🔑 Final Step: Enable Cardano Features (5 minutes)

### Why do I need this?
Blockfrost is the API provider that connects your app to the Cardano blockchain. Without it, you can't:
- Check wallet balances
- Send transactions
- Query blockchain data
- Interact with smart contracts

### How to get your FREE API key:

#### 1️⃣ Sign Up (2 minutes)
- Go to: **https://blockfrost.io**
- Click "Sign Up" or "Get Started"
- Create account (email + password)
- Verify your email

#### 2️⃣ Create Project (1 minute)
- Log in to Blockfrost dashboard
- Click **"Add Project"** or **"Create New Project"**
- Choose **"Cardano Preview"** network
- Name it: "CardanoPay Development"
- Click "Create"

#### 3️⃣ Copy Your API Key (30 seconds)
- You'll see your `project_id` on the project page
- It looks like: `previewAbCdEf123456789...`
- Click the copy icon 📋

#### 4️⃣ Update Configuration (1 minute)
Open the file: `backend/.env`

Find this line (line 13):
```env
BLOCKFROST_API_KEY="preview-api-key-placeholder"
```

Replace it with your actual key:
```env
BLOCKFROST_API_KEY="previewYourActualKeyHere"
```

**Important**: Keep the quotes, just replace the text inside!

#### 5️⃣ Restart Backend (30 seconds)
```bash
docker-compose restart backend
```

#### 6️⃣ Verify It Works (30 seconds)
```bash
curl http://localhost:3001/health/ready
```

You should see `"cardano": "connected"` ✅

## 🎯 What You Can Do Now

### Without Blockfrost (Limited)
- ✅ Develop frontend UI
- ✅ Test API endpoints (mock data)
- ✅ Database operations
- ✅ Authentication flows
- ❌ Real blockchain transactions

### With Blockfrost (Full Features)
- ✅ Everything above, PLUS:
- ✅ Check real wallet balances
- ✅ Send test transactions
- ✅ Query blockchain data
- ✅ Test smart contracts
- ✅ Full payment workflows

## 📚 Documentation

Choose your path:

### 🚀 I want to start coding NOW
→ Read: [QUICK_START.md](./QUICK_START.md)

### 📖 I want detailed setup info
→ Read: [SETUP_COMPLETE.md](./SETUP_COMPLETE.md)

### 🔑 I need help with Blockfrost
→ Read: [BLOCKFROST_SETUP.md](./BLOCKFROST_SETUP.md)

### ✅ I want a step-by-step checklist
→ Read: [GETTING_STARTED_CHECKLIST.md](./GETTING_STARTED_CHECKLIST.md)

## 🛠️ Essential Commands

```bash
# Start everything
npm run docker:up
npm run dev

# View backend logs
docker-compose logs -f backend

# Restart backend
docker-compose restart backend

# Access database
# Go to: http://localhost:8080
# Login: cardanopay / cardanopay_dev_password

# Stop everything
docker-compose down
```

## 🆘 Troubleshooting

### "Cardano service disconnected"
→ You need to set up Blockfrost (see above ⬆️)

### Backend won't start
```bash
docker-compose logs backend
docker-compose restart backend
```

### Frontend errors
```bash
cd frontend
npm install
npm run dev
```

### Database issues
```bash
docker ps  # Check if postgres is healthy
cd backend && npm run prisma:migrate
```

## 🎓 Learning Resources

### Cardano Development
- [Cardano Docs](https://docs.cardano.org)
- [Mesh SDK Docs](https://meshjs.dev)
- [Blockfrost Docs](https://docs.blockfrost.io)

### Project Documentation
- Tech Stack: `.kiro/steering/tech.md`
- Project Structure: `.kiro/steering/structure.md`
- Product Overview: `.kiro/steering/product.md`

## 💡 Pro Tips

1. **Free Tier is Generous**: 50,000 requests/day is plenty for development
2. **Use Preview Network**: It's free test ADA, perfect for learning
3. **Get Test ADA**: https://docs.cardano.org/cardano-testnet/tools/faucet
4. **Install a Wallet**: Nami, Eternl, or Flint for testing
5. **Check API Docs**: http://localhost:3001/api/docs for all endpoints

## 🚀 Ready to Build?

Once you've set up Blockfrost:

1. ✅ Open frontend: http://localhost:3000
2. ✅ Check API docs: http://localhost:3001/api/docs
3. ✅ Get test wallet and ADA
4. ✅ Start building features!

## 📞 Need Help?

- **Blockfrost Issues**: https://discord.gg/blockfrost
- **Cardano Questions**: https://forum.cardano.org
- **Project Issues**: Create an issue in the repo

---

**You're almost there!** Just set up Blockfrost and you're ready to build the future of payroll on Cardano! 🎉

**Estimated time to full setup**: 5 minutes ⏱️
