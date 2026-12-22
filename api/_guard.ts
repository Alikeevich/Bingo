// Общая защита публичных обработчиков. Файл с «_» Vercel не публикует как отдельный адрес.
import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Строка от гостя одной строкой: без переводов строк и управляющих символов.
 * Иначе в поле «Имя» можно вписать перенос и подделать в Telegram чужие строки,
 * например свою «Удалить запись: /delsignup 5».
 */
export function cleanLine(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ')
    .replace(/\s+/g, ' ').trim().slice(0, max);
}

/** Полный номер: 11–15 цифр. */
export function validPhone(phone: string): boolean {
  const n = phone.replace(/\D/g, '').length;
  return n >= 11 && n <= 15;
}

const hits = new Map<string, number[]>();

/**
 * true, если с этого ключа слишком часто. Счётчик живёт в памяти одного экземпляра функции:
 * поток с одного адреса режет, от распределённой атаки не спасает (для неё Vercel Firewall).
 */
export function tooMany(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const fresh = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (fresh.length >= max) { hits.set(key, fresh); return true; }
  fresh.push(now);
  hits.set(key, fresh);
  if (hits.size > 5000) hits.delete(hits.keys().next().value as string);
  return false;
}

/** Адрес гостя. x-real-ip ставит сам Vercel, подделать его из браузера нельзя. */
export function clientIp(req: { headers?: Record<string, unknown> }): string {
  return String(req.headers?.['x-real-ip'] || req.headers?.['x-forwarded-for'] || 'unknown').split(',')[0].trim();
}

/** Сравнение секрета за постоянное время. */
export function sameSecret(a: unknown, b: string): boolean {
  if (typeof a !== 'string') return false;
  const h = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(h(a), h(b));
}
