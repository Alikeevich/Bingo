import { useEffect, useState } from 'react';
import SignupModal from '../landing/SignupModal';
import EventsSection, { EventItem } from '../landing/EventsSection';
import { Nav, Hero } from '../landing/Hero';
import Footer from '../landing/Footer';
import PrivateGame from '../landing/PrivateGame';
import { useEvents } from '../landing/useEvents';
import { Container, SectionHead } from '../landing/ui';
import { CONTACTS, PARTNERS } from '../landing/config';

export default function Landing() {
  const { events, error } = useEvents();
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [stickyCta, setStickyCta] = useState(false);
  // Прячем, пока на экране расписание (там у каждой даты своя кнопка) или форма своей игры
  useEffect(() => {
    const onScreen = (id: string) => {
      const r = document.getElementById(id)?.getBoundingClientRect();
      return !!r && r.top < window.innerHeight && r.bottom > 0;
    };
    const onScroll = () => {
      setStickyCta(window.scrollY > window.innerHeight * 0.9 && !onScreen('events') && !onScreen('private'));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-bar-bg text-bar-text font-sans overflow-x-hidden selection:bg-lime selection:text-bar-deep">
      <Nav />
      <Hero next={events?.[0] ?? null} onPick={setSelectedEvent} />
      <EventsSection events={events} error={error} onPick={setSelectedEvent} />
      <HowItGoes />
      <Prizes />
      <Faq />
      <PrivateGame />
      <InstagramPreview />
      <Footer />

      {/* липкая кнопка записи на телефоне: появляется, когда кнопка в первом экране уже ушла вверх */}
      <div
        className={`sm:hidden fixed bottom-0 inset-x-0 z-50 p-3 bg-gradient-to-t from-bar-bg via-bar-bg/95 to-transparent transition-[opacity,transform] duration-300 ${
          stickyCta ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <a
          href="#events"
          className="flex h-12 items-center justify-center w-full rounded-[10px] bg-lime text-base font-medium text-bar-deep active:scale-[0.98] transition-[background-color,transform] duration-150"
        >
          Записаться на игру
        </a>
      </div>

      {selectedEvent && (
        <SignupModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
}

/* ---------- Как проходит вечер ---------- */
// Условия победы — те же, что ведущий выбирает для тура в пульте
type Pattern = (r: number, c: number) => boolean;
const CONDITIONS: { label: string; marked: Pattern }[] = [
  { label: 'Одна линия', marked: (r) => r === 2 },
  { label: 'Две линии', marked: (r, c) => r === 0 || c === 1 },
  { label: 'Три линии', marked: (r, c) => r === 4 || c === 3 || r === c },
  { label: 'Вся карточка', marked: () => true },
];

function MiniCard({ marked }: { marked: Pattern }) {
  return (
    <div className="grid grid-cols-5 gap-[3px] w-[82px]" aria-hidden="true">
      {Array.from({ length: 25 }, (_, i) => {
        const r = Math.floor(i / 5);
        const c = i % 5;
        const free = r === 2 && c === 2;
        return (
          <span
            key={i}
            className={`aspect-square rounded-[2px] ${marked(r, c) ? 'bg-lime' : free ? 'bg-lime/30' : 'bg-bar-raised'}`}
          />
        );
      })}
    </div>
  );
}

function HowItGoes() {
  return (
    <section id="how" className="scroll-mt-16 py-24 sm:py-32 border-t border-bar-text/[0.08]">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <SectionHead title="Как проходит вечер" lead="Около двух часов, 4–5 туров. Перед каждым туром раздаём новые карточки." />
        </div>
        <div className="lg:col-span-8">
          <div className="grid gap-6 sm:grid-cols-2 text-base leading-7 text-bar-text2">
            <p>
              <span className="text-bar-text font-medium">Карточка 5×5.</span> 24 песни и свободная клетка в
              центре. На карточке написаны исполнители или названия, у соседей они другие.
            </p>
            <p>
              <span className="text-bar-text font-medium">Тур.</span> Ведущий ставит треки по одному. Узнал песню со
              своей карточки, отмечай. Выполнил условие тура, кричи «бинго»: ведущий сверит карточку, и приз твой.
            </p>
          </div>

          <h3 className="mt-12 text-sm text-bar-muted">У каждого тура своё условие победы</h3>
          <ul className="mt-4 grid grid-cols-2 sm:grid-cols-4 border-t border-bar-text/[0.08]">
            {CONDITIONS.map((c) => (
              <li key={c.label} className="py-6 pr-4 border-b border-bar-text/[0.08]">
                <MiniCard marked={c.marked} />
                <p className="mt-4 text-base font-medium text-bar-text">{c.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

/* ---------- Призы ---------- */
function Prizes() {
  return (
    <section className="py-24 sm:py-32 border-t border-bar-text/[0.08]">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <SectionHead title="Что можно выиграть" lead="Сертификаты партнёров. Их разыгрываем на играх, а дарят они." />
        </div>
        <ul className="lg:col-span-8 grid sm:grid-cols-2 sm:gap-x-8 border-t border-bar-text/[0.08] sm:border-t-0">
          {PARTNERS.map((p) => (
            <li key={p.handle} className="sm:border-t border-bar-text/[0.08]">
              <a
                href={`https://instagram.com/${p.handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group block py-4 border-b sm:border-b-0 border-bar-text/[0.08]"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-medium text-bar-text">{p.name}</span>
                  <span className="font-mono text-xs text-bar-muted group-hover:text-bar-text transition-colors duration-150">@{p.handle}</span>
                </span>
                <span className="mt-1 block text-sm leading-6 text-bar-text2">{p.description}</span>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ---------- Вопросы ---------- */
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Можно прийти одному или вдвоём?',
    a: 'Да. Подсадим за стол к другим гостям, карточка у каждого всё равно своя.',
  },
  {
    q: 'Нужно знать все песни?',
    a: 'Нет. На карточке уже написаны исполнители или названия, остаётся узнать трек, когда он играет. Компанией узнавать проще.',
  },
  {
    q: 'Какая музыка?',
    a: 'Русская и казахская поп-музыка, зарубежные хиты и тематические туры.',
  },
  {
    q: 'Сколько стоит?',
    a: 'Цена указана у каждой даты в расписании, за одного человека.',
  },
  {
    q: 'Есть ограничение по возрасту?',
    a: 'Да, игры для гостей от 18 лет.',
  },
  {
    q: 'Как занять стол на компанию?',
    a: 'Запишись на дату и укажи, сколько вас будет. Места за компанией придержим.',
  },
];

function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 py-24 sm:py-32 border-t border-bar-text/[0.08]">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <SectionHead title="Вопросы перед первой игрой" />
        </div>
        <div className="lg:col-span-8 border-t border-bar-text/[0.08]">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-bar-text/[0.08]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-medium text-bar-text [&::-webkit-details-marker]:hidden">
                {f.q}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-bar-muted transition-transform duration-200 group-open:rotate-45"
                >
                  <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </summary>
              <p className="pb-6 pr-10 text-base leading-7 text-bar-text2 max-w-[40rem]">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------- Instagram: реальные посты через виджет behold.so ---------- */
const BEHOLD_FEED_ID = 'GzEUPHsYPSduDQncGK09';

function InstagramPreview() {
  const igUrl = `https://instagram.com/${CONTACTS.instagram}`;

  // Скрипт behold.so грузим ровно один раз и только на главной,
  // чтобы не тащить виджет на /app и /login.
  useEffect(() => {
    const ID = 'behold-widget-script';
    if (document.getElementById(ID)) return;
    const s = document.createElement('script');
    s.id = ID;
    s.type = 'module';
    s.src = 'https://w.behold.so/widget.js';
    document.head.appendChild(s);
  }, []);

  return (
    <section className="py-24 sm:py-32 border-t border-bar-text/[0.08]">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <SectionHead title="Фото с игр" lead="Анонсы новых дат и фото с игр выкладываем в Instagram." />
          <a
            href={igUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex h-10 items-center rounded-[10px] bg-bar-raised border border-bar-text/[0.08] px-4 text-[15px] font-medium text-bar-text hover:bg-[#2e2b27] transition-colors duration-150"
          >
            @{CONTACTS.instagram}
          </a>
        </div>
        <div className="lg:col-span-8">
          <behold-widget feed-id={BEHOLD_FEED_ID}></behold-widget>
        </div>
      </Container>
    </section>
  );
}
