// POST /api/signup — записать человека на конкретную игру.
// Проверяет, что игра ещё не прошла, вставляет signup и уведомляет владельца в Telegram.
// Заменяет старую /api/booking.
import { createClient } from '@supabase/supabase-js';
import { cleanLine, clientIp, tooMany, validPhone } from './_guard.js';

type Payload = {
  event_id?: number | string;
  name?: string;
  phone?: string;
  people_count?: number | string;
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString('ru-RU', {
    timeZone: 'Asia/Almaty',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const supaUrl = process.env.VITE_SUPABASE_URL;
  // Используем service_role, чтобы обходить RLS: anon не имеет INSERT-привилегии
  // на signups, а добавлять SELECT-политику для anon небезопасно (видимость чужих записей).
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!supaUrl || !serviceKey) {
    res.status(500).json({ error: 'Supabase is not configured' });
    return;
  }

  let p: Payload = {};
  try {
    p = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  } catch {
    res.status(400).json({ error: 'Invalid JSON body' });
    return;
  }

  const eventId = Number(p.event_id);
  const name = cleanLine(p.name, 80);
  const phone = cleanLine(p.phone, 32);
  const people = Math.max(1, Math.min(50, Math.floor(Number(p.people_count)) || 1));

  if (!Number.isSafeInteger(eventId) || eventId <= 0 || !name || !phone) {
    res.status(400).json({ error: 'event_id, name and phone are required' });
    return;
  }
  if (!validPhone(phone)) {
    res.status(400).json({ error: 'phone must contain 11 to 15 digits' });
    return;
  }
  // Лимит с запасом: гости за одним столом сидят в одном Wi-Fi бара
  if (tooMany(`signup:${clientIp(req)}`, 15, 10 * 60_000)) {
    res.status(429).json({ error: 'Too many requests' });
    return;
  }

  const supabase = createClient(supaUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Проверяем, что игра существует и ещё не прошла
  let { data: ev, error: evErr } = await supabase
    .from('events')
    .select('id, starts_at, venue, city, price')
    .eq('id', eventId)
    .maybeSingle();
  if (evErr && /city|price/i.test(evErr.message)) {
    ({ data: ev, error: evErr } = await supabase
      .from('events')
      .select('id, starts_at, venue')
      .eq('id', eventId)
      .maybeSingle() as any);
  }
  if (evErr || !ev) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }
  if (new Date(ev.starts_at).getTime() < Date.now()) {
    res.status(400).json({ error: 'Event already started' });
    return;
  }

  const { data: signup, error: signupErr } = await supabase
    .from('signups')
    .insert({ event_id: eventId, name, phone, people_count: people })
    .select('id')
    .single();
  if (signupErr || !signup) {
    console.error('[signup]', signupErr?.message);
    res.status(500).json({ error: 'Insert failed' });
    return;
  }

  // Уведомляем владельца в Telegram (не критично, если упадёт)
  if (botToken && chatId) {
    const text = [
      'Новая запись на игру',
      '',
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Гостей: ${people}`,
      ...(typeof (ev as any).price === "number" && (ev as any).price > 0
        ? [`Сумма: ${((ev as any).price * people).toLocaleString("ru-RU")} ₸ (${people} × ${(ev as any).price.toLocaleString("ru-RU")} ₸)`]
        : []),
      `Город: ${(ev as any).city || 'Астана'}`,
      `Игра: ${fmtDate(ev.starts_at)}${ev.venue ? ' · ' + ev.venue : ''}`,
      '',
      `Удалить запись: /delsignup ${signup.id}`,
    ].join('\n');
    // Записи получают все админы из вайтлиста (id через запятую)
    const targets = String(chatId).split(',').map((x) => x.trim()).filter(Boolean);
    await Promise.all(targets.map((id) =>
      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: id, text }),
      }).catch(() => { /* запись уже создана — уведомление не критично */ })
    ));
  }

  res.status(200).json({ ok: true, signup_id: signup.id });
}
