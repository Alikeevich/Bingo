import { useEffect, useState } from 'react';
import { cityOf, formatPrice, type EventItem } from './EventsSection';
import { inputCls, labelCls } from './fields';

const TZ = 'Asia/Almaty';

function formatEventDate(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString('ru-RU', {
    timeZone: TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  });
  const time = d.toLocaleTimeString('ru-RU', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${date}, ${time}`;
}

export default function SignupModal({
  event,
  onClose,
}: {
  event: EventItem;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+7 ');
  const [people, setPeople] = useState('2');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Введи имя');
      return;
    }
    const digits = phone.replace(/\D/g, '').length;
    if (digits < 11) {
      setError('Нужен полный номер, 11 цифр');
      return;
    }
    setError('');
    setStatus('sending');
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: event.id,
          name: name.trim(),
          phone: phone.trim(),
          people_count: Math.max(1, Number(people) || 1),
        }),
      });
      if (!res.ok) throw new Error('bad');
      setStatus('sent');
    } catch {
      setStatus('idle');
      setError('Не удалось отправить. Попробуй ещё раз.');
    }
  };

  const dateLabel = formatEventDate(event.starts_at);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      <button
        aria-label="Закрыть"
        onClick={onClose}
        className="absolute inset-0 bg-black/70"
      />
      <div className="relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto no-scrollbar bg-bar-card text-bar-text border-t sm:border border-bar-text/[0.08] rounded-t-[16px] sm:rounded-[16px] p-6 sm:p-8 rise">
        <button
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-[8px] text-bar-muted hover:bg-bar-raised hover:text-bar-text transition-colors duration-150"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        {status === 'sent' ? (
          <div className="py-4">
            <h3 className="font-display font-medium text-2xl leading-8 pr-10">Записали, ждём вас</h3>
            <p className="mt-4 text-base leading-7 text-bar-text2">
              <span className="text-bar-text">{dateLabel}</span>, {cityOf(event)}{event.venue ? <>, {event.venue}</> : null}.
              Если что-то изменится, позвоним.
            </p>
            <button
              onClick={onClose}
              className="mt-8 inline-flex h-12 items-center rounded-[10px] bg-bar-raised border border-bar-text/[0.08] px-6 text-base font-medium text-bar-text hover:bg-[#2e2b27] transition-colors duration-150"
            >
              Закрыть
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8 pr-10">
              <p className="text-sm text-bar-text2">Запись на игру</p>
              <h3 className="mt-2 font-display font-medium text-2xl leading-8">{dateLabel}</h3>
              <p className="mt-2 text-sm text-bar-text2">
                {cityOf(event)}{event.venue ? `, ${event.venue}` : ''}
                {formatPrice(event.price) ? `. ${formatPrice(event.price)} с человека` : ''}
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <div>
                <label className={labelCls}>Имя</label>
                <input
                  className={inputCls}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Имя"
                />
              </div>
              <div>
                <label className={labelCls}>Телефон</label>
                <input
                  className={inputCls}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 ___ ___ __ __"
                  inputMode="tel"
                />
              </div>
              <div>
                <label className={labelCls}>Сколько вас будет</label>
                <input
                  className={inputCls}
                  value={people}
                  onChange={(e) => setPeople(e.target.value.replace(/\D/g, '').slice(0, 2))}
                  placeholder="напр. 4"
                  inputMode="numeric"
                />
              </div>

              {error && <p className="text-[#e5484d] text-sm">{error}</p>}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full h-12 rounded-[10px] bg-lime text-base font-medium text-bar-deep hover:bg-[#d4ff63] active:scale-[0.98] transition-[background-color,transform] duration-150 disabled:opacity-60"
              >
                {status === 'sending' ? 'Записываем' : 'Записаться'}
              </button>
              <p className="text-xs leading-5 text-bar-muted">
                Нажимая, ты соглашаешься, что мы свяжемся по указанному телефону
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
