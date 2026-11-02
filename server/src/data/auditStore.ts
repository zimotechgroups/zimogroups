import type { AuditLogEntry } from '../types.js';

class AuditStore {
  private logs: AuditLogEntry[] = [];

  log(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
    const record: AuditLogEntry = {
      ...entry,
      id: `AUD-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      timestamp: new Date().toISOString(),
    };

    this.logs.unshift(record); // newest first

    // Log to secure operational server stream
    console.log(`[ZIMO AUDIT LOG]: [${record.action}] by ${record.actorEmail} (${record.actorRole}) - ${record.details}`);

    return record;
  }

  getLogs(limit = 100): AuditLogEntry[] {
    return this.logs.slice(0, limit);
  }

  searchLogs(query?: string, entityType?: string): AuditLogEntry[] {
    let filtered = this.logs;
    if (entityType && entityType !== 'All') {
      filtered = filtered.filter((l) => l.entityType === entityType);
    }
    if (query && query.trim() !== '') {
      const q = query.trim().toLowerCase();
      filtered = filtered.filter(
        (l) =>
          l.action.toLowerCase().includes(q) ||
          l.actorEmail.toLowerCase().includes(q) ||
          l.details.toLowerCase().includes(q) ||
          l.entityId.toLowerCase().includes(q)
      );
    }
    return filtered;
  }

  clear(): void {
    this.logs = [];
  }
}

export const auditStore = new AuditStore();
export default auditStore;
