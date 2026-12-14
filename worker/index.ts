import { defaultAccount, initialContent, upgradeSiteContent } from '../src/content';
import { maximumPublicationBytes, publicationSchema, uploadedCover, type ContentSnapshot, type SiteContent } from '../src/content-schema';
import { isContentSection, selectContent } from '../src/content-sections';
import { logIn, logOut, requireSession, type AuthEnv } from './auth';
import { hex, HttpError, json, readBytes, readJson, sha256 } from './http';

interface Env extends AuthEnv { ASSETS: Fetcher }

const bundledCovers = new Set([...initialContent.games.map(game => game.cover), ...defaultAccount.covers.map(image => image.cover)]);
const initialSnapshot = { revision: 0, updatedAt: null, content: initialContent };

async function currentContent(db: D1Database): Promise<ContentSnapshot> {
  const row = await db.prepare('SELECT revision, updated_at, document FROM content_versions ORDER BY revision DESC LIMIT 1')
    .first<{ revision: number; updated_at: string; document: string }>();
  return row ? { revision: row.revision, updatedAt: row.updated_at, content: upgradeSiteContent(JSON.parse(row.document)) } : initialSnapshot;
}

async function publicContent(pathname: string, db: D1Database) {
  const section = pathname.slice('/api/content/'.length);
  const legacy = pathname === '/api/content';
  if (!legacy && !isContentSection(section)) throw new HttpError(404, 'Раздел не найден.');
  const snapshot = await currentContent(db);
  if (isContentSection(section) && section !== 'accounts' && section !== 'rental-catalog') return json({ ...snapshot, content: selectContent(snapshot.content, section) });
  const accounts = snapshot.content.accounts.filter(account => account.visible);
  const content = { ...snapshot.content, accounts };
  if (isContentSection(section)) return json({ ...snapshot, content: selectContent(content, section) });
  const accountPrices = accounts.find(account => account.id === defaultAccount.id)?.prices ?? [];
  return json({ ...snapshot, content: { ...content, accountPrices } });
}

async function checkCovers(content: SiteContent, db: D1Database) {
  const digests = new Set<string>();
  const images = [...content.games.map(game => ({ cover: game.cover, label: game.title })), ...content.accounts.flatMap(account => account.covers)];
  for (const image of images) {
    const digest = uploadedCover.exec(image.cover)?.[1];
    if (digest) digests.add(digest);
    else if (!bundledCovers.has(image.cover)) throw new HttpError(422, `Проверьте обложку «${image.label}».`);
  }
  const covers = [...digests];
  for (let start = 0; start < covers.length; start += 80) {
    const batch = covers.slice(start, start + 80);
    const query = db.prepare(`SELECT COUNT(*) AS total FROM game_covers WHERE digest IN (${batch.map(() => '?').join(',')})`);
    if (await query.bind(...batch).first<number>('total') !== batch.length) {
      throw new HttpError(422, 'Часть обложек не загрузилась. Добавьте их снова.');
    }
  }
}

async function publish(request: Request, db: D1Database) {
  const parsed = publicationSchema.safeParse(await readJson(request, maximumPublicationBytes));
  if (!parsed.success) throw new HttpError(422, 'Проверьте цены, длительность, даты и заполнение полей.');
  const { revision, content } = parsed.data;
  await checkCovers(content, db);
  const row = await db.prepare(`
    INSERT INTO content_versions (revision, document)
    SELECT ? + 1, ? WHERE IFNULL((SELECT MAX(revision) FROM content_versions), 0) = ?
    RETURNING revision, updated_at
  `).bind(revision, JSON.stringify(content), revision).first<{ revision: number; updated_at: string }>();
  if (!row) throw new HttpError(409, 'На сайте уже есть более свежая версия. Загрузите её перед публикацией.');
  return json({ revision: row.revision, updatedAt: row.updated_at, content } satisfies ContentSnapshot);
}

async function uploadCover(request: Request, db: D1Database) {
  if (request.headers.get('Content-Type') !== 'image/webp') throw new HttpError(415, 'Ожидается обложка в формате WebP.');
  const bytes = await readBytes(request, 225_000);
  const tag = new TextDecoder().decode(bytes.subarray(0, 12));
  if (bytes.length < 20 || !tag.startsWith('RIFF') || !tag.endsWith('WEBP')) throw new HttpError(422, 'Файл обложки повреждён.');
  const digest = hex(await sha256(bytes));
  await db.prepare('INSERT OR IGNORE INTO game_covers (digest, content) VALUES (?, ?)').bind(digest, bytes.buffer).run();
  return json({ cover: `/api/covers/${digest}.webp` }, 201);
}

async function serveCover(digest: string, db: D1Database, head: boolean) {
  const bytes = await db.prepare('SELECT content FROM game_covers WHERE digest = ?').bind(digest).first<number[]>('content');
  if (!bytes) throw new HttpError(404, 'Обложка не найдена.');
  return new Response(head ? null : Uint8Array.from(bytes), {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const { method } = request;
    if ((pathname === '/account-rental' || pathname === '/account-rental/') && (method === 'GET' || method === 'HEAD')) {
      return Response.redirect(new URL('/rental#accounts', url).href, 301);
    }
    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      const asset = await env.ASSETS.fetch(request);
      const result = new Response(asset.body, asset);
      result.headers.set('Cache-Control', 'no-store');
      result.headers.set('X-Robots-Tag', 'noindex, nofollow');
      result.headers.set('Content-Security-Policy', "default-src 'self'; img-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
      return result;
    }
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    try {
      if (method === 'GET' && (pathname === '/api/content' || pathname.startsWith('/api/content/'))) return await publicContent(pathname, env.CONTENT_DB);
      const cover = uploadedCover.exec(pathname)?.[1];
      if (cover && (method === 'GET' || method === 'HEAD')) return await serveCover(cover, env.CONTENT_DB, method === 'HEAD');
      if (!pathname.startsWith('/api/admin/')) throw new HttpError(404, 'Страница не найдена.');
      if (method !== 'GET' && request.headers.get('Origin') !== url.origin) throw new HttpError(403, 'Откройте панель на сайте клуба.');

      if (pathname === '/api/admin/login' && method === 'POST') {
        const cookie = await logIn(request, env);
        return json(await currentContent(env.CONTENT_DB), 200, { 'Set-Cookie': cookie });
      }

      const session = await requireSession(request, env);
      if (pathname === '/api/admin/logout' && method === 'POST') return json({}, 200, { 'Set-Cookie': await logOut(session, env) });
      if (pathname === '/api/admin/content' && method === 'GET') return json(await currentContent(env.CONTENT_DB));
      if (pathname === '/api/admin/content' && method === 'PUT') return await publish(request, env.CONTENT_DB);
      if (pathname === '/api/admin/covers' && method === 'POST') return await uploadCover(request, env.CONTENT_DB);
      throw new HttpError(404, 'Страница не найдена.');
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status);
      console.error('Content request failed', method, pathname, error instanceof Error ? error.message : 'Unknown error');
      return json({ error: 'Сервис временно недоступен. Попробуйте ещё раз.' }, 503);
    }
  },
} satisfies ExportedHandler<Env>;
