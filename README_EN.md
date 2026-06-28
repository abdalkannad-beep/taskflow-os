# TaskFlow OS Real Build — Fixed Working Version

This is Sprint 12 / v1.0 Release Candidate after fixing build and runtime startup issues.

## Quick start on Windows
1. Unzip the project.
2. Open the project folder.
3. Double-click:
   `START_HERE_RUN_WEBSITE.bat`
4. Keep the two terminal windows open: API and Web.
5. Open:
   `http://127.0.0.1:5173`
6. For instant access without account setup, click:
   `Enter Demo Mode / دخول تجريبي`

## Manual start
```bash
npm install
npm run dev
```

In a second terminal, start the API:
```bash
cd apps/api
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Fixes included
- Fixed the TypeScript analytics service import error.
- Added Demo Mode so the app works even without the API server.
- Hardened LocalStorage user parsing.
- Centralized API URL usage through the environment config.
- Fixed startup scripts for root and web package usage.
- Added a Smoke Test to confirm the app UI renders without crashing.
- Added direct Windows and macOS/Linux launchers.

## Verified
```bash
npm run validate
```
passed successfully.

API tests also passed:
```bash
cd apps/api
python -m pytest -q
```
