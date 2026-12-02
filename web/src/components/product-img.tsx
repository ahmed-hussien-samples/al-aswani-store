import {useState} from 'react';
import {PHOTO_DIR} from '@/lib/data';
import type {Product} from '@/lib/types';

const BASE = import.meta.env.BASE_URL;

function art(kind: string, c: string) {
  const w = '#ffffff', d = '#0f172a';
  const m: Record<string, string> = {
    laptop: `<rect x="62" y="48" width="176" height="112" rx="10" fill="${d}"/><rect x="70" y="56" width="160" height="96" rx="4" fill="${c}"/><rect x="92" y="78" width="70" height="8" rx="4" fill="${w}" opacity=".9"/><rect x="92" y="94" width="110" height="6" rx="3" fill="${w}" opacity=".6"/><path d="M34 168h232l-14 18a10 10 0 0 1-8 4H56a10 10 0 0 1-8-4z" fill="#94a3b8"/><rect x="128" y="168" width="44" height="6" rx="3" fill="#64748b"/>`,
    desktop: `<rect x="40" y="40" width="104" height="124" rx="10" fill="${d}"/><circle cx="92" cy="76" r="18" fill="${c}"/><rect x="62" y="112" width="60" height="8" rx="4" fill="#475569"/><rect x="62" y="128" width="60" height="8" rx="4" fill="#475569"/><rect x="164" y="60" width="112" height="76" rx="8" fill="${d}"/><rect x="170" y="66" width="100" height="64" rx="3" fill="${c}"/><rect x="212" y="136" width="16" height="22" fill="#64748b"/><rect x="192" y="156" width="56" height="8" rx="4" fill="#94a3b8"/>`,
    printer: `<rect x="92" y="34" width="116" height="56" rx="4" fill="${w}"/><rect x="104" y="46" width="60" height="6" rx="3" fill="#94a3b8"/><rect x="104" y="60" width="80" height="6" rx="3" fill="#cbd5e1"/><rect x="50" y="86" width="200" height="74" rx="14" fill="${c}"/><rect x="76" y="132" width="148" height="46" rx="4" fill="${w}"/><rect x="88" y="144" width="90" height="6" rx="3" fill="#94a3b8"/><circle cx="222" cy="106" r="6" fill="${w}"/>`,
    mouse: `<rect x="108" y="40" width="84" height="124" rx="42" fill="${c}"/><rect x="148" y="52" width="4" height="40" fill="${w}" opacity=".7"/><rect x="143" y="66" width="14" height="22" rx="7" fill="${w}"/>`,
    keyboard: `<rect x="34" y="70" width="232" height="80" rx="12" fill="${d}"/>` + [0, 1, 2].map((r) => [...Array(10)].map((_, i) => `<rect x="${46 + i * 21.5}" y="${82 + r * 21}" width="17" height="16" rx="3" fill="${r === 1 && i === 4 ? c : '#475569'}"/>`).join('')).join(''),
    headset: `<path d="M80 120V96a70 70 0 0 1 140 0v24" fill="none" stroke="${d}" stroke-width="14" stroke-linecap="round"/><rect x="64" y="112" width="34" height="54" rx="14" fill="${c}"/><rect x="202" y="112" width="34" height="54" rx="14" fill="${c}"/>`,
    ssd: `<rect x="70" y="50" width="160" height="104" rx="12" fill="${d}"/><rect x="84" y="64" width="132" height="50" rx="6" fill="${c}"/><rect x="96" y="76" width="50" height="8" rx="4" fill="${w}"/><rect x="96" y="92" width="80" height="6" rx="3" fill="${w}" opacity=".7"/><rect x="84" y="126" width="40" height="8" rx="4" fill="#64748b"/>`
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220"><rect width="300" height="220" fill="#e2e8f0"/>${m[kind] ?? ''}</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export function photoList(p: Product): string[] {
  if (p.photo) return [p.photo];
  const n = p.imgs || 1;
  return Array.from({length: n}, (_, i) => BASE + PHOTO_DIR + p.id + (i ? '-' + (i + 1) : '') + '.jpg');
}
export const smallSrc = (p: Product) => (p.photo ? p.photo : BASE + PHOTO_DIR + p.id + '-sm.jpg');

export function ProductImg({p, src, small, eager, alt = '', sizes}: {p: Product; src?: string; small?: boolean; eager?: boolean; alt?: string; sizes?: string}) {
  const fb = art(p.kind, p.color);
  const [failed, setFailed] = useState(false);
  const [ld, setLd] = useState(false);
  const hasSm = !p.photo && !src;
  const main = src ?? (small ? smallSrc(p) : photoList(p)[0]);
  const srcSet = hasSm && !small ? `${smallSrc(p)} 400w, ${photoList(p)[0]} 800w` : undefined;
  return (
    <img
      className={'pi' + (ld || failed ? ' ld' : '')}
      src={failed ? fb : main} srcSet={failed ? undefined : srcSet} sizes={srcSet ? sizes ?? '(min-width:980px) 25vw, 50vw' : undefined}
      alt={alt} width={800} height={600} decoding="async" loading={eager ? 'eager' : 'lazy'} {...(eager ? {fetchPriority: 'high' as const} : {})}
      onLoad={() => setLd(true)} onError={() => setFailed(true)}
    />
  );
}
