# CardanoPay Backend

Node.js/Express API server for CardanoPay platform.

## Features

- RESTful API endpoints for payments, payroll, and treasury
- Wallet-based authentication with JWT
- Cardano blockchain integration via Lucid and Blockfrost
- Transaction indexing and monitoring
- Webhook notifications
- PostgreSQL database with Prisma ORM
- Redis caching and session management
- **Interactive OpenAPI/Swagger documentation**

## API Documentation

Once the server is running, access the interactive API documentation at:

```
http://localhost:3001/api/docs
```

The Swagger UI provides:
- Complete endpoint documentation
- Request/response schemas
- "Try it out" functionality to test endpoints
- Authentication support

For more details, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## Development

```bash
# Install dependencies
npm install

# Setup database
npm run prisma:migrate

# Start development server
npm run dev

# Run tests
npm run test
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

- Database connection
- Redis connection
- JWT secret
- Blockfrost API key
- Server port and CORS settings
