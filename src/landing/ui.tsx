import type { ReactNode } from 'react';

// Общая ширина и поля лендинга
export function Container({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto max-w-[1280px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

// Заголовок секции: без плашек над ним, слева, с необязательным пояснением
export function SectionHead({ title, lead }: { title: string; lead?: string }) {
  return (
    <div>
      <h2 className="font-display font-medium text-[32px] leading-[1.1] tracking-[-0.02em] sm:text-[40px] max-w-[18ch]">{title}</h2>
      {lead && <p className="mt-4 text-base leading-7 text-bar-text2 max-w-[28rem]">{lead}</p>}
    </div>
  );
}
