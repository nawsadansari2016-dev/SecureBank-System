const bcrypt = require('bcrypt');
const { findUserByUsername, createUser } = require('./models');

function validateUsername(username) {
  if (!username || username.length < 3 || username.length > 30) return false;
  return /^[A-Za-z0-9_.-]+$/.test(username);
}

function validatePassword(password) {
  if (!password || password.length < 8) return false;
  return true;
}

async function registerUser(username, password, role='user') {
  if (!validateUsername(username) || !validatePassword(password)) return null;
  const existing = await findUserByUsername(username);
  if (existing) return null;
  const hash = await bcrypt.hash(password, 10);
  return await createUser(username, hash, role);
}

async function authenticate(username, password) {
  const user = await findUserByUsername(username);
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return null;
  return { id: user.id, username: user.username, role: user.role };
}

module.exports = { registerUser, authenticate, validateUsername, validatePassword };
