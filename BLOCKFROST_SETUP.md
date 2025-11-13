# Blockfrost Setup Guide

## 1. Create a Blockfrost Account

1. Go to https://blockfrost.io
2. Click "Sign Up" or "Get Started"
3. Create your account (free tier available)
4. Verify your email

## 2. Create a Project

1. Log in to your Blockfrost dashboard
2. Click "Add Project" or "Create New Project"
3. Choose **Cardano Preview** network (for testing)
4. Give your project a name (e.g., "CardanoPay Development")
5. Copy your `project_id` token

## 3. Configure CardanoPay

### Update Backend Environment

Edit `backend/.env` and replace the placeholder:

```env
# Replace this line:
BLOCKFROST_API_KEY="preview-api-key-placeholder"

# With your actual project_id:
BLOCKFROST_API_KEY="previewYourActualProjectIdHere"
```

**Important**: 
- For Preview network, your project_id starts with `preview`
- For Preprod network, it starts with `preprod`
- For Mainnet, it starts with `mainnet`

### Example:
```env
BLOCKFROST_API_KEY="previewAbCdEf123456789..."
BLOCKFROST_NETWORK="preview"
```

## 4. Restart Backend

```bash
docker-compose restart backend
```

## 5. Verify Connection

Check if Cardano service is now connected:

```bash
curl http://localhost:3001/health/ready
```

You should see:
```json
{
  "status": "ready",
  "services": {
    "database": "connected",
    "redis": "connected",
    "cardano": "connected"  // ✅ Should now be connected
  }
}
```

## Network Endpoints

Blockfrost provides different endpoints for each network:

| Network | Endpoint | Project ID Prefix |
|---------|----------|-------------------|
| **Preview** (Testing) | `https://cardano-preview.blockfrost.io/api/v0` | `preview` |
| **Preprod** (Pre-production) | `https://cardano-preprod.blockfrost.io/api/v0` | `preprod` |
| **Mainnet** (Production) | `https://cardano-mainnet.blockfrost.io/api/v0` | `mainnet` |

## Rate Limits (Free Tier)

- **Daily Requests**: 50,000 requests/day
- **Rate Limit**: 10 requests/second
- **Burst**: 500 requests (cools off at 10 req/sec)

## Switching Networks

To switch from Preview to Preprod or Mainnet:

1. Create a new project in Blockfrost for that network
2. Update `backend/.env`:
   ```env
   BLOCKFROST_API_KEY="preprodYourNewProjectId"
   BLOCKFROST_NETWORK="preprod"
   ```
3. Restart: `docker-compose restart backend`

## Troubleshooting

### Error: "Invalid project token"
- Check that your API key is correct
- Ensure no extra spaces or quotes
- Verify the key matches the network (preview/preprod/mainnet)

### Error: "Forbidden" (403)
- Your project_id is invalid or expired
- Generate a new project in Blockfrost dashboard

### Error: "Too Many Requests" (429)
- You've hit the rate limit
- Wait a few seconds and try again
- Consider upgrading your Blockfrost plan

### Cardano service shows "disconnected"
```bash
# Check backend logs
docker-compose logs backend | grep -i cardano

# Should see:
# ✅ Cardano service initialized
# Network: preview
# Provider: Blockfrost
```

## Testing Your Setup

Once configured, you can test Cardano operations:

```bash
# Check a Cardano address balance (example)
curl http://localhost:3001/api/payments/balance/addr_test1...
```

## Free Tier Limits

The free tier is perfect for development:
- ✅ 50,000 requests/day
- ✅ All Cardano networks (Preview, Preprod, Mainnet)
- ✅ IPFS support
- ✅ WebSocket support

For production, consider upgrading to a paid plan for higher limits.

## Security Best Practices

1. **Never commit** your API key to git
2. Keep `backend/.env` in `.gitignore`
3. Use different API keys for dev/staging/production
4. Rotate keys periodically
5. Monitor usage in Blockfrost dashboard

## Next Steps

After setup:
1. ✅ Verify connection with health check
2. 🔐 Get a Cardano testnet wallet
3. 💰 Get test ADA from faucet
4. 🚀 Start building payment features!

---

**Need Help?**
- Blockfrost Docs: https://docs.blockfrost.io
- Blockfrost Discord: https://discord.gg/blockfrost
- CardanoPay Issues: Create an issue in the repo
