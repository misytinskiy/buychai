import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
process.loadEnvFile('.env.local');
let url;
try {
  const raw = process.env.DATABASE_URL || '';
  const match = raw.match(/^(postgres(?:ql)?:\/\/)([^:]+):([\s\S]*)@([^@]+)$/);
  const normalized = match ? `${match[1]}${match[2]}:${encodeURIComponent(decodeURIComponent(match[3]))}@${match[4]}` : raw;
  url = new URL(normalized);
} catch {
  console.error('DATABASE_URL has an invalid format. Connection details redacted.');
  process.exit(1);
}
const env = { ...process.env, PGHOST: url.hostname, PGPORT: url.port || '5432', PGDATABASE: url.pathname.slice(1), PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password), PGSSLMODE: 'require', PGCONNECT_TIMEOUT: '15' };
const sql = process.argv[2] ? readFileSync(process.argv[2], 'utf8') : "select table_schema, table_name from information_schema.tables where table_schema = 'public' order by table_name;";
const result = spawnSync('psql', ['-X', '-v', 'ON_ERROR_STOP=1', '-A', '-t'], { env, input: sql, encoding: 'utf8', maxBuffer: 1024 * 1024 * 10 });
if (result.stdout) process.stdout.write(result.stdout);
if (result.status !== 0) {
  let error = result.stderr || result.error?.message || 'Database connection failed';
  for (const secret of [process.env.DATABASE_URL, env.PGPASSWORD]) if (secret) error = error.replaceAll(secret, '[redacted]');
  process.stderr.write(error); process.exit(1);
}
