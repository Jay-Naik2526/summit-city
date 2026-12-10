import { MongoClient, type Collection, type Db, ObjectId } from 'mongodb';
import type { AppState } from '../src/types';

export interface UserDoc {
  _id: ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  /** The plan and courses this account climbs. Missing until the questionnaire is done */
  setup?: Record<string, unknown>;
  /** sha256 of a one-time password reset token, and when it stops working */
  resetHash?: string;
  resetExpires?: Date;
}

export interface StateDoc {
  _id: ObjectId; // same as the user's _id
  state: AppState;
  updatedAt: Date;
}

// Reuse one client across hot reloads and warm serverless invocations
const g = globalThis as unknown as { __summitMongo?: Promise<Db> };

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}

async function connect(): Promise<Db> {
  const client = new MongoClient(env('MONGODB_URI'), { serverSelectionTimeoutMS: 10_000 });
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || 'summit_city');
  await db.collection<UserDoc>('users').createIndex({ email: 1 }, { unique: true });
  await db.collection<UserDoc>('users').createIndex({ resetHash: 1 }, { sparse: true });
  return db;
}

export async function db(): Promise<Db> {
  if (!g.__summitMongo) {
    g.__summitMongo = connect().catch((err) => {
      g.__summitMongo = undefined;
      throw err;
    });
  }
  return g.__summitMongo;
}

export const users = async (): Promise<Collection<UserDoc>> => (await db()).collection<UserDoc>('users');
export const states = async (): Promise<Collection<StateDoc>> => (await db()).collection<StateDoc>('states');
export { ObjectId };
