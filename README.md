# SecureBank-System
Sample Node.js + Express application demonstrating secure coding: input validation, parameterized SQL (sqlite3), authentication (bcrypt), role-based access control, and basic security tests.

## Structure
- app.js         -> Express app (routes, RBAC)
- auth.js        -> Authentication helpers (register/login)
- models.js      -> Database access (parameterized queries)
- db_init.js     -> Initialize and seed SQLite DB
- tests/         -> Jest + Supertest tests
- copilot_summary.txt -> Summary of Copilot assistance
- package.json   -> dependencies + scripts
- README, LICENSE, .gitignore

## How to run
1. Install dependencies: `npm install`
2. Initialize DB: `node db_init.js`
3. Run app: `node app.js`
4. Run tests: `npm test`
