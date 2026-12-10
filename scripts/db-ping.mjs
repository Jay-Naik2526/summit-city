import { readFileSync } from 'node:fs';
import { MongoClient } from 'mongodb';
const env = Object.fromEntries(readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const c = new MongoClient(env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
try { await c.connect(); const r = await c.db(env.MONGODB_DB).command({ ping: 1 }); console.log('CONNECTED', JSON.stringify(r)); }
catch (e) { console.log('FAILED', e.name, e.message.replace(/mongodb\+srv:\/\/[^@]+@/, 'mongodb+srv://***@')); }
finally { await c.close(); }
