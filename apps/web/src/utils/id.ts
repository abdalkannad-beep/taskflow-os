export function createId(prefix = 'id'): string {
  return `${prefix}_${crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`;
}

export function uid(prefix = 'id'): string { return createId(prefix); }
