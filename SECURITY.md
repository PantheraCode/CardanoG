# Security Policy

## Supported Versions

We release patches for security vulnerabilities in the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We take the security of CardanoPay seriously. If you believe you have found a security vulnerability, please report it to us as described below.

### Where to Report

**Please do NOT report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to: security@cardanopay.com

You should receive a response within 48 hours. If for some reason you do not, please follow up via email to ensure we received your original message.

### What to Include

Please include the following information in your report:

- Type of issue (e.g., buffer overflow, SQL injection, cross-site scripting, etc.)
- Full paths of source file(s) related to the manifestation of the issue
- The location of the affected source code (tag/branch/commit or direct URL)
- Any special configuration required to reproduce the issue
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the issue, including how an attacker might exploit it

### What to Expect

- We will acknowledge receipt of your vulnerability report within 48 hours
- We will send a more detailed response within 7 days indicating the next steps
- We will keep you informed of the progress towards a fix and announcement
- We may ask for additional information or guidance

## Security Measures

### Smart Contracts

- All smart contracts are written in Aiken with comprehensive validation
- Contracts undergo thorough testing including property-based tests
- Time-lock mechanisms protect sensitive operations
- Multi-signature requirements for treasury operations

### Backend Security

- Input validation using Zod schemas
- SQL injection prevention via Prisma ORM
- Rate limiting: 100 requests/minute per IP
- CORS whitelist for frontend domain
- Helmet.js security headers (CSP, HSTS, X-Frame-Options)
- JWT-based authentication with short-lived tokens
- Audit logging for all sensitive operations
- Environment variables for secrets (never committed)

### Frontend Security

- XSS prevention through React auto-escaping
- CSRF protection with SameSite cookies
- Secure token storage (httpOnly cookies for refresh tokens)
- Input sanitization before display
- Content Security Policy headers
- Wallet signature verification for sensitive actions

### Infrastructure Security

- HTTPS only (TLS 1.3)
- Database encryption at rest
- Regular dependency updates via Dependabot
- Automated security scanning (Snyk, CodeQL)
- DDoS protection
- Regular encrypted backups

## Security Scanning

We use multiple automated security tools:

### Dependency Scanning

- **Snyk**: Continuous monitoring for known vulnerabilities
- **Dependabot**: Automated dependency updates
- **npm audit**: Regular package vulnerability checks

### Code Analysis

- **CodeQL**: Static application security testing (SAST)
- **ESLint**: Code quality and security rules
- **TypeScript**: Type safety to prevent common errors

### Secret Scanning

- **TruffleHog**: Detects accidentally committed secrets
- **GitHub Secret Scanning**: Automatic detection of tokens

### Continuous Monitoring

- Daily automated security scans
- Pull request security checks
- Dependency review for new dependencies

## Best Practices for Contributors

### Code Security

1. Never commit secrets, API keys, or credentials
2. Use environment variables for configuration
3. Validate all user inputs
4. Sanitize data before display
5. Use parameterized queries (Prisma handles this)
6. Follow principle of least privilege
7. Keep dependencies up to date

### Smart Contract Development

1. Validate all inputs in validators
2. Check for integer overflow/underflow
3. Verify signatures and permissions
4. Test edge cases thoroughly
5. Use property-based testing
6. Document security assumptions

### Authentication & Authorization

1. Always verify JWT tokens on protected routes
2. Check user permissions before operations
3. Use wallet signatures for sensitive actions
4. Implement rate limiting
5. Log authentication events

### Data Protection

1. Never log sensitive data
2. Encrypt data at rest and in transit
3. Use secure random number generation
4. Implement proper session management
5. Clear sensitive data from memory

## Security Updates

We will disclose security vulnerabilities according to the following process:

1. **Private Disclosure**: Security team is notified
2. **Investigation**: We investigate and develop a fix
3. **Patch Development**: Fix is developed and tested
4. **Security Advisory**: We publish a security advisory
5. **Patch Release**: Updated version is released
6. **Public Disclosure**: Full details are disclosed after patch is available

## Compliance

CardanoPay follows security best practices including:

- OWASP Top 10 guidelines
- CWE/SANS Top 25 Most Dangerous Software Errors
- Cardano smart contract security guidelines
- Web3 security best practices

## Security Contacts

- Security Email: security@cardanopay.com
- Security Team: @cardanopay-security

## Acknowledgments

We appreciate the security research community and will acknowledge researchers who responsibly disclose vulnerabilities to us.

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Cardano Security Guidelines](https://docs.cardano.org/development-guidelines/security/)
- [Web3 Security Best Practices](https://consensys.github.io/smart-contract-best-practices/)
