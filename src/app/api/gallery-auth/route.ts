import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const DEFAULT_SALT = '9aacd0e45f394755c378e98a86120a0e';
const DEFAULT_HASH_HEX =
  'c61b4d489f1f84fd9ab040d1be71e5b42691cfd8c4cacbdf0eff556915c9ba5103c0ae9204e4cb8280e9c112ab224f9431002ae396d4ee419f71f3ff5c56596c';

const FALLBACK_SIGNING_KEY = crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getSigningKey(): string {
  return process.env.SESSION_SECRET || FALLBACK_SIGNING_KEY;
}

function signToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      scope: 'gallery',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      scope?: string;
      exp?: number;
    };
    return parsed.scope === 'gallery' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function verifyGalleryPassword(input: string): boolean {
  const envPassword = process.env.GALLERY_PASSWORD;
  if (envPassword && envPassword.length > 0) {
    const inputDigest = crypto.createHash('sha256').update(input).digest();
    const expectedDigest = crypto.createHash('sha256').update(envPassword).digest();
    return crypto.timingSafeEqual(inputDigest, expectedDigest);
  }

  const derived = crypto.scryptSync(input, DEFAULT_SALT, 64);
  const expected = Buffer.from(DEFAULT_HASH_HEX, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !verifyToken(match[1])) {
    return NextResponse.json({ unlocked: false }, { status: 401 });
  }
  return NextResponse.json({ unlocked: true });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const password =
    body && typeof body === 'object' && 'password' in body
      ? (body as { password: unknown }).password
      : null;

  if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
    return NextResponse.json({ error: 'Please enter a valid password.' }, { status: 400 });
  }

  if (!verifyGalleryPassword(password)) {
    return NextResponse.json({ error: 'Incorrect password. Please try again.' }, { status: 401 });
  }

  const token = signToken();
  return NextResponse.json({ unlocked: true, token });
}
