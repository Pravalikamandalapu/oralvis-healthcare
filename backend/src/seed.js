import { initDb } from './db.js';

initDb().then(() => {
  console.log('Database initialized and default users seeded.');
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
