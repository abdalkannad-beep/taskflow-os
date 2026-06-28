
# Security Baseline

## Authentication
- JWT authentication is the current foundation.
- Refresh tokens and rotation are planned after v1.0.

## Data
- Exported backups must be treated as private user data.
- Production deployments should encrypt backups at rest.

## API
- CORS must be restricted before public deployment.
- File upload names are sanitized.
- File size and mime limits should be configured per deployment.

## Secrets
- Never commit `.env` files.
- Use environment variables for production secrets.
