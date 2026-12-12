import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.resolve(here, '../../data');
export const DB_PATH = process.env.DATABASE_PATH || path.join(DATA_DIR, 'nimbus.db');

// Create the directory of whichever database path is in use (on serverless
// hosts the writable location is /tmp, not the project folder).
fs.mkdirSync(path.dirname(path.resolve(DB_PATH)), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
try {
  db.exec('PRAGMA journal_mode = WAL;');
} catch {
  /* some hosts do not support WAL — harmless */
}

/** Run a statement with positional params. */
export function run(sql, ...params) {
  return db.prepare(sql).run(...params);
}

export function all(sql, ...params) {
  return db.prepare(sql).all(...params);
}

export function get(sql, ...params) {
  return db.prepare(sql).get(...params);
}

export function insert(table, data) {
  const keys = Object.keys(data);
  const sql = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`;
  const res = db.prepare(sql).run(...keys.map((k) => data[k]));
  return Number(res.lastInsertRowid);
}
