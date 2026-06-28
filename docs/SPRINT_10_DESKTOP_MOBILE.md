# Sprint 10 — Desktop & Mobile

This sprint turns TaskFlow OS into a multi-platform product foundation.

## Added
- PWA install prompt and improved offline service worker.
- Mobile bottom dock for small screens.
- Device detection service and responsive platform page.
- Global keyboard shortcuts: Ctrl+K, Ctrl+N, Ctrl+Shift+F, Ctrl+Shift+S.
- Electron main process with tray menu, native notifications, backup export and launch-on-startup bridge.
- FastAPI device heartbeat and capability endpoints.

## Run
- Web: `cd apps/web && npm install && npm run dev`
- API: `cd apps/api && pip install -r requirements.txt && uvicorn app.main:app --reload`
- Desktop: run web first, then `cd apps/desktop && npm install && npm run dev`
