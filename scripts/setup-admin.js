#!/usr/bin/env node
/**
 * ZIMO Groups - Initial Administrator Provisioning CLI Script
 * 
 * Usage:
 *   node scripts/setup-admin.js --email admin@zimogroups.com --password "P@ssw0rd2026!" --name "Lead Administrator"
 * Or via env variables:
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... SETUP_TOKEN=... node scripts/setup-admin.js
 */

const http = require('http');

function parseArgs() {
  const args = process.argv.slice(2);
  const parsed = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].substring(2);
      const val = args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true;
      parsed[key] = val;
    }
  }
  return parsed;
}

async function run() {
  const cliArgs = parseArgs();
  const email = cliArgs.email || process.env.ADMIN_EMAIL;
  const password = cliArgs.password || process.env.ADMIN_PASSWORD;
  const name = cliArgs.name || process.env.ADMIN_NAME || 'ZIMO Executive Administrator';
  const role = cliArgs.role || process.env.ADMIN_ROLE || 'superadmin';
  const setupToken = cliArgs.token || process.env.INITIAL_ADMIN_SETUP_TOKEN;
  const port = process.env.PORT || 5000;

  if (!email || !password || !setupToken) {
    console.error('Missing required credentials: provide --email, --password, and --token (or set ADMIN_EMAIL, ADMIN_PASSWORD, INITIAL_ADMIN_SETUP_TOKEN).');
    process.exit(1);
  }

  console.log('----------------------------------------------------');
  console.log('ZIMO Groups - Initial Administrator Provisioning CLI');
  console.log('----------------------------------------------------');
  console.log(`Target Host: http://localhost:${port}/api/auth/setup-initial-admin`);
  console.log(`Admin Email: ${email}`);
  console.log(`Role:        ${role}`);
  console.log('----------------------------------------------------');

  const postData = JSON.stringify({
    setupToken,
    email,
    password,
    name,
    role,
  });

  const options = {
    hostname: 'localhost',
    port: port,
    path: '/api/auth/setup-initial-admin',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
    },
  };

  const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => (body += chunk));
    res.on('end', () => {
      try {
        const json = JSON.parse(body);
        if (res.statusCode >= 200 && res.statusCode < 300) {
          console.log('\x1b[32m✔ SUCCESS: Administrator provisioned successfully!\x1b[0m');
          console.log(`  User ID: ${json.user?.id}`);
          console.log(`  Email:   ${json.user?.email}`);
          console.log(`  Role:    ${json.user?.role}`);
          console.log('You may now log in to the Estate Admin Dashboard using these credentials.');
          process.exit(0);
        } else {
          console.error(`\x1b[31m✖ ERROR (${res.statusCode}): ${json.error || body}\x1b[0m`);
          if (json.issues) {
            console.error('Validation issues:', json.issues);
          }
          process.exit(1);
        }
      } catch (e) {
        console.error('\x1b[31m✖ Failed to parse server response:\x1b[0m', body);
        process.exit(1);
      }
    });
  });

  req.on('error', (e) => {
    console.error(`\x1b[31m✖ Connection failed: ${e.message}\x1b[0m`);
    console.error('Ensure the server is running on port ' + port);
    process.exit(1);
  });

  req.write(postData);
  req.end();
}

run();

