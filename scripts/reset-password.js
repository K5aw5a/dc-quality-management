'use strict';

// Forgotten password: run on the computer that holds the database.
//   npm run reset-password                      → list the accounts
//   USER_PASSWORD='...' npm run reset-password -- <username>   → set a new password
// The password comes from the environment so it doesn't end up in shell history.

const { loadLocalEnv, defaultDbPath } = require('../src/config');

loadLocalEnv();
const { openDb } = require('../src/db');
const { setPassword } = require('../src/auth');

const username = process.argv.slice(2).find((a) => !a.startsWith('--'));
const dbPath = process.env.DB_PATH || defaultDbPath();
const db = openDb(dbPath);

try {
  if (!username) {
    const users = db.prepare('SELECT username, role FROM users ORDER BY username').all();
    console.log(`Accounts in ${dbPath}:`);
    for (const u of users) console.log(`  ${u.username} (${u.role})`);
    if (!users.length) console.log('  (none)');
    console.log('\nTo set a new password (PowerShell):');
    console.log('  $env:USER_PASSWORD = "new-password-10-chars"; npm.cmd run reset-password -- <username>');
  } else {
    const password = process.env.USER_PASSWORD;
    if (!password) {
      console.error('Set the new password first, e.g. (PowerShell):');
      console.error(`  $env:USER_PASSWORD = "new-password-10-chars"; npm.cmd run reset-password -- ${username}`);
      process.exitCode = 1;
    } else {
      const name = setPassword(db, username, password);
      console.log(`Password changed for "${name}". Sign in with the new password.`);
    }
  }
} catch (err) {
  console.error(`Could not change the password: ${err.message}`);
  process.exitCode = 1;
} finally {
  db.close();
}
