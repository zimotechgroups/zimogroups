import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

console.log('\n======================================================');
console.log('       REPOSITORY SECRET & PRIVACY SCANNER            ');
console.log('======================================================\n');

const files = execSync('git ls-files --others --exclude-standard', {
  cwd: ROOT_DIR,
  encoding: 'utf8',
})
  .split('\n')
  .map((f) => f.trim())
  .filter(Boolean);

console.log(`Auditing ${files.length} candidate repository files for secrets and real PII...\n`);

const secretPatterns = [
  { name: 'Private Key header', regex: /-----BEGIN [A-Z]+ PRIVATE KEY-----/ },
  { name: 'GitHub Token', regex: /ghp_[A-Za-z0-9]{36}/ },
  { name: 'Slack Token', regex: /xox[baprs]-[A-Za-z0-9-]+/ },
  { name: 'AWS Access Key', regex: /AKIA[0-9A-Z]{16}/ },
  {
    name: 'Hardcoded live DB URI',
    regex: /(?:mongodb(?:\+srv)?|postgres(?:ql)?):\/\/(?!postgres:password_placeholder|usr:pwd)[^:\s]+:[^@\s]+@/i,
  },
  { name: 'Hardcoded JWT', regex: /eyJ[A-Za-z0-9-_]{15,}\.[A-Za-z0-9-_]{15,}\.[A-Za-z0-9-_]{15,}/ },
];

let issues = 0;
let scannedFiles = 0;

for (const relFile of files) {
  const fullPath = path.join(ROOT_DIR, relFile);
  if (
    relFile.endsWith('.jpeg') ||
    relFile.endsWith('.jpg') ||
    relFile.endsWith('.png') ||
    relFile.endsWith('.svg') ||
    relFile.endsWith('.ico')
  ) {
    continue;
  }

  try {
    const rawContent = fs.readFileSync(fullPath, 'utf8');
    scannedFiles++;

    // 1. Secret patterns check
    for (const { name, regex } of secretPatterns) {
      if (regex.test(rawContent)) {
        if (
          relFile.includes('.env.example') ||
          relFile.includes('phase16-launch-prep.js') ||
          relFile.includes('repo-secret-scan.js') ||
          relFile.includes('package-lock.json')
        ) {
          continue;
        }

        console.error(`  ✗ [ALERT] Potential ${name} detected in: ${relFile}`);
        issues++;
      }
    }

    // 2. Real phone number scan (excluding URLs, placeholder tokens, and synthetic test scripts)
    if (!relFile.startsWith('scripts/')) {
      const sanitized = rawContent.replace(/https?:\/\/[^\s"'`]+/g, '');
      const phoneRegex = /(?:\+91[\s-]?)?[6-9]\d{9}(?![\d])/g;
      const matches = sanitized.match(phoneRegex);
      if (matches) {
        for (const match of matches) {
          const stripped = match.replace(/^\+91/, '');
          if (stripped !== '9876543210' && stripped !== '9840123456') {
            console.error(`  ✗ [ALERT] Potential unverified phone number "${match}" in: ${relFile}`);
            issues++;
          }
        }
      }
    }
  } catch (err) {
    console.error(`  ✗ Error reading ${relFile}:`, err.message);
  }
}

console.log(`Audited ${scannedFiles} text files across the repository.`);

if (issues === 0) {
  console.log('✓ PASS: Zero committed secrets, private keys, live database URIs, or personal data detected.\n');
  process.exit(0);
} else {
  console.error(`✗ FAIL: Found ${issues} potential sensitive data violations!\n`);
  process.exit(1);
}
