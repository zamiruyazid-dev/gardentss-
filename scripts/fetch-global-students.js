// Simple script to fetch students from the local Global Sheets API
// Usage:
//   NODE_ENV=development node scripts/fetch-global-students.js --api http://localhost:5000/api --limit 50 --trade SOD --level 4
// If your API requires a bearer token, set the API_TOKEN env variable.

const { argv, env } = require('process');

function parseArgs() {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true;
      args[k] = v;
      if (v !== true) i++;
    }
  }
  return args;
}

async function main() {
  const args = parseArgs();
  const apiBase = args.api || env.API_BASE || 'http://localhost:5000/api';
  const limit = args.limit || '50';
  const trade = args.trade;
  const level = args.level;
  const gender = args.gender;

  const params = new URLSearchParams();
  params.set('limit', String(limit));
  if (trade) params.set('trade_code', trade);
  if (level) params.set('level_number', String(level));
  if (gender) params.set('gender', gender);

  const url = `${apiBase.replace(/\/+$/, '')}/global-sheets/students?${params.toString()}`;

  const headers = {};
  if (env.API_TOKEN) headers['Authorization'] = `Bearer ${env.API_TOKEN}`;

  console.log('Fetching', url);

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) {
      console.error('HTTP error', res.status, await res.text());
      process.exit(2);
    }
    const data = await res.json();
    if (!data || !data.success) {
      console.error('API returned error or unexpected shape:', JSON.stringify(data, null, 2));
      process.exit(3);
    }

    const students = data.students || data.data || [];
    console.log(`Found ${students.length} students`);
    console.log(JSON.stringify(students, null, 2));
  } catch (err) {
    console.error('Fetch failed:', err.message || err);
    process.exit(1);
  }
}

// Node 18+ has global fetch; if older Node, instruct user to run with a fetch polyfill.
if (typeof fetch === 'undefined') {
  console.error('Global fetch is not available in this Node. Use Node 18+ or run with a fetch polyfill.');
  process.exit(1);
} else {
  main();
}
