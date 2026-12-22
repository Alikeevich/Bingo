import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { cityOf, partsOf, type EventItem } from './EventsSection';
import { ThemeToggle, useTheme } from './theme';

/* ---------- Nav ---------- */
// Ссылки через «/#...»: на главной это просто прокрутка, со страницы франшизы ведут обратно на главную
const NAV_LINK = 'hover:text-bar-text transition-colors duration-150';

export function Nav() {
  const { theme } = useTheme();
  return (
    <header className="sticky top-0 z-40 bg-bar-deep/90 border-b border-bar-text/[0.08]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 h-16 flex items-center justify-between">
        <a href="/#top" className="flex items-center">
          <Logo className="h-8 w-auto" onLight={theme === 'light'} />
        </a>
        <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium text-bar-text2">
          <a href="/#events" className={NAV_LINK}>Расписание</a>
          <a href="/#how" className={NAV_LINK}>Как проходит</a>
          <a href="/#private" className={NAV_LINK}>Своя игра</a>
          <Link to="/franchise" className={NAV_LINK}>Франшиза</Link>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <a
            href="/#events"
            className="hidden sm:inline-flex h-9 items-center rounded-[10px] bg-lime px-4 text-[15px] font-medium text-onlime hover:bg-[#d4ff63] active:scale-[0.98] transition-[background-color,transform] duration-150"
          >
            Записаться
          </a>
        </div>
      </div>
    </header>
  );
}

/* ---------- Hero ---------- */
// Ролик с игры: 720×1280, без звука, ~3,4 МБ. Постер — его первый кадр, виден, пока видео грузится.
const HERO_VIDEO = '/hero/game.mp4';
const POSTER = '/hero/game-poster.jpg';

// Телефон: ролик на весь экран, текст на тёмном низу.
// Десктоп: текст слева, справа ролик до края экрана.
export function Hero({ next, onPick }: { next: EventItem | null; onPick: (e: EventItem) => void }) {
  return (
    <section id="top" className="relative">
      <div className="lg:grid lg:grid-cols-2 lg:min-h-[calc(100svh-64px)] lg:max-h-[920px]">
        <div className="relative h-[68svh] min-h-[460px] light:max-lg:h-[46svh] light:max-lg:min-h-[320px] lg:h-auto lg:min-h-0 lg:order-2 overflow-hidden bg-bar-deep">
          <HeroVideo />
          {/* низ кадра уходит в фон страницы: на телефоне там стоит заголовок */}
          <div className="absolute inset-0 bg-gradient-to-t from-bar-bg via-bar-bg/40 to-transparent lg:bg-gradient-to-r lg:from-bar-bg lg:via-bar-bg/40 lg:to-transparent lg:w-1/2 light:hidden" />
        </div>

        <div className="relative -mt-56 light:max-lg:mt-10 lg:mt-0 px-5 sm:px-8 pb-16 lg:pb-0 lg:pl-[max(2rem,calc((100vw-1280px)/2+2rem))] lg:pr-16 flex flex-col justify-center lg:order-1 lg:py-16">
          <h1 className="rise font-display font-medium text-bar-text text-[34px] min-[400px]:text-[38px] leading-[1.06] tracking-[-0.02em] sm:text-[52px] xl:text-[56px] xl:tracking-[-0.03em] max-w-[16ch] [text-wrap:balance]">
            Музыкальное бинго в барах Астаны и Экибастуза
          </h1>
          <p className="rise mt-6 max-w-[34rem] text-lg leading-7 text-bar-text2" style={{ animationDelay: '60ms' }}>
            Ведущий ставит трек, ты ищешь его на карточке. Закрыл линию, кричи «бинго» и забирай
            приз. Приходи компанией.
          </p>
          <div className="rise mt-10 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ animationDelay: '120ms' }}>
            <a
              href="/#events"
              className="inline-flex h-12 items-center rounded-[10px] bg-lime px-6 text-base font-medium text-onlime hover:bg-[#d4ff63] active:scale-[0.98] transition-[background-color,transform] duration-150"
            >
              Записаться на игру
            </a>
            <a href="/#how" className="text-base font-medium text-bar-text2 hover:text-bar-text transition-colors duration-150 underline decoration-bar-text/25 underline-offset-4">
              Как проходит вечер
            </a>
          </div>

          {next && <NextGame event={next} onPick={onPick} />}
        </div>
      </div>
    </section>
  );
}

// Ближайшая дата прямо на первом экране: нажал и сразу в окне записи
function NextGame({ event, onPick }: { event: EventItem; onPick: (e: EventItem) => void }) {
  const p = partsOf(event.starts_at);
  const place = [cityOf(event), event.venue].filter(Boolean).join(', ');
  return (
    <button
      onClick={() => onPick(event)}
      className="rise group mt-12 w-full max-w-[34rem] flex items-center justify-between gap-6 border-t border-bar-text/[0.08] pt-6 text-left"
      style={{ animationDelay: '180ms' }}
    >
      <span>
        <span className="block text-sm text-bar-muted">Ближайшая игра</span>
        <span className="mt-1 block text-base font-medium text-bar-text">
          <span className="capitalize">{p.weekday}</span>, {p.day} {p.month}, <span className="tabular-nums">{p.time}</span>
        </span>
        {place && <span className="mt-1 block text-sm text-bar-text2">{place}</span>}
      </span>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-bar-text/[0.08] text-bar-text2 group-hover:bg-bar-raised group-hover:text-bar-text transition-colors duration-150">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="sr-only">Записаться</span>
      </span>
    </button>
  );
}

function HeroVideo() {
  // Тем, кто просил меньше анимации или экономит трафик, ролик не крутим: видят постер
  const still =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true);
  return (
    <video
      className="absolute inset-0 h-full w-full object-cover hero-photo"
      src={still ? undefined : HERO_VIDEO}
      poster={POSTER}
      autoPlay={!still}
      muted
      loop
      playsInline
      disablePictureInPicture
      controlsList="nopictureinpicture nodownload"
      preload={still ? 'none' : 'auto'}
      aria-hidden="true"
    />
  );
}
