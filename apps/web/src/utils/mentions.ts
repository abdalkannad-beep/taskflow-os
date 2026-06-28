export function extractMentions(text: string): string[] {
  return Array.from(new Set((text.match(/@[a-zA-Z0-9._-]+/g) || []).map(x => x.slice(1).toLowerCase())));
}
export function initials(name: string): string { return name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]?.toUpperCase()).join('') || 'U'; }
