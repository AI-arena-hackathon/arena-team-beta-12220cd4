import initSqlJs, { Database } from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, '../../data.db');

let dbInstance: Database | null = null;

export async function getDatabase(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  const SQL = await initSqlJs({
    locateFile: (file) => `https://sql.js.org/dist/${file}`,
  });

  if (fs.existsSync(DB_FILE)) {
    const fileBuffer = fs.readFileSync(DB_FILE);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
    initializeSchema(dbInstance);
    persistDatabase(dbInstance);
  }

  return dbInstance;
}

function initializeSchema(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS transfers (
      id TEXT PRIMARY KEY,
      entity_id TEXT NOT NULL,
      token TEXT NOT NULL,
      amount REAL NOT NULL,
      timestamp TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_transfers_entity_id ON transfers(entity_id);
    CREATE INDEX IF NOT EXISTS idx_transfers_timestamp ON transfers(timestamp);

    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_id TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT,
      timestamp TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_audit_entity_id ON audit_log(entity_id);
  `);
}

export function persistDatabase(db: Database): void {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_FILE, buffer);
}

export function closeDatabase(): void {
  if (dbInstance) {
    persistDatabase(dbInstance);
    dbInstance.close();
    dbInstance = null;
  }
}

export interface TransferRow {
  id: string;
  entity_id: string;
  token: string;
  amount: number;
  timestamp: string;
}

export interface AuditLogRow {
  id: number;
  entity_id: string;
  action: string;
  details: string | null;
  timestamp: string;
}

export function insertTransfer(db: Database, transfer: TransferRow): void {
  db.run(
    'INSERT OR REPLACE INTO transfers (id, entity_id, token, amount, timestamp) VALUES (?, ?, ?, ?, ?)',
    [transfer.id, transfer.entity_id, transfer.token, transfer.amount, transfer.timestamp],
  );
}

export function insertTransfers(db: Database, transfers: TransferRow[]): void {
  const stmt = db.prepare(
    'INSERT OR REPLACE INTO transfers (id, entity_id, token, amount, timestamp) VALUES (?, ?, ?, ?, ?)',
  );
  for (const transfer of transfers) {
    stmt.run([transfer.id, transfer.entity_id, transfer.token, transfer.amount, transfer.timestamp]);
  }
  stmt.free();
}

export function getTransfersByEntity(db: Database, entityId: string): TransferRow[] {
  const stmt = db.prepare('SELECT * FROM transfers WHERE entity_id = ? ORDER BY timestamp');
  const rows: TransferRow[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    rows.push(row as TransferRow);
  }
  stmt.free();
  return rows;
}

export function getTransfersByEntityAndPeriod(
  db: Database,
  entityId: string,
  periodStart: string,
  periodEnd: string,
): TransferRow[] {
  const stmt = db.prepare(
    'SELECT * FROM transfers WHERE entity_id = ? AND timestamp >= ? AND timestamp <= ? ORDER BY timestamp',
  );
  const rows: TransferRow[] = [];
  stmt.bind([entityId, periodStart, periodEnd]);
  while (stmt.step()) {
    const row = stmt.getAsObject();
    rows.push(row as TransferRow);
  }
  stmt.free();
  return rows;
}

export function insertAuditLog(
  db: Database,
  entityId: string,
  action: string,
  details: string | null = null,
): void {
  db.run(
    'INSERT INTO audit_log (entity_id, action, details) VALUES (?, ?, ?)',
    [entityId, action, details],
  );
}

export function getAuditLogByEntity(db: Database, entityId: string): AuditLogRow[] {
  const stmt = db.prepare('SELECT * FROM audit_log WHERE entity_id = ? ORDER BY timestamp DESC');
  const rows: AuditLogRow[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    rows.push(row as AuditLogRow);
  }
  stmt.free();
  return rows;
}