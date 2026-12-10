import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import nodemailer from 'nodemailer';
import { ObjectId, states, users, type UserDoc } from './db';
import { clearCookie, createSession, readSession, sessionCookie } from './session';
import { validateState } from '../src/lib/storage';
import type { AppState } from '../src/types';
import { buildPreview, validateAnswers, type Setup } from '../src/lib/setup';

/**
 * All API routes. Takes a standard Request and returns a Response, so the same
 * code runs as Vercel functions (api/) and inside the Vite dev server.
 */
export async function handle(req: Request): Promise<Response> {
  const path = new URL(req.url).pathname.replace(/\/+$/, '');
  try {
    if (path === '/api/auth/signup' && req.method === 'POST') return await signup(req);
    if (path === '/api/auth/login' && req.method === 'POST') return await login(req);
    if (path === '/api/auth/logout' && req.method === 'POST') return logout(req);
    if (path === '/api/auth/me' && req.method === 'GET') return await me(req);
    if (path === '/api/state' && req.method === 'GET') return await getState(req);
    if (path === '/api/state' && req.method === 'PUT') return await putState(req);
    if (path === '/api/auth/password' && req.method === 'POST') return await changePassword(req);
    if (path === '/api/auth/forgot' && req.method === 'POST') return await forgot(req);
    if (path === '/api/auth/reset' && req.method === 'POST') return await reset(req);
    if (path === '/api/setup' && req.method === 'GET') return await getSetup(req);
    if (path === '/api/setup' && req.method === 'PUT') return await putSetup(req);
    return json({ error: 'Not found' }, 404);
  } catch (err) {
    console.error('[api]', path, err);
    return json({ error: 'Something went wrong on the server. Try again' }, 500);
  }
}

/* ------------------------------------------------------------------ helpers */

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  });
}

async function body(req: Request, limit = 1_000_000): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (text.length > limit) throw new HttpError(413, 'That is too much data');
  try {
    const v = JSON.parse(text);
    if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new Error();
    return v;
  } catch {
    throw new HttpError(400, 'Bad request');
  }
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (u: UserDoc) => ({ id: u._id.toHexString(), name: u.name, email: u.email });

// Simple per-process brake on password guessing
const failures = new Map<string, { n: number; until: number }>();
function throttled(key: string): boolean {
  const f = failures.get(key);
  return !!f && f.n >= 5 && Date.now() < f.until;
}
function recordFailure(key: string) {
  const f = failures.get(key) ?? { n: 0, until: 0 };
  f.n += 1;
  f.until = Date.now() + 10 * 60_000;
  failures.set(key, f);
}

async function requireUser(req: Request): Promise<ObjectId> {
  const id = await readSession(req);
  if (!id || !ObjectId.isValid(id)) throw new HttpError(401, 'Please log in');
  return new ObjectId(id);
}

async function wrap(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, err.status);
    throw err;
  }
}

/* ------------------------------------------------------------------- routes */

function signup(req: Request) {
  return wrap(async () => {
    const b = await body(req, 10_000);
    const name = String(b.name ?? '').trim().slice(0, 60);
    const email = String(b.email ?? '').trim().toLowerCase();
    const password = String(b.password ?? '');
    if (!name) throw new HttpError(400, 'Enter your name');
    if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Enter a valid email');
    if (password.length < 8) throw new HttpError(400, 'Use at least 8 characters for the password');
    if (password.length > 200) throw new HttpError(400, 'That password is too long');

    const col = await users();
    const doc: UserDoc = {
      _id: new ObjectId(),
      name,
      email,
      passwordHash: await bcrypt.hash(password, 11),
      createdAt: new Date(),
    };
    try {
      await col.insertOne(doc);
    } catch (err) {
      if ((err as { code?: number }).code === 11000) throw new HttpError(409, 'An account with that email already exists. Log in instead');
      throw err;
    }
    const token = await createSession(doc._id.toHexString());
    return json({ user: publicUser(doc) }, 201, { 'set-cookie': sessionCookie(req, token) });
  });
}

function login(req: Request) {
  return wrap(async () => {
    const b = await body(req, 10_000);
    const email = String(b.email ?? '').trim().toLowerCase();
    const password = String(b.password ?? '');
    if (throttled(email)) throw new HttpError(429, 'Too many tries. Wait 10 minutes and try again');
    const user = await (await users()).findOne({ email });
    const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !ok) {
      recordFailure(email);
      throw new HttpError(401, 'Email or password is wrong');
    }
    failures.delete(email);
    const token = await createSession(user._id.toHexString());
    return json({ user: publicUser(user) }, 200, { 'set-cookie': sessionCookie(req, token) });
  });
}

function logout(req: Request) {
  return json({ ok: true }, 200, { 'set-cookie': clearCookie(req) });
}

function me(req: Request) {
  return wrap(async () => {
    const id = await requireUser(req);
    const user = await (await users()).findOne({ _id: id });
    if (!user) throw new HttpError(401, 'Please log in');
    return json({ user: publicUser(user) });
  });
}

function getState(req: Request) {
  return wrap(async () => {
    const id = await requireUser(req);
    const doc = await (await states()).findOne({ _id: id });
    // Older saves lack newer fields; validating fills them with defaults
    let state: AppState | null = null;
    if (doc?.state) {
      try {
        state = validateState(doc.state);
      } catch {
        state = null;
      }
    }
    return json({ state, updatedAt: doc?.updatedAt ?? null });
  });
}

function putState(req: Request) {
  return wrap(async () => {
    const id = await requireUser(req);
    const b = await body(req);
    let state;
    try {
      state = validateState(b.state);
    } catch (err) {
      throw new HttpError(400, err instanceof Error ? err.message : 'Invalid data');
    }
    const updatedAt = new Date();
    await (await states()).updateOne({ _id: id }, { $set: { state, updatedAt } }, { upsert: true });
    return json({ ok: true, updatedAt });
  });
}

/**
 * The account's plan. The original account gets only its kind back, since the
 * app ships that plan. Everyone else gets the plan built from their answers.
 */
function getSetup(req: Request) {
  return wrap(async () => {
    const id = await requireUser(req);
    const user = await (await users()).findOne({ _id: id }, { projection: { setup: 1 } });
    if (!user) throw new HttpError(401, 'Please log in');
    const s = user.setup;
    let setup: Setup | null = null;
    if (s?.kind === 'original') setup = { kind: 'original' };
    else if (s?.kind === 'generated') setup = { kind: 'generated', answers: s.answers as Setup['answers'], plan: s.plan as Setup['plan'], courses: s.courses as Setup['courses'] };
    return json({ setup });
  });
}

/** Builds the plan from questionnaire answers on the server and saves it */
function putSetup(req: Request) {
  return wrap(async () => {
    const id = await requireUser(req);
    const b = await body(req, 20_000);
    let answers;
    try {
      answers = validateAnswers(b.answers);
    } catch (err) {
      throw new HttpError(400, err instanceof Error ? err.message : 'Invalid answers');
    }
    const col = await users();
    const user = await col.findOne({ _id: id }, { projection: { name: 1, 'setup.kind': 1 } });
    if (!user) throw new HttpError(401, 'Please log in');
    // The original hand-made plan is never replaced from the browser
    if (user.setup?.kind === 'original') throw new HttpError(409, 'This account keeps its original plan');
    const first = user.name.split(/\s+/)[0] ?? '';
    const p = buildPreview(answers, first);
    const setup = { kind: 'generated' as const, answers, plan: p.plan, courses: p.courses, savedAt: new Date() };
    await col.updateOne({ _id: id }, { $set: { setup } });
    return json({ setup: { kind: setup.kind, answers, plan: p.plan, courses: p.courses } satisfies Setup });
  });
}

/* ------------------------------------------------------------- passwords */

function checkNewPassword(p: string) {
  if (p.length < 8) throw new HttpError(400, 'Use at least 8 characters for the password');
  if (p.length > 200) throw new HttpError(400, 'That password is too long');
}

