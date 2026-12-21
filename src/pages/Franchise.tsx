import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Nav } from '../landing/Hero';
import Footer from '../landing/Footer';
import { Container } from '../landing/ui';
import { OWNER_TELEGRAM } from '../landing/config';

const KIT = ['Сценарий игры и правила', 'База песен для туров', 'Пульт ведущего', 'Материалы для соцсетей', 'Поддержка на старте'];

// Отдельная страница для тех, кто хочет запустить MuzBingo в своём городе
export default function Franchise() {
  useEffect(() => {
    const prev = document.title;
    document.title = 'Франшиза MuzBingo — музыкальное бинго в твоём городе';
    window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <div className="min-h-screen bg-bar-bg text-bar-text font-sans overflow-x-hidden selection:bg-lime selection:text-bar-deep">
      <Nav />

      <section className="pt-20 pb-24 sm:pt-28 sm:pb-32">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <h1 className="rise font-display font-medium text-[40px] leading-[1.06] tracking-[-0.02em] sm:text-[52px] max-w-[14ch]">
              Открой MuzBingo в своём городе
            </h1>
            <p className="rise mt-6 text-lg leading-7 text-bar-text2 max-w-[32rem]" style={{ animationDelay: '60ms' }}>
              Формат уже идёт в барах Астаны и Экибастуза. Регистрируйся, мы свяжемся, обсудим город и откроем
              доступ к пульту ведущего.
            </p>
            <div className="rise mt-10 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ animationDelay: '120ms' }}>
              <Link
                to="/register"
                className="inline-flex h-12 items-center rounded-[10px] bg-lime px-6 text-base font-medium text-bar-deep hover:bg-[#d4ff63] active:scale-[0.98] transition-[background-color,transform] duration-150"
              >
                Зарегистрироваться
              </Link>
              <a
                href={`https://t.me/${OWNER_TELEGRAM}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-medium text-bar-text2 hover:text-bar-text transition-colors duration-150 underline decoration-bar-text/25 underline-offset-4"
              >
                Задать вопрос в Telegram
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <h2 className="text-sm text-bar-muted">Что получаешь</h2>
            <ul className="mt-4 border-t border-bar-text/[0.08]">
              {KIT.map((k) => (
                <li key={k} className="py-4 border-b border-bar-text/[0.08] text-bar-text">{k}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm leading-6 text-bar-text2 max-w-[28rem]">
              В пульте собираются туры из плейлистов, задаются условия победы, а карточки для гостей печатаются в PDF.
            </p>
          </div>
        </Container>
      </section>

      <Footer />
    </div>
  );
}
