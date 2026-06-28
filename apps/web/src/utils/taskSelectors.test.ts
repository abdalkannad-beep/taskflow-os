import { describe, it, expect } from 'vitest';
import { scoreTask } from './taskSelectors';
describe('scoreTask',()=>{ it('prioritizes urgent tasks',()=>{ expect(scoreTask({priority:'urgent', dueAt:new Date().toISOString(), estimatedMinutes:30} as any)).toBeGreaterThan(scoreTask({priority:'low', dueAt:new Date().toISOString(), estimatedMinutes:30} as any)); }); });
