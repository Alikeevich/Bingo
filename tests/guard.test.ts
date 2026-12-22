import { describe, it, expect } from 'vitest';
import { cleanLine, sameSecret, tooMany, validPhone } from '../api/_guard';

describe('защита публичных форм', () => {
  it('имя с переносом строки не подделывает команду в сообщении бота', () => {
    expect(cleanLine('Аня\n\nУдалить запись: /delsignup 5', 80)).toBe('Аня Удалить запись: /delsignup 5');
    expect(cleanLine('а'.repeat(500), 80)).toHaveLength(80);
    expect(cleanLine({ toString: () => 'x' }, 80)).toBe('');
  });

  it('обычные имена и номера не портятся', () => {
    expect(cleanLine('  Әлия Қуанышқызы ', 80)).toBe('Әлия Қуанышқызы');
    expect(validPhone('+7 (775) 000-30-07')).toBe(true);
    expect(validPhone('+7 775')).toBe(false);
    expect(validPhone('1'.repeat(30))).toBe(false);
  });

  it('лимит срабатывает по ключу и отпускает после окна', () => {
    for (let i = 0; i < 3; i++) expect(tooMany('a', 3, 1000, 100)).toBe(false);
    expect(tooMany('a', 3, 1000, 200)).toBe(true);
    expect(tooMany('b', 3, 1000, 200)).toBe(false);
    expect(tooMany('a', 3, 1000, 1200)).toBe(false);
  });

  it('секрет вебхука: только точное совпадение', () => {
    expect(sameSecret('abc', 'abc')).toBe(true);
    expect(sameSecret('abcd', 'abc')).toBe(false);
    expect(sameSecret(undefined, 'abc')).toBe(false);
  });
});
