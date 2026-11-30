import fs from 'fs';
import path from 'path';

// Load .env variables
const envContent = fs.readFileSync('.env', 'utf-8');
const env = {};
for (const line of envContent.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      const key = trimmed.slice(0, idx).trim();
      let val = trimmed.slice(idx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      env[key] = val;
    }
  }
}

const token = env.SUPABASE_ACCESS_TOKEN;
const supabaseUrl = env.VITE_SUPABASE_URL;

if (!token || !supabaseUrl) {
  console.error('Missing SUPABASE_ACCESS_TOKEN or VITE_SUPABASE_URL in .env');
  process.exit(1);
}

const projectRef = new URL(supabaseUrl).hostname.split('.')[0];

async function runQuery(query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query })
  });
  const text = await res.text();
  return { status: res.status, data: text };
}

async function runMigration(filePath) {
  console.log(`Running migration: ${filePath}`);
  let sql = fs.readFileSync(filePath, 'utf-8');
  sql = sql.replace(/^\uFEFF/, '');
  const res = await runQuery(sql);
  if (res.status >= 400) {
    console.error(`Error executing ${filePath}:`, res.data);
    return false;
  }
  console.log(`✓ Migration ${path.basename(filePath)} applied successfully.`);
  return true;
}

async function main() {
  const migrationsDir = 'supabase/migrations';
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  console.log(`Found ${files.length} migration files in ${migrationsDir}`);
  for (const f of files) {
    const fullPath = path.join(migrationsDir, f);
    const ok = await runMigration(fullPath);
    if (!ok) {
      console.error(`Failed at ${fullPath}`);
      process.exit(1);
    }
  }
  console.log('All migrations applied successfully!');
}

main();