/** Change the password while logged in; needs the current one */
function changePassword(req: Request) {
  return wrap(async () => {
    const id = await requireUser(req);
    const b = await body(req, 10_000);
    const current = String(b.current ?? '');
    const next = String(b.next ?? '');
    const col = await users();
    const user = await col.findOne({ _id: id });
    if (!user) throw new HttpError(401, 'Please log in');
    if (throttled(user.email)) throw new HttpError(429, 'Too many tries. Wait 10 minutes and try again');
    if (!(await bcrypt.compare(current, user.passwordHash))) {
      recordFailure(user.email);
      throw new HttpError(400, 'Current password is wrong');
    }
    checkNewPassword(next);
    await col.updateOne({ _id: id }, { $set: { passwordHash: await bcrypt.hash(next, 11) }, $unset: { resetHash: '', resetExpires: '' } });
    return json({ ok: true });
  });
}

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
const resetsSent = new Map<string, number>();

/**
 * Sends mail through a Gmail account with an app password
 * (myaccount.google.com/apppasswords). Free, no domain needed, about 500 a day.
 */
function gmail() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '');
  if (!user || !pass) return null;
  return { user, transport: nodemailer.createTransport({ service: 'gmail', auth: { user, pass } }) };
}

/**
 * Emails a one-time reset link, valid for an hour. Always answers the same way
 * so it never reveals whether an email has an account. Sending needs
 * GMAIL_USER and GMAIL_APP_PASSWORD; without them the route says reset is off.
 */
function forgot(req: Request) {
  return wrap(async () => {
    const mail = gmail();
    if (!mail) throw new HttpError(503, 'Password reset by email is not set up on this site yet. Ask the owner to reset it for you');
    const b = await body(req, 10_000);
    const email = String(b.email ?? '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Enter a valid email');
    const generic = json({ ok: true, message: 'If that email has an account, a reset link is on its way. It works for an hour' });
    const last = resetsSent.get(email) ?? 0;
    if (Date.now() - last < 60_000) return generic;
    const col = await users();
    const user = await col.findOne({ email });
    if (!user) return generic;
    const token = randomBytes(32).toString('base64url');
    await col.updateOne({ _id: user._id }, { $set: { resetHash: sha256(token), resetExpires: new Date(Date.now() + 60 * 60_000) } });
    resetsSent.set(email, Date.now());
    const origin = process.env.APP_URL || new URL(req.url).origin;
    const link = `${origin}/#reset=${token}`;
    try {
      await mail.transport.sendMail({
        from: { name: 'Summit City', address: mail.user },
        to: email,
        subject: 'Reset your Summit City password',
        text: `Hi ${user.name},\n\nOpen this link to choose a new password. It works for one hour:\n${link}\n\nIf you did not ask for this, ignore this email. Your password stays the same.`,
      });
    } catch (err) {
      console.error('[api] reset email failed', err instanceof Error ? err.message : err);
      throw new HttpError(502, 'Could not send the email. Try again in a few minutes');
    }
    return generic;
  });
}

/** Sets a new password from a reset link and logs the person in */
function reset(req: Request) {
  return wrap(async () => {
    const b = await body(req, 10_000);
    const token = String(b.token ?? '');
    const password = String(b.password ?? '');
    if (!/^[A-Za-z0-9_-]{20,100}$/.test(token)) throw new HttpError(400, 'That reset link is not valid');
    checkNewPassword(password);
    const col = await users();
    const user = await col.findOne({ resetHash: sha256(token), resetExpires: { $gt: new Date() } });
    if (!user) throw new HttpError(400, 'That reset link has expired or was already used. Ask for a new one');
    await col.updateOne({ _id: user._id }, { $set: { passwordHash: await bcrypt.hash(password, 11) }, $unset: { resetHash: '', resetExpires: '' } });
    failures.delete(user.email);
    const session = await createSession(user._id.toHexString());
    return json({ user: publicUser(user) }, 200, { 'set-cookie': sessionCookie(req, session) });
  });
}
