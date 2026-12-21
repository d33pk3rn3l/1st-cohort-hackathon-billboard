import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const winsPath = path.resolve(__dirname, '..', 'data', 'wins.json');

function fail(messages) {
  console.error('ERROR: data/wins.json validation failed:');
  for (const msg of messages) {
    console.error(`  - ${msg}`);
  }
  process.exit(1);
}

let raw;
try {
  raw = fs.readFileSync(winsPath, 'utf8');
} catch (err) {
  fail([`Could not read ${winsPath}: ${err.message}`]);
}

let data;
try {
  data = JSON.parse(raw);
} catch (err) {
  fail([`Invalid JSON syntax: ${err.message}`]);
}

if (!Array.isArray(data) || data.length === 0) {
  fail(['Top-level JSON must be a non-empty array of win entries.']);
}

const errors = [];
const seenIds = new Set();
let total = 0;

data.forEach((entry, idx) => {
  const label = `Entry #${idx + 1}`;
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    errors.push(`${label} must be a JSON object.`);
    return;
  }

  if (typeof entry.event !== 'string' || entry.event.trim().length === 0) {
    errors.push(`${label}: "event" must be a non-empty string.`);
  }
  if (typeof entry.project !== 'string' || entry.project.trim().length === 0) {
    errors.push(`${label}: "project" must be a non-empty string.`);
  }
  if (typeof entry.amount !== 'number' || !Number.isFinite(entry.amount) || entry.amount <= 0) {
    errors.push(`${label}: "amount" must be a finite positive number.`);
  } else {
    total += entry.amount;
  }

  if (entry.id !== undefined) {
    if (typeof entry.id !== 'string' || entry.id.trim().length === 0) {
      errors.push(`${label}: optional "id" must be a non-empty string.`);
    } else if (seenIds.has(entry.id)) {
      errors.push(`${label}: duplicate "id" "${entry.id}".`);
    } else {
      seenIds.add(entry.id);
    }
  }

  if (entry.currency !== undefined && (typeof entry.currency !== 'string' || entry.currency.trim().length === 0)) {
    errors.push(`${label}: optional "currency" must be a non-empty string.`);
  }

  if (entry.date !== undefined && entry.date !== null && (typeof entry.date !== 'string' || entry.date.trim().length === 0)) {
    errors.push(`${label}: optional "date" must be null or a non-empty string.`);
  }

  if (entry.icon !== undefined && entry.icon !== null && (typeof entry.icon !== 'string' || entry.icon.trim().length === 0)) {
    errors.push(`${label}: optional "icon" must be a non-empty string.`);
  }

  if (entry.team !== undefined) {
    if (!Array.isArray(entry.team) || !entry.team.every((m) => typeof m === 'string' && m.trim().length > 0)) {
      errors.push(`${label}: optional "team" must be an array of non-empty strings.`);
    }
  }

  if (entry.note !== undefined && entry.note !== null && typeof entry.note !== 'string') {
    errors.push(`${label}: optional "note" must be a string or null.`);
  }

  if (entry.link !== undefined && entry.link !== null) {
    if (typeof entry.link !== 'string') {
      errors.push(`${label}: optional "link" must be null or a valid http(s) URL string.`);
    } else {
      try {
        const parsed = new URL(entry.link);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errors.push(`${label}: optional "link" must use http:// or https://.`);
        }
      } catch {
        errors.push(`${label}: optional "link" is not a valid URL ("${entry.link}").`);
      }
    }
  }
});

if (errors.length > 0) {
  fail(errors);
}

const formatted = total.toLocaleString('en-US');
console.log(`OK: Validated ${data.length} hackathon win(s). Total stack: ${formatted} CHF`);
