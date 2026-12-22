import { Container, SectionHead } from './ui';
import { PARTNERS, WINNER_PHOTOS } from './config';

// Что именно разыграют и кто это дарит, гостям не рассказываем: это сюрприз.
// Здесь только общие слова, лица победителей и отдельно партнёры.
export default function Prizes() {
  return (
    <section id="prizes" className="scroll-mt-16 py-24 sm:py-32 border-t border-bar-text/[0.08]">
      <Container>
        <SectionHead title="Что можно выиграть" lead="Сертификаты и подарки. Какие именно, узнаешь на игре." />
      </Container>

      {/* на телефоне и планшете лента листается пальцем, на десктопе все фото в ряд */}
      <ul className="mx-auto mt-10 flex max-w-[1280px] gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-5 px-5 no-scrollbar sm:scroll-px-8 sm:px-8 lg:mt-12 lg:grid lg:grid-cols-5">
        {WINNER_PHOTOS.map((p) => (
          <li key={p.photo} className="w-[72vw] max-w-[320px] shrink-0 snap-start lg:w-auto lg:max-w-none">
            <img
              src={`/prizes/${p.photo}.webp`}
              alt={p.alt}
              width={800}
              height={1000}
              loading="lazy"
              decoding="async"
              className="block w-full aspect-[4/5] rounded-[12px] object-cover bg-bar-card"
            />
          </li>
        ))}
      </ul>

      <Container className="mt-16 lg:mt-20">
        <div className="rounded-[16px] border border-bar-text/[0.08] bg-bar-card p-6 sm:p-10">
          <h3 className="font-display text-2xl font-medium leading-8 tracking-[-0.01em]">Наши партнёры</h3>
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
            {PARTNERS.map((p) => (
              <li key={p.handle} className="border-t border-bar-text/[0.08]">
                <a
                  href={`https://instagram.com/${p.handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block py-5"
                >
                  <span className="text-lg font-medium leading-7 text-bar-text underline decoration-transparent underline-offset-4 transition-colors duration-150 group-hover:decoration-bar-mark">
                    {p.name}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-bar-text2">{p.kind}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
