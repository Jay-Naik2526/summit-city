// Usage: node scripts/db-delete-user.mjs .env.local someone@example.com
import { readFileSync } from 'node:fs';
import { MongoClient } from 'mongodb';
const env = Object.fromEntries(readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const c = new MongoClient(env.MONGODB_URI);
await c.connect();
const db = c.db(env.MONGODB_DB);
const u = await db.collection('users').findOne({ email: process.argv[3] });
if (u) { await db.collection('states').deleteOne({ _id: u._id }); await db.collection('users').deleteOne({ _id: u._id }); console.log('deleted', process.argv[3]); } else console.log('not found');
console.log('users left:', await db.collection('users').countDocuments());
await c.close();
