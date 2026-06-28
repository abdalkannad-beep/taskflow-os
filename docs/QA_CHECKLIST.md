
# QA Checklist v1.0

## Web
- App opens in Arabic and English.
- Sidebar navigation works.
- Tasks can be created, completed and deleted.
- Command palette opens with Ctrl+K.
- Background canvas does not block the interface.
- PWA service worker registers.

## API
- `/health` returns ok.
- `/release/status` returns version.
- AI endpoints return fallback output without external keys.

## Desktop
- Electron opens the web shell.
- Native notification bridge is available where supported.

## Accessibility
- Inputs have clear placeholders.
- Buttons remain reachable on mobile.
- RTL layout is usable.
