import type { ShortcutAction } from '../types/device';
export const shortcutRegistry: ShortcutAction[] = [
  { id:'new-task', keys:'Ctrl + N', titleKey:'shortcutNewTask', descriptionKey:'shortcutNewTaskDesc', command:'task:create' },
  { id:'command', keys:'Ctrl + K', titleKey:'shortcutCommand', descriptionKey:'shortcutCommandDesc', command:'command:open' },
  { id:'focus', keys:'Ctrl + Shift + F', titleKey:'shortcutFocus', descriptionKey:'shortcutFocusDesc', command:'focus:open' },
  { id:'search', keys:'/', titleKey:'shortcutSearch', descriptionKey:'shortcutSearchDesc', command:'search:focus' },
  { id:'sync', keys:'Ctrl + Shift + S', titleKey:'shortcutSync', descriptionKey:'shortcutSyncDesc', command:'sync:open' }
];
