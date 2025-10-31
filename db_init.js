const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');

const DB = './securebank.db';
const db = new sqlite3.Database(DB);

db.serialize(async () => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner INTEGER NOT NULL,
    balance REAL NOT NULL,
    FOREIGN KEY(owner) REFERENCES users(id)
  )`);

  const adminPass = await bcrypt.hash('AdminPass123', 10);
  const userPass = await bcrypt.hash('alicePass123', 10);

  db.run('INSERT OR IGNORE INTO users (username, password_hash, role) VALUES (?, ?, ?)', ['admin', adminPass, 'admin']);
  db.run('INSERT OR IGNORE INTO users (username, password_hash, role) VALUES (?, ?, ?)', ['alice', userPass, 'user']);

  db.get('SELECT id FROM users WHERE username = ?', ['alice'], (err, row) => {
    if (row) {
      db.run('INSERT OR IGNORE INTO accounts (owner, balance) VALUES (?, ?)', [row.id, 1000.0]);
    }
  });

  console.log('Database initialized (securebank.db)');
  db.close();
});
