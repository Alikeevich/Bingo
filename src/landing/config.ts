// Заявки на бронь/франшизу уходят владельцу через Telegram-бота.
// Токен бота и chat_id владельца задаются в env-переменных (НЕ здесь, чтобы не палить токен на клиенте):
//   TELEGRAM_BOT_TOKEN — токен бота из BotFather
//   TELEGRAM_CHAT_ID   — chat_id владельца (написать боту /start, затем взять id из getUpdates)
// Локально — в .env.local, в проде — в Vercel → Settings → Environment Variables.

// ⚠️ ЗАПОЛНИ: публичный Telegram-контакт владельца для футера (БЕЗ @).
export const OWNER_TELEGRAM = 'kazheke_12';

// Контакты для футера (плейсхолдеры — поправь)
export const CONTACTS = {
  phone: '+7 (775) 000-30-07',
  instagram: 'muzbingo_astana',
  city: 'Астана · Экибастуз, Казахстан',
};

export type Partner = {
  name: string;
  handle: string; // Instagram username без @
  kind: string; // коротко, кто это
  description: string;
};

// Партнёры — призы / коллаборации на играх. Описания — короткие, можно править.
export const PARTNERS: Partner[] = [
  {
    name: 'Dr. Joys',
    handle: 'drjoysoriginal',
    kind: 'Бренд интимного здоровья',
    description: 'Бренд интимного здоровья и заботы о себе.',
  },
  {
    name: 'FitLab',
    handle: 'fitlabkz',
    kind: 'Женская фитнес-студия',
    description: 'Женская фитнес-студия — занятия для тех, кто заботится о теле.',
  },
  {
    name: 'CashPro',
    handle: 'cashpro.kz',
    kind: 'Подарочные сертификаты',
    description: 'Подарочные сертификаты и денежные подарки — современный способ дарить.',
  },
  {
    name: 'Drum Avenue',
    handle: 'drum_avenue_astana',
    kind: 'Школа игры на барабанах',
    description: 'Школа игры на барабанах — от первого ритма до сцены.',
  },
  {
    name: 'Sound Era',
    handle: 'sound_era_astana',
    kind: 'Студия вокала',
    description: 'Студия вокала — поставим голос и научим петь.',
  },
  {
    name: 'Victoria · psy',
    handle: 'victoria__psy',
    kind: 'Психолог-сексолог',
    description: 'Психолог-сексолог. Онлайн-сессии о близости, честности и внутреннем комфорте.',
  },
  {
    name: 'Photo Art',
    handle: 'photoartstudio.kz',
    kind: 'Фотостудия',
    description: 'Фотостудия в Астане: два зала, 3D-циклорама с тёплым полом и зал автопортрета.',
  },
  {
    name: 'Sky Cinema',
    handle: 'skycinema.astana',
    kind: 'Купольный кинотеатр',
    description: 'Купольный кинотеатр в Астане — LED-экран на 180° и полное погружение. ТРЦ «Сарыарка».',
  },
];

// Победители на фото с игр: public/prizes/<photo>.webp, 4:5
export const WINNER_PHOTOS = [
  { photo: 'photo-session', alt: 'Компания радуется выигрышу на игре MuzBingo' },
  { photo: 'free-game', alt: 'Гость с сертификатом MuzBingo' },
  { photo: 'vocal', alt: 'Гостья показывает выигранный сертификат' },
  { photo: 'cashpro', alt: 'Три гостьи с подарочным сертификатом' },
  { photo: 'drjoys', alt: 'Гостья с подарком' },
];
