import { useMemo, useState } from 'react';
import { CONTACTS } from './config';
import { Container, SectionHead } from './ui';

const TZ = 'Asia/Almaty';

export type EventItem = {
  id: number;
  starts_at: string;
  venue: string | null;
  city?: string | null;
  price?: number | null;
};

// 5000 → «5 000 ₸». Пусто, если цена не задана.
export const formatPrice = (p?: number | null) =>
  typeof p === 'number' && p > 0 ? `${p.toLocaleString('ru-RU')} ₸` : '';

export const DEFAULT_CITY = 'Астана';
export const cityOf = (e: EventItem) => (e.city || DEFAULT_CITY).trim();
const CITY_KEY = 'muzbingo_city';

export function partsOf(iso: string) {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString('ru-RU', { timeZone: TZ, day: 'numeric' }),
    month: d.toLocaleDateString('ru-RU', { timeZone: TZ, day: 'numeric', month: 'long' }).replace(/^\d+\s*/, ''),
    weekday: d.toLocaleDateString('ru-RU', { timeZone: TZ, weekday: 'long' }),
    time: d.toLocaleTimeString('ru-RU', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }),
  };
}

export default function EventsSection({
  events,
  error,
  onPick,
}: {
  events: EventItem[] | null;
  error: boolean;
  onPick: (e: EventItem) => void;
}) {
  // Выбранный город запоминаем — гость из Экибастуза не должен каждый раз переключать
  const [city, setCity] = useState<string>(() => {
    try { return localStorage.getItem(CITY_KEY) || 'all'; } catch { return 'all'; }
  });
  const pickCity = (c: string) => {
    setCity(c);
    try { localStorage.setItem(CITY_KEY, c); } catch { /* приватный режим */ }
  };

  // Города берём из самих игр — новый город появится на сайте, как только его добавят в боте
  const cities = useMemo(() => {
    const set = new Set((events || []).map(cityOf));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ru'));
  }, [events]);
  const multiCity = cities.length > 1;
  // Если сохранённого города больше нет в расписании — показываем все
  const activeCity = city !== 'all' && cities.includes(city) ? city : 'all';
  const shown = (events || []).filter((e) => activeCity === 'all' || cityOf(e) === activeCity);

  return (
    <section id="events" className="scroll-mt-16 py-24 sm:py-32 border-t border-bar-text/[0.08]">
      <Container>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <SectionHead title="Ближайшие игры" lead="Выбери дату, мы запишем и придержим места за вашей компанией." />

          {multiCity && (
            <div className="inline-flex self-start sm:self-auto rounded-[10px] bg-bar-card border border-bar-text/[0.08] p-1">
              {['all', ...cities].map((c) => (
                <button
                  key={c}
                  onClick={() => pickCity(c)}
                  className={`h-8 rounded-[6px] px-3 text-sm font-medium transition-colors duration-150 ${
                    activeCity === c ? 'bg-bar-raised text-bar-text shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]' : 'text-bar-text2 hover:text-bar-text'
                  }`}
                >
                  {c === 'all' ? 'Все города' : c}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-12">
          {events === null && !error && <p className="text-bar-text2">Загружаем расписание</p>}

          {error && <p className="text-bar-text2">Не удалось загрузить расписание. Обнови страницу.</p>}

          {events && events.length === 0 && <EmptyState />}

          {events && events.length > 0 && (
            <ul className="border-t border-bar-text/[0.08]">
              {shown.map((ev, i) => (
                <EventRow key={ev.id} event={ev} showCity={multiCity} nearest={i === 0} onPick={() => onPick(ev)} />
              ))}
            </ul>
          )}
        </div>
      </Container>
    </section>
  );
}

function EventRow({
  event,
  showCity,
  nearest,
  onPick,
}: {
  event: EventItem;
  showCity: boolean;
  nearest: boolean;
  onPick: () => void;
}) {
  const p = partsOf(event.starts_at);
  const price = formatPrice(event.price);
  const place = [showCity ? cityOf(event) : '', event.venue || ''].filter(Boolean).join(', ');
  return (
    <li className="grid grid-cols-[72px_1fr] sm:grid-cols-[96px_1fr_auto_auto] items-center gap-x-6 gap-y-4 py-6 border-b border-bar-text/[0.08]">
      <div className="font-display font-medium leading-none">
        <span className="block text-[40px] tabular-nums">{p.day}</span>
        <span className="block mt-2 text-sm text-bar-text2">{p.month}</span>
      </div>
      <div>
        <p className="text-base font-medium capitalize">{p.weekday}, <span className="tabular-nums">{p.time}</span></p>
        {place && <p className="mt-1 text-sm text-bar-text2">{place}</p>}
      </div>
      {price ? (
        <p className="col-start-2 sm:col-start-auto text-sm text-bar-text2">
          <span className="text-base font-medium text-bar-text tabular-nums">{price}</span> с человека
        </p>
      ) : (
        <span className="hidden sm:block" />
      )}
      <button
        onClick={onPick}
        className={`col-start-2 sm:col-start-auto justify-self-start sm:justify-self-end inline-flex h-10 items-center rounded-[10px] px-5 text-[15px] font-medium active:scale-[0.98] transition-[background-color,transform] duration-150 ${
          nearest
            ? 'bg-lime text-bar-deep hover:bg-[#d4ff63]'
            : 'bg-bar-raised border border-bar-text/[0.08] text-bar-text hover:bg-[#2e2b27]'
        }`}
      >
        Записаться
      </button>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="border-y border-bar-text/[0.08] py-10 sm:flex sm:items-center sm:justify-between gap-8">
      <div>
        <p className="font-display font-medium text-xl">Новые даты скоро</p>
        <p className="mt-2 text-base leading-7 text-bar-text2 max-w-[30rem]">
          Первыми анонсируем игры в Instagram. Подпишись, чтобы не пропустить запись.
        </p>
      </div>
      <a
        href={`https://instagram.com/${CONTACTS.instagram}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 sm:mt-0 inline-flex h-10 shrink-0 items-center rounded-[10px] bg-bar-raised border border-bar-text/[0.08] px-4 text-[15px] font-medium text-bar-text hover:bg-[#2e2b27] transition-colors duration-150"
      >
        @{CONTACTS.instagram}
      </a>
    </div>
  );
}
