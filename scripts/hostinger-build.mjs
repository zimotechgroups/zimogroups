import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function run(command, cwd = ROOT_DIR) {
  const buildEnv = { ...process.env };
  // Ensure workspace devDependencies (vite, typescript, tailwind) always install and execute cleanly
  delete buildEnv.NODE_ENV;
  console.log(`[ZIMO BUILD] Running: ${command} (cwd: ${cwd})`);
  execSync(command, { cwd, env: buildEnv, stdio: 'inherit' });
}

const clientDir = path.join(ROOT_DIR, 'client');
const serverDir = path.join(ROOT_DIR, 'server');

if (!fs.existsSync(path.join(clientDir, 'node_modules', 'vite'))) {
  run('npm install --include=dev --no-audit --no-fund', clientDir);
}

if (!fs.existsSync(path.join(serverDir, 'node_modules', 'typescript'))) {
  run('npm install --include=dev --no-audit --no-fund', serverDir);
}

run('npm run build', clientDir);
run('npm run build', serverDir);

for (const relDir of ['server/storage/private/resumes/jobs', 'server/storage/public']) {
  fs.mkdirSync(path.join(ROOT_DIR, relDir), { recursive: true });
}

console.log('[ZIMO BUILD] Client and server production artifacts are ready.');
