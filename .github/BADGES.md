# GitHub Actions Status Badges

Add these badges to your `README.md` to show workflow status.

## Badges

### CI Status
```markdown
![CI](https://github.com/YOUR_USERNAME/cardanopay/workflows/CI/badge.svg)
```

### Deploy Status
```markdown
![Deploy](https://github.com/YOUR_USERNAME/cardanopay/workflows/Deploy/badge.svg)
```

### Security Scanning Status
```markdown
![Security](https://github.com/YOUR_USERNAME/cardanopay/workflows/Security%20Scanning/badge.svg)
```

### All Badges Together
```markdown
[![CI](https://github.com/YOUR_USERNAME/cardanopay/workflows/CI/badge.svg)](https://github.com/YOUR_USERNAME/cardanopay/actions/workflows/ci.yml)
[![Deploy](https://github.com/YOUR_USERNAME/cardanopay/workflows/Deploy/badge.svg)](https://github.com/YOUR_USERNAME/cardanopay/actions/workflows/deploy.yml)
[![Security](https://github.com/YOUR_USERNAME/cardanopay/workflows/Security%20Scanning/badge.svg)](https://github.com/YOUR_USERNAME/cardanopay/actions/workflows/security.yml)
```

## Additional Badges

### Dependabot Status
```markdown
[![Dependabot Status](https://api.dependabot.com/badges/status?host=github&repo=YOUR_USERNAME/cardanopay)](https://dependabot.com)
```

### Code Coverage (if using Codecov)
```markdown
[![codecov](https://codecov.io/gh/YOUR_USERNAME/cardanopay/branch/main/graph/badge.svg)](https://codecov.io/gh/YOUR_USERNAME/cardanopay)
```

### License
```markdown
[![License](https://img.shields.io/github/license/YOUR_USERNAME/cardanopay)](LICENSE)
```

### Node Version
```markdown
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](package.json)
```

## Example README Section

```markdown
# CardanoPay

[![CI](https://github.com/YOUR_USERNAME/cardanopay/workflows/CI/badge.svg)](https://github.com/YOUR_USERNAME/cardanopay/actions/workflows/ci.yml)
[![Deploy](https://github.com/YOUR_USERNAME/cardanopay/workflows/Deploy/badge.svg)](https://github.com/YOUR_USERNAME/cardanopay/actions/workflows/deploy.yml)
[![Security](https://github.com/YOUR_USERNAME/cardanopay/workflows/Security%20Scanning/badge.svg)](https://github.com/YOUR_USERNAME/cardanopay/actions/workflows/security.yml)
[![License](https://img.shields.io/github/license/YOUR_USERNAME/cardanopay)](LICENSE)

Enterprise-level decentralized payroll and remittance platform on Cardano.

## Status

- **CI/CD**: Automated testing and deployment
- **Security**: Daily vulnerability scanning
- **Dependencies**: Automated updates via Dependabot
```

## Instructions

1. Replace `YOUR_USERNAME` with your GitHub username or organization name
2. Copy the badges to your README.md
3. Badges will automatically update based on workflow status
4. Click badges to view workflow runs

## Badge Colors

- 🟢 Green: Passing
- 🔴 Red: Failing
- ⚪ Gray: No runs yet or disabled

## Custom Badge Styles

Add `?style=` parameter for different styles:

```markdown
![CI](https://github.com/YOUR_USERNAME/cardanopay/workflows/CI/badge.svg?style=flat-square)
```

Styles:
- `flat` (default)
- `flat-square`
- `plastic`
- `for-the-badge`
- `social`
