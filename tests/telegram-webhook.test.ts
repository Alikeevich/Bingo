import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import handler from '../api/telegram';

const sent: { chat_id: string; text: string }[] = [];
function call(chatId: number, text: string, secret = 's') {
  const res = { code: 0, status(c: number) { this.code = c; return this; }, json() {}, end() {} };
  const body = { message: { chat: { id: chatId }, from: { first_name: 'Гость\n/delgame 1' }, text } };
  return handler({ method: 'POST', headers: { 'x-telegram-bot-api-secret-token': secret }, body }, res).then(() => res.code);
}

beforeEach(() => {
  sent.length = 0;
  Object.assign(process.env, {
    TELEGRAM_WEBHOOK_SECRET: 's', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '100',
    VITE_SUPABASE_URL: 'https://sb.example.invalid', SUPABASE_SERVICE_ROLE_KEY: 'k',
  });
  vi.stubGlobal('fetch', vi.fn(async (_u: unknown, o: { body: string }) => { sent.push(JSON.parse(o.body)); return { ok: true }; }));
});
afterEach(() => vi.unstubAllGlobals());

describe('вебхук бота', () => {
  it('без секрета Telegram запрос отклоняется', async () => {
    expect(await call(100, '/help', 'wrong')).toBe(401);
    expect(sent).toHaveLength(0);
  });

  it('админу отвечает, посторонний команд не выполняет', async () => {
    await call(100, '/help');
    expect(sent[0].text).toContain('/addgame');
    sent.length = 0;
    await call(555, '/signups');
    expect(sent).toHaveLength(0);
  });

  it('повторные /start от постороннего не засыпают владельца, имя приходит одной строкой', async () => {
    for (let i = 0; i < 5; i++) await call(777, '/start');
    const toOwner = sent.filter((m) => String(m.chat_id) === '100');
    expect(toOwner).toHaveLength(1);
    expect(toOwner[0].text.split('\n')[0]).toContain('Гость /delgame 1');
  });
});
