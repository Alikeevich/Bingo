import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import handler from '../api/private-game';

function call(body: unknown) {
  const res: { code?: number; body?: unknown; status: (c: number) => typeof res; json: (b: unknown) => void } = {
    status(c) { this.code = c; return this; },
    json(b) { this.body = b; },
  };
  return handler({ method: 'POST', body }, res).then(() => res);
}

const ok = { name: 'Аня', phone: '+7 700 000 00 00', occasion: 'Корпоратив', date: '14 февраля', guests: '30' };

describe('/api/private-game', () => {
  beforeEach(() => {
    process.env.TELEGRAM_BOT_TOKEN = 'token';
    process.env.TELEGRAM_CHAT_ID = '1, 2';
  });
  afterEach(() => vi.unstubAllGlobals());

  it('отправляет заявку всем админам и отвечает ok', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    const res = await call(ok);
    expect(res.code).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const text = JSON.parse(fetchMock.mock.calls[0][1].body).text;
    expect(text).toContain('Повод: Корпоратив');
    expect(text).toContain('Гостей: 30');
  });

  it('без имени или с коротким номером не шлёт ничего', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect((await call({ ...ok, name: ' ' })).code).toBe(400);
    expect((await call({ ...ok, phone: '+7 700' })).code).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('бот, заполнивший скрытое поле, получает ok, но заявка никуда не уходит', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect((await call({ ...ok, website: 'spam.com' })).code).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('если Telegram не принял ни одного сообщения, гость видит ошибку', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    expect((await call(ok)).code).toBe(502);
  });
});
