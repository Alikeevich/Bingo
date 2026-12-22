import { useState } from 'react';
import { Container, SectionHead } from './ui';
import { inputCls, labelCls } from './fields';

const OCCASIONS = ['Корпоратив', 'День рождения', 'Другое'] as const;

// Заявка на закрытую игру: уходит владельцу в Telegram через /api/private-game
export default function PrivateGame() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+7 ');
  const [occasion, setOccasion] = useState<string>(OCCASIONS[0]);
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState('');
  const [website, setWebsite] = useState(''); // ловушка для ботов, человек это поле не видит
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Введи имя');
    if (phone.replace(/\D/g, '').length < 11) return setError('Нужен полный номер, 11 цифр');
    setError('');
    setStatus('sending');
    try {
      const res = await fetch('/api/private-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), occasion, date: date.trim(), guests, website }),
      });
      if (!res.ok) throw new Error('bad');
      setStatus('sent');
    } catch {
      setStatus('idle');
      setError('Не удалось отправить. Попробуй ещё раз или напиши нам в Telegram.');
    }
  };

  return (
    <section id="private" className="scroll-mt-16 py-24 sm:py-32 border-t border-bar-text/[0.08]">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <SectionHead
            title="Своя игра для компании"
            lead="Проводим MuzBingo на корпоративах, днях рождения и закрытых вечеринках. Оставь заявку, мы свяжемся и обсудим дату, место и формат."
          />
        </div>

        <div className="lg:col-span-6 lg:col-start-7 rounded-[16px] bg-bar-card border border-bar-text/[0.08] p-6 sm:p-8">
          {status === 'sent' ? (
            <div className="py-2">
              <h3 className="font-display font-medium text-2xl leading-8">Заявка у нас</h3>
              <p className="mt-4 text-base leading-7 text-bar-text2">
                Позвоним или напишем на {phone.trim()}, чтобы обсудить детали.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div>
                <span className={labelCls}>Повод</span>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Повод">
                  {OCCASIONS.map((o) => (
                    <button
                      type="button"
                      key={o}
                      role="radio"
                      aria-checked={occasion === o}
                      onClick={() => setOccasion(o)}
                      className={`h-10 rounded-[10px] border px-4 text-[15px] font-medium transition-colors duration-150 ${
                        occasion === o
                          ? 'bg-bar-text text-bar-deep border-bar-text'
                          : 'bg-bar-raised text-bar-text2 border-bar-text/[0.08] hover:text-bar-text'
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="pg-name" className={labelCls}>Имя</label>
                  <input id="pg-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Имя" autoComplete="name" />
                </div>
                <div>
                  <label htmlFor="pg-phone" className={labelCls}>Телефон</label>
                  <input id="pg-phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+7 ___ ___ __ __" inputMode="tel" autoComplete="tel" />
                </div>
                <div>
                  <label htmlFor="pg-date" className={labelCls}>Когда</label>
                  <input id="pg-date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value.slice(0, 60))} placeholder="напр. 14 февраля" />
                </div>
                <div>
                  <label htmlFor="pg-guests" className={labelCls}>Сколько гостей</label>
                  <input
                    id="pg-guests"
                    className={inputCls}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="напр. 30"
                    inputMode="numeric"
                  />
                </div>
              </div>
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              {error && <p className="text-[#e5484d] text-sm">{error}</p>}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full h-12 rounded-[10px] bg-bar-text text-base font-medium text-bar-deep hover:bg-bar-strong active:scale-[0.98] transition-[background-color,transform] duration-150 disabled:opacity-60"
              >
                {status === 'sending' ? 'Отправляем' : 'Оставить заявку'}
              </button>
            </form>
          )}
        </div>
      </Container>
    </section>
  );
}
