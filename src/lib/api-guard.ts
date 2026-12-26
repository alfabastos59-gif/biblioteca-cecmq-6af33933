/**
 * Freio de abuso das rotas pagas do Quitério (chat de IA e voz Fish).
 * Mesma origem + limite por endereço, no padrão já usado no THEO: é um
 * freio de custo, não um login — a cota do provedor continua sendo o teto.
 */
export const API_LIMITS = {
  /** Perguntas de IA por minuto por endereço. */
  chat: 12,
  /** Frases faladas por minuto por endereço. */
  tts: 60,
} as const;

const WINDOW_MS = 60_000;
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return request.headers.get('cf-connecting-ip')?.trim() || request.headers.get('x-real-ip')?.trim() || forwarded || 'unknown';
}

/** True sem Origin (não-navegador) ou com Origin da mesma origem. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export type GuardDenial = { status: number; error: string; retryAfterSeconds?: number };

/** Null quando pode seguir; negação pronta quando deve parar. */
export function checkApiLimit(request: Request, route: keyof typeof API_LIMITS, now: number = Date.now()): GuardDenial | null {
  if (!isSameOrigin(request)) return { status: 403, error: 'Origem não autorizada.' };
  if (buckets.size > 5000) {
    for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
  }
  const key = `${route}:${clientKey(request)}`;
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return null;
  }
  if (bucket.count >= API_LIMITS[route]) {
    return {
      status: 429,
      error: 'Muitas requisições em pouco tempo. Aguarde alguns segundos e tente de novo.',
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }
  bucket.count += 1;
  return null;
}

/** Versão Response do freio, para rotas HTTP como /api/tts. */
export function guardApi(request: Request, route: keyof typeof API_LIMITS, now: number = Date.now()): Response | null {
  const denial = checkApiLimit(request, route, now);
  if (!denial) return null;
  const headers: Record<string, string> = { 'cache-control': 'no-store' };
  if (denial.retryAfterSeconds) headers['retry-after'] = String(denial.retryAfterSeconds);
  return Response.json({ message: denial.error }, { status: denial.status, headers });
}

export function resetApiGuardForTests(): void {
  buckets.clear();
}
