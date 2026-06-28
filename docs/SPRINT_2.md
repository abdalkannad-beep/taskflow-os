# Sprint 2 Delivery Notes

## Core Modules
- `store/taskStore.ts`: persistent task state and actions.
- `store/projectStore.ts`: persistent project state.
- `pages/TasksPage.tsx`: task CRUD surface.
- `pages/ProjectsPage.tsx`: project workspace surface.
- `pages/CalendarPage.tsx`: monthly calendar.
- `pages/KanbanPage.tsx`: drag/drop workflow.
- `services/assistantService.ts`: calls Python API and provides local fallback.
- `services/indexedDbService.ts`: backup/export foundation.

## Verification
- `npm run build` completed successfully.

## Next Sprint
Sprint 3 will add habits, focus mode, analytics, XP dashboard, and stronger dynamic environments.
