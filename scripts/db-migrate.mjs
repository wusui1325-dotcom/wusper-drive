// Applies migrations/0001–0004 in order.
// Safe to re-run: records applied files in schema_migrations, and tolerates
// "duplicate column" / "already exists" from D1 databases that already have
// 0002 or 0003 (those ALTER statements are not idempotent on their own).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const remote = process.argv.includes('--remote');
const targetFlag = remote ? '--remote' : '--local';
const wrangler = path.join(root, 'node_modules', '.bin', 'wrangler');

function d1(sql) {
  const res = spawnSync(wrangler, ['d1', 'execute', 'wusper-drive-db', targetFlag, '--command', sql, '--json'], {
    encoding: 'utf8',
    cwd: root,
  });
  const output = `${res.stdout || ''}\n${res.stderr || ''}`;
  if (res.status !== 0) {
    const err = new Error(output.trim() || `wrangler d1 execute failed (${res.status})`);
    err.output = output;
    err.ignorable = /duplicate column name|already exists/i.test(output);
    throw err;
  }
  const jsonStart = (res.stdout || '').indexOf('[');
  if (jsonStart === -1) return null;
  try {
    return JSON.parse(res.stdout.slice(jsonStart));
  } catch {
    return null;
  }
}

function splitSql(text) {
  const stripped = text
    .split('\n')
    .map((line) => line.replace(/--.*$/, ''))
    .join('\n');
  return stripped
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

function appliedNames() {
  const rows = d1('SELECT name FROM schema_migrations');
  const results = rows?.[0]?.results || [];
  return new Set(results.map((r) => r.name));
}

const dir = path.join(root, 'migrations');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();

console.log(`Migrating ${targetFlag} (${files.length} files)`);
d1('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)');

const done = appliedNames();
for (const file of files) {
  if (done.has(file)) {
    console.log(`skip  ${file} (already applied)`);
    continue;
  }
  const statements = splitSql(fs.readFileSync(path.join(dir, file), 'utf8'));
  console.log(`apply ${file} (${statements.length} statements)`);
  for (const statement of statements) {
    try {
      d1(statement);
    } catch (err) {
      if (!err.ignorable) {
        console.error(`FAILED in ${file}:\n${statement}\n${err.output || err.message}`);
        process.exit(1);
      }
      console.log(`  note: already present, continuing (${statement.slice(0, 72).replace(/\s+/g, ' ')})`);
    }
  }
  const now = Date.now();
  d1(`INSERT INTO schema_migrations (name, applied_at) VALUES ('${file.replace(/'/g, "''")}', ${now})`);
  console.log(`done  ${file}`);
}

console.log('Migrations complete.');
