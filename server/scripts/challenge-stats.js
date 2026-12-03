// How often do learners challenge the feedback? Run: npm run stats:challenges
// Reads the database in DB_PATH (default server/data/writewise.db) without changing it.
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const db = new DatabaseSync(process.env.DB_PATH || path.join(here, '..', 'data', 'writewise.db'), { readOnly: true });

let total = 0;
const bySource = {};
for (const r of db.prepare('SELECT feedback_json FROM writing_sessions').all()) {
  const fb = JSON.parse(r.feedback_json);
  const n = (fb.corrections || []).length;
  total += n;
  bySource[fb.source || 'unknown'] = (bySource[fb.source || 'unknown'] || 0) + n;
}
const challenged = db.prepare('SELECT COUNT(*) AS n FROM correction_challenges').get().n;
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : '–');

console.log(`Corrections given: ${total}`);
console.log(`Flagged as wrong:  ${challenged} (${pct(challenged, total)})`);
console.log('\nBy feedback engine:');
for (const r of db.prepare('SELECT source, COUNT(*) AS n FROM correction_challenges GROUP BY source ORDER BY n DESC').all()) {
  console.log(`  ${r.source ?? 'unknown'}: ${r.n} of ${bySource[r.source] ?? 0} (${pct(r.n, bySource[r.source])})`);
}
console.log('\nBy kind of correction:');
for (const r of db.prepare('SELECT type, COUNT(*) AS n FROM correction_challenges GROUP BY type ORDER BY n DESC').all()) {
  console.log(`  ${r.type ?? 'unknown'}: ${r.n}`);
}
console.log('\nMost flagged:');
for (const r of db
  .prepare('SELECT original, suggestion, COUNT(*) AS n FROM correction_challenges GROUP BY original, suggestion ORDER BY n DESC LIMIT 10')
  .all()) {
  console.log(`  "${r.original}" → "${r.suggestion}": ${r.n}`);
}
