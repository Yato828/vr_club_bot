export class AdminError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export async function adminRequest<Result>(path: string, options?: RequestInit): Promise<Result> {
  const response = await fetch(`/api/admin/${path}`, { signal: AbortSignal.timeout(20_000), ...options });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new AdminError(response.status, 'Панель не может подключиться к Cloudflare.');
  }
  const result = await response.json();
  if (!response.ok) throw new AdminError(response.status, result.error ?? 'Не удалось выполнить действие.');
  return result;
}

export function jsonBody(method: 'POST' | 'PUT', payload: unknown): RequestInit & { body: string } {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) };
}

export function errorMessage(error: unknown, fallback: string) {
  return error instanceof AdminError ? error.message : fallback;
}
