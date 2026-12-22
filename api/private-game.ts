// POST /api/private-game — заявка на закрытую игру (корпоратив, день рождения).
// В базу не пишем: заявка сразу уходит владельцу в Telegram. Если бот не дошёл ни до одного
// получателя, отвечаем ошибкой, чтобы гость увидел её и написал напрямую, а не потерял заявку.

import { cleanLine, clientIp, tooMany, validPhone } from './_guard.js';

type Payload = {
  name?: unknown;
  phone?: unknown;
  occasion?: unknown;
  date?: unknown;
  guests?: unknown;
  website?: unknown; // ловушка для ботов
};

const OCCASIONS = ['Корпоратив', 'День рождения', 'Другое'];

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let p: Payload = {};
  try {
    p = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch {
    res.status(400).json({ error: 'Invalid JSON body' });
    return;
  }

  // Бот заполнил скрытое поле: делаем вид, что всё хорошо, но никуда не шлём
  if (cleanLine(p.website, 200)) {
    res.status(200).json({ ok: true });
    return;
  }

  const name = cleanLine(p.name, 80);
  const phone = cleanLine(p.phone, 32);
  const occasion = OCCASIONS.includes(cleanLine(p.occasion, 40)) ? cleanLine(p.occasion, 40) : 'Другое';
  const date = cleanLine(p.date, 60);
  const guests = Math.max(0, Math.min(999, Math.floor(Number(p.guests)) || 0));

  if (!name || !validPhone(phone)) {
    res.status(400).json({ error: 'name and full phone are required' });
    return;
  }
  if (tooMany(`private:${clientIp(req)}`, 5, 10 * 60_000)) {
    res.status(429).json({ error: 'Too many requests' });
    return;
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    res.status(500).json({ error: 'Telegram is not configured' });
    return;
  }

  const text = [
    'Заявка на свою игру',
    '',
    `Повод: ${occasion}`,
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    ...(date ? [`Когда: ${date}`] : []),
    ...(guests ? [`Гостей: ${guests}`] : []),
  ].join('\n');

  const targets = String(chatId).split(',').map((x) => x.trim()).filter(Boolean);
  const results = await Promise.all(
    targets.map((id) =>
      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: id, text }),
      })
        .then((r) => r.ok)
        .catch(() => false)
    )
  );

  if (!results.some(Boolean)) {
    res.status(502).json({ error: 'Telegram delivery failed' });
    return;
  }
  res.status(200).json({ ok: true });
}
