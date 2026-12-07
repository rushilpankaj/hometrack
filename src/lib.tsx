import type { ReactNode } from 'react';
import { COMMISSION, VAT, type Property } from './data';

export const mt = (v: number | null | undefined) =>
  v == null ? '—' : String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' MT';

export const split = (rent: number) => {
  const commission = rent * COMMISSION;
  const vat = commission * VAT;
  return { commission, vat, net: rent - commission - vat };
};

const paths: Record<string, string> = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  bld: '<path d="M4 21V5l8-3v19M12 8h8v13M8 8h.01M8 12h.01M8 16h.01M16 12h.01M16 16h.01M2 21h20"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>',
  rec: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4"/>',
  wr: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-4-4 8-8zM3 21l6-6"/>',
  clip: '<path d="M9 3h6v3H9zM6 5h3M15 5h3v16H6V5M9 12l2 2 4-4"/>',
  file: '<path d="M14 2H6v20h12V6zM14 2v4h4M9 13h6M9 17h6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>',
  out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
};
export const Icon = ({ name, size = 20 }: { name: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.8}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] ?? '' }} />
);

export const Logo = ({ size = 30 }: { size?: number }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="#c4553a" />
    <path d="M8 16l8-6.5 8 6.5v8H8z" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M12.5 19l2.5 2.5 4.5-5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const OK = ['Pago', 'Paga', 'Transferido', 'Concluída', 'Conforme', 'Prestador aprovado'];
export const Badge = ({ children, kind }: { children: ReactNode; kind?: 'ok' | 'warn' | 'info' | 'acc' }) => {
  const k = kind ?? (OK.includes(String(children)) ? 'ok' : children === 'Agendada' || children === 'Ocupado' ? 'info' : 'warn');
  return <span className={`badge b-${k}`}>{children}</span>;
};
export const OCC_NAMES = ['Aberta', 'Em andamento', 'Concluída'] as const;
export const OCC_KIND = ['warn', 'info', 'ok'] as const;

export const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div><span className="sm mut">{label}</span><b>{children}</b></div>
);

export function House({ p, h = 130 }: { p: Property; h?: number }) {
  const gid = `g-${p.id}-${h}`;
  return (
    <svg viewBox={`0 0 400 ${h}`} preserveAspectRatio="xMidYMid slice" width="100%" height={h} aria-hidden="true">
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={p.c1} stopOpacity=".25" /><stop offset="1" stopColor={p.c1} stopOpacity=".08" />
      </linearGradient></defs>
      <rect width="400" height={h} fill={`url(#${gid})`} />
      <circle cx="330" cy="34" r="16" fill={p.c1} opacity=".35" />
      <rect x="40" y={h - 14} width="320" height="14" fill={p.c2} opacity=".15" />
      {p.id === 'coop' ? (
        <>
          <path d={`M120 ${h - 14}V70l80-40 80 40v${h - 84}z`} fill={p.c2} />
          <rect x="185" y={h - 50} width="30" height="36" fill={p.c1} />
          <rect x="140" y="80" width="26" height="22" fill="#f7f2ee" /><rect x="234" y="80" width="26" height="22" fill="#f7f2ee" />
        </>
      ) : (
        <>
          <rect x="140" y="20" width="120" height={h - 34} fill={p.c2} />
          {[0, 1, 2, 3].flatMap(r => [0, 1, 2].map(c => (
            <rect key={`${r}${c}`} x={154 + c * 36} y={32 + r * 22} width="22" height="13" fill="#f7f2ee" opacity={(r + c) % 3 ? 0.9 : 0.5} />
          )))}
          <rect x="90" y="60" width="50" height={h - 74} fill={p.c2} opacity=".6" />
        </>
      )}
    </svg>
  );
}

export function Room({ k }: { k: 0 | 1 | 2 }) {
  const bg = ['#e9dfd5', '#d9cdbf', '#cfe0ea'][k];
  return (
    <svg viewBox="0 0 160 110" aria-hidden="true">
      <rect width="160" height="110" fill={bg} /><rect y="80" width="160" height="30" fill="#b9a693" />
      {k === 0 && <><rect x="20" y="58" width="80" height="24" fill="#8c9aa8" /><rect x="104" y="20" width="40" height="34" fill="#f4f8fb" stroke="#6b645f" /><path d="M144 24c6 10 2 22 6 30" stroke="#7a5c3c" strokeWidth="4" fill="none" opacity=".6" /></>}
      {k === 1 && <><rect x="30" y="18" width="50" height="62" fill="#a77b56" /><circle cx="72" cy="50" r="3" fill="#f7d36b" /><rect x="100" y="34" width="40" height="30" fill="#f4f8fb" stroke="#6b645f" /></>}
      {k === 2 && <><rect x="58" y="22" width="44" height="58" fill="#fff" stroke="#6b645f" /><rect x="18" y="30" width="28" height="18" rx="3" fill="#f4f8fb" stroke="#6b645f" /><path d="M80 60v20" stroke="#2f5d8a" strokeWidth="3" /></>}
      <text x="8" y="104" fontSize="10" fill="#1f2d3d" fontFamily="sans-serif">{['Cozinha', 'Sala', 'Casa de banho'][k]}</text>
    </svg>
  );
}
