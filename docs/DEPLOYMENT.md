
# Deployment Guide

## Local development
```bash
npm install
npm run dev
```

## API
```bash
cd apps/api
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Production build
```bash
npm run validate
```

## Docker
```bash
docker compose up --build
```

## Required production settings
- Use HTTPS.
- Restrict CORS to trusted domains.
- Store secrets outside the repository.
- Configure backup retention.
- Configure persistent database volume.
