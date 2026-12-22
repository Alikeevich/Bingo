import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { Container } from './ui';
import { CONTACTS, OWNER_TELEGRAM } from './config';
import { useTheme } from './theme';

const LINK = 'hover:text-bar-text transition-colors duration-150';

export default function Footer() {
  const { theme } = useTheme();
  return (
    <footer className="border-t border-bar-text/[0.08] pb-24 sm:pb-0">
      <Container className="py-12 grid gap-10 sm:grid-cols-2">
        <div>
          <Logo className="h-10 w-auto" onLight={theme === 'light'} />
          <p className="mt-4 text-sm leading-6 text-bar-text2 max-w-xs">
            Музыкальное бинго в барах. {CONTACTS.city}
          </p>
        </div>
        <div className="sm:text-right text-sm leading-6 text-bar-text2 space-y-1">
          <p>
            <a href={`https://t.me/${OWNER_TELEGRAM}`} target="_blank" rel="noopener noreferrer" className={LINK}>
              Telegram @{OWNER_TELEGRAM}
            </a>
          </p>
          <p>
            <a href={`https://instagram.com/${CONTACTS.instagram}`} target="_blank" rel="noopener noreferrer" className={LINK}>
              Instagram @{CONTACTS.instagram}
            </a>
          </p>
          <p className="tabular-nums">{CONTACTS.phone}</p>
        </div>
      </Container>
      <Container className="py-6 border-t border-bar-text/[0.08] flex items-center justify-between gap-6 text-xs text-bar-muted">
        <span>© {new Date().getFullYear()} MuzBingo</span>
        <span className="flex gap-6">
          <Link to="/franchise" className={LINK}>Франшиза</Link>
          <Link to="/app" className={LINK}>Вход для ведущего</Link>
        </span>
      </Container>
    </footer>
  );
}
