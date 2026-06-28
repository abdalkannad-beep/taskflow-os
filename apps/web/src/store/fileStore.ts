import { create } from 'zustand';
import type { TaskAttachment } from '../types/file';
import { fileService } from '../services/fileService';

interface FileState {
  files: TaskAttachment[];
  refresh: () => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useFileStore = create<FileState>((set) => ({
  files: fileService.list(),
  refresh: () => set({ files: fileService.list() }),
  remove: (id) => {
    fileService.remove(id);
    set({ files: fileService.list() });
  },
  clear: () => {
    fileService.clear();
    set({ files: [] });
  }
}));
