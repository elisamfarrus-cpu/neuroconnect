const Database = require('better-sqlite3')
const path = require('path')

const db = new Database(path.join(__dirname, '..', 'data.db'))

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

function addColumn(table, column, def) {
  try { db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`) } catch (e) {}
}

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    display_name TEXT,
    bio TEXT,
    avatar TEXT DEFAULT 'default',
    photo TEXT,
    gender TEXT,
    sexual_orientation TEXT,
    birth_year INTEGER,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS neuro_profiles (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE,
    neurotype TEXT NOT NULL,
    subtype TEXT,
    diagnosis_year INTEGER,
    preferences TEXT DEFAULT '{}',
    accessibility TEXT DEFAULT '{}',
    communication_style TEXT DEFAULT '{}',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS locations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE,
    lat REAL,
    lng REAL,
    address TEXT,
    city TEXT,
    province TEXT,
    community TEXT,
    neighborhood TEXT,
    postal_code TEXT,
    show_exact BOOLEAN DEFAULT 0,
    radius_km INTEGER DEFAULT 50,
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS interests (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    category TEXT
  );

  CREATE TABLE IF NOT EXISTS user_interests (
    user_id TEXT NOT NULL,
    interest_id TEXT NOT NULL,
    PRIMARY KEY (user_id, interest_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (interest_id) REFERENCES interests(id)
  );

  CREATE TABLE IF NOT EXISTS curiosities (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    category TEXT
  );

  CREATE TABLE IF NOT EXISTS user_curiosities (
    user_id TEXT NOT NULL,
    curiosity_id TEXT NOT NULL,
    PRIMARY KEY (user_id, curiosity_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (curiosity_id) REFERENCES curiosities(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    sender_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    content TEXT,
    drawing TEXT,
    message_type TEXT DEFAULT 'text',
    created_at TEXT DEFAULT (datetime('now')),
    read_at TEXT,
    FOREIGN KEY (sender_id) REFERENCES users(id),
    FOREIGN KEY (receiver_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS connections (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    connected_user_id TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(user_id, connected_user_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (connected_user_id) REFERENCES users(id)
  );
`)

addColumn('users', 'photo', 'TEXT')
addColumn('users', 'gender', 'TEXT')
addColumn('users', 'sexual_orientation', 'TEXT')

module.exports = db
