export class HttpError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export function json(value: unknown, status = 200, headers?: HeadersInit) {
  const result = new Headers(headers);
  result.set('Cache-Control', 'no-store');
  result.set('X-Content-Type-Options', 'nosniff');
  return Response.json(value, { status, headers: result });
}

export async function readBytes(request: Request, maximum: number) {
  if (Number(request.headers.get('Content-Length')) > maximum) throw new HttpError(413, 'Слишком большой файл или запрос.');
  if (!request.body) throw new HttpError(400, 'Запрос пуст.');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > maximum) {
      await reader.cancel();
      throw new HttpError(413, 'Слишком большой файл или запрос.');
    }
    chunks.push(value);
  }
  const body = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.length;
  }
  return body;
}

export async function readJson(request: Request, maximum: number): Promise<unknown> {
  if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') throw new HttpError(415, 'Ожидается JSON.');
  const body = await readBytes(request, maximum);
  try {
    return JSON.parse(new TextDecoder().decode(body));
  } catch {
    throw new HttpError(400, 'Не удалось прочитать данные.');
  }
}

export const hex = (bytes: Uint8Array) => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
export const sha256 = async (input: BufferSource) => new Uint8Array(await crypto.subtle.digest('SHA-256', input));
