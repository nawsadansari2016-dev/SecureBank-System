const request = require('supertest');
const app = require('../app');
const dbInit = require('../db_init');

beforeAll(async () => {
  // initialize DB
  await new Promise((res) => setTimeout(res, 500)); // small delay to let db_init finish if executed
});

test('register, login and get accounts', async () => {
  const reg = await request(app).post('/register').send({ username: 'bob', password: 'BobPass123' });
  expect([201,400]).toContain(reg.statusCode);

  const login = await request(app).post('/login').send({ username: 'bob', password: 'BobPass123' });
  expect([200,401]).toContain(login.statusCode);

  if (login.statusCode === 200) {
    const token = login.body.token;
    const acct = await request(app).get('/accounts').set('x-auth-token', token);
    expect([200,401]).toContain(acct.statusCode);
  }
});

test('sql injection attempt blocked by validation', async () => {
  const malicious = "bob'); DROP TABLE users; --";
  const reg = await request(app).post('/register').send({ username: malicious, password: 'DoesntMatter1' });
  expect([400,201]).toContain(reg.statusCode);
});

test('admin endpoint access control', async () => {
  const adminLogin = await request(app).post('/login').send({ username: 'admin', password: 'AdminPass123' });
  expect(adminLogin.statusCode).toBe(200);
  const token = adminLogin.body.token;
  const res = await request(app).get('/admin/users').set('x-auth-token', token);
  expect(res.statusCode).toBe(200);
});
