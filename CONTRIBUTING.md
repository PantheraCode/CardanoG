# Contributing to CardanoPay

Thank you for your interest in contributing to CardanoPay!

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Start Docker services: `npm run docker:up`
4. Copy environment files and configure
5. Run database migrations: `cd backend && npm run prisma:migrate`

## Development Workflow

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Run tests: `npm run test`
4. Run linting: `npm run lint`
5. Format code: `npm run format`
6. Commit with descriptive messages
7. Push and create a pull request

## Code Standards

- TypeScript strict mode enabled
- ESLint and Prettier for code quality
- 80%+ test coverage for new features
- Comprehensive error handling
- Security-first approach

## Testing

- Write unit tests for business logic
- Integration tests for API endpoints
- Component tests for React components
- E2E tests for critical user flows

## Pull Request Process

1. Update documentation if needed
2. Ensure all tests pass
3. Request review from maintainers
4. Address review feedback
5. Squash commits before merge

## Questions?

Open an issue or reach out to the maintainers.
