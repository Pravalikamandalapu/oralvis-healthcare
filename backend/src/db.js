import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const dbFile = process.env.SQLITE_PATH || path.join(__dirname, '../../oralvis.sqlite');

export function openDb() {
  sqlite3.verbose();
  const db = new sqlite3.Database(dbFile);
  return db;
}

export async function initDb() {
  const db = openDb();
  await run(db, `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('technician','dentist'))
  )`);
  await run(db, `CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patientName TEXT NOT NULL,
    patientId TEXT NOT NULL,
    scanType TEXT NOT NULL,
    region TEXT NOT NULL,
    imageUrl TEXT NOT NULL,
    uploadDate TEXT NOT NULL,
    uploadedBy INTEGER,
    FOREIGN KEY(uploadedBy) REFERENCES users(id)
  )`);

  // Seed default users if they don't exist
  const tech = await get(db, `SELECT * FROM users WHERE email = ?`, ['tech@oralvis.com']);
  const dent = await get(db, `SELECT * FROM users WHERE email = ?`, ['dentist@oralvis.com']);
  const techHash = bcrypt.hashSync(process.env.DEFAULT_TECH_PASSWORD || 'Tech@123', 10);
  const dentistHash = bcrypt.hashSync(process.env.DEFAULT_DENTIST_PASSWORD || 'Dentist@123', 10);
  if (!tech) await run(db, `INSERT INTO users (email, password, role) VALUES (?,?,?)`, ['tech@oralvis.com', techHash, 'technician']);
  if (!dent) await run(db, `INSERT INTO users (email, password, role) VALUES (?,?,?)`, ['dentist@oralvis.com', dentistHash, 'dentist']);
  db.close();
}

export function run(db, sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err); else resolve(this);
    });
  });
}

export function all(db, sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, function(err, rows) {
      if (err) reject(err); else resolve(rows);
    });
  });
}

export function get(db, sql, params=[]) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, function(err, row) {
      if (err) reject(err); else resolve(row);
    });
  });
}
