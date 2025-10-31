const express = require('express');
const bodyParser = require('express').json;
const { body, validationResult } = require('express-validator');
const { registerUser, authenticate } = require('./auth');
const { getAccountsForUser } = require('./models');

const app = express();
app.use(bodyParser());

// Simple in-memory token store for demo only
const SESSIONS = {};

function loginRequired(req, res, next) {
  const token = req.headers['x-auth-token'];
  const user = SESSIONS[token];
  if (!user) return res.status(401).json({ error: 'Authentication required' });
  req.user = user;
  next();
}

function rolesRequired(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

app.post('/register', [
  body('username').isLength({ min:3, max:30 }).matches(/^[A-Za-z0-9_.-]+$/),
  body('password').isLength({ min:8 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { username, password, role } = req.body;
  try {
    const id = await registerUser(username, password, role || 'user');
    if (!id) return res.status(400).json({ error: 'User exists or invalid' });
    return res.status(201).json({ message: 'Registered', user_id: id });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await authenticate(username, password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const token = `token-${user.id}-${user.username}`;
  SESSIONS[token] = user;
  return res.json({ token });
});

app.get('/accounts', loginRequired, async (req, res) => {
  const accounts = await getAccountsForUser(req.user.id);
  // Minimal output sanitization
  const safe = accounts.map(a => ({ id: a.id, owner: a.owner, balance: a.balance }));
  res.json({ accounts: safe });
});

app.get('/admin/users', loginRequired, rolesRequired('admin'), (req, res) => {
  // For demonstration, we will not expose passwords. In real app use proper paging and filtering.
  const sqlite3 = require('sqlite3').verbose();
  const db = new sqlite3.Database('./securebank.db');
  db.all('SELECT id, username, role FROM users', [], (err, rows) => {
    db.close();
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ users: rows });
  });
});

app.listen(3000, () => console.log('SecureBank-System running on :3000'));

module.exports = app;
