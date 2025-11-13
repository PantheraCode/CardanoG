# Prisma Database Setup

## Prerequisites

Make sure Docker is installed and the PostgreSQL database is running:

```bash
docker compose up -d postgres redis
```

## Initial Setup

1. Generate Prisma Client:
```bash
npm run prisma:generate
```

2. Create initial migration:
```bash
npm run prisma:migrate
```

Or use the Prisma CLI directly:
```bash
npx prisma migrate dev --name init
```

## Common Commands

- **Generate Client**: `npm run prisma:generate`
- **Create Migration**: `npx prisma migrate dev --name <migration_name>`
- **Apply Migrations**: `npx prisma migrate deploy`
- **Reset Database**: `npx prisma migrate reset`
- **Open Prisma Studio**: `npm run prisma:studio`

## Database Schema

The schema includes the following models:
- User
- Company
- Employee
- Transaction
- PayrollBatch
- Treasury
- Proposal
- Approval
- Webhook
- WebhookDelivery
- AuditLog
- RecurringSchedule

See `schema.prisma` for full details.
