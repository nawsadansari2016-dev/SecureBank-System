const sqlite3 = require('sqlite3').verbose();
const DB = './securebank.db';

function getDb() {
  return new sqlite3.Database(DB);
}

function findUserByUsername(username) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.get('SELECT id, username, password_hash, role FROM users WHERE username = ?', [username], (err, row) => {
      db.close();
      if (err) return reject(err);
      resolve(row || null);
    });
  });
}

function createUser(username, password_hash, role='user') {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.run('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)', [username, password_hash, role], function(err) {
      db.close();
      if (err) return reject(err);
      resolve(this.lastID);
    });
  });
}

function getAccountsForUser(userId) {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.all('SELECT id, owner, balance FROM accounts WHERE owner = ?', [userId], (err, rows) => {
      db.close();
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
}

module.exports = { findUserByUsername, createUser, getAccountsForUser };
