import { create } from 'zustand';
export type ViewKey = 'dashboard' | 'studentCenter' | 'tasks' | 'projects' | 'calendar' | 'kanban' | 'focus' | 'habits' | 'achievements' | 'assistant' | 'aiCore' | 'files' | 'sync' | 'activity' | 'automation' | 'environment' | 'productivity' | 'collaboration' | 'desktopMobile' | 'analytics' | 'release' | 'settings';
interface UiState { view: ViewKey; setView:(view:ViewKey)=>void; commandOpen:boolean; setCommandOpen:(v:boolean)=>void; }
export const useUiStore = create<UiState>((set)=>({view:'dashboard', setView:(view)=>set({view}), commandOpen:false, setCommandOpen:(commandOpen)=>set({commandOpen})}));
