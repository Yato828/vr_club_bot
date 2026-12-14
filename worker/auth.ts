import { hex, HttpError, readJson, sha256 } from './http';

const cookieName = '__Host-vrclub-session';
const cookieFlags = 'Path=/; Secure; HttpOnly; SameSite=Strict';
const sessionDuration = 60 * 60 * 12;
const encoder = new TextEncoder();

export interface AuthEnv {
  CONTENT_DB: D1Database;
  ADMIN_PASSWORD?: string;
  LOGIN_LIMIT: RateLimit;
}

function adminPassword(env: AuthEnv) {
  if (!env.ADMIN_PASSWORD) throw new HttpError(503, 'Вход в панель пока не настроен.');
  return env.ADMIN_PASSWORD;
}

async function tokenHash(token: string, env: AuthEnv) {
  return hex(await sha256(encoder.encode(`${adminPassword(env)}\0${token}`)));
}

export async function logIn(request: Request, env: AuthEnv) {
  const client = request.headers.get('CF-Connecting-IP') ?? 'local';
  if (!(await env.LOGIN_LIMIT.limit({ key: client })).success) throw new HttpError(429, 'Слишком много попыток. Попробуйте через минуту.');
  const input = await readJson(request, 2048);
  const password = typeof input === 'object' && input !== null && 'password' in input ? input.password : null;
  if (typeof password !== 'string') throw new HttpError(400, 'Введите пароль.');

  const [provided, expected] = await Promise.all([sha256(encoder.encode(password)), sha256(encoder.encode(adminPassword(env)))]);
  if (!crypto.subtle.timingSafeEqual(provided, expected)) throw new HttpError(401, 'Неверный пароль.');

  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const now = Math.floor(Date.now() / 1000);
  await env.CONTENT_DB.batch([
    env.CONTENT_DB.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').bind(now),
    env.CONTENT_DB.prepare('INSERT INTO admin_sessions (token_hash, expires_at) VALUES (?, ?)').bind(await tokenHash(token, env), now + sessionDuration),
  ]);
  return `${cookieName}=${token}; ${cookieFlags}; Max-Age=${sessionDuration}`;
}

export async function requireSession(request: Request, env: AuthEnv) {
  const token = request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-vrclub-session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) throw new HttpError(401, 'Войдите в панель.');
  const hash = await tokenHash(token, env);
  const found = await env.CONTENT_DB.prepare('SELECT 1 FROM admin_sessions WHERE token_hash = ? AND expires_at > ?')
    .bind(hash, Math.floor(Date.now() / 1000)).first();
  if (!found) throw new HttpError(401, 'Сеанс завершился. Войдите снова.');
  return hash;
}

export async function logOut(hash: string, env: AuthEnv) {
  await env.CONTENT_DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(hash).run();
  return `${cookieName}=; ${cookieFlags}; Max-Age=0`;
}
