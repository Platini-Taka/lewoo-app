let sequence = 0;

/** Unique id for records created at runtime (new zone, new message…). */
export function nextMockId(prefix: string): string {
  sequence += 1;
  return `${prefix}-${Date.now().toString(36)}-${sequence}`;
}
