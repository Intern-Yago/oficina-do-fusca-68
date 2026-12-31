// Relógio e tempo do bairro. O dia inteiro dura cerca de 14 minutos de jogo.
export type Periodo = 'dia' | 'noite';
const CHAVE = 'oficina-fusca-68:clima', H_POR_S = 24 / 840;
interface Clima { /** Hora do dia, de 0 a 24. */ hora: number; /** Segundos até o tempo virar. */ vira: number; chove: boolean }
let c: Clima = { hora: 9, vira: 260, chove: false }, forca = 0, guardado = 0;
try { const s = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Clima | null; if (s && Number.isFinite(s.hora) && Number.isFinite(s.vira)) c = { hora: s.hora % 24, vira: s.vira, chove: !!s.chove }; } catch { /* começa de manhã */ }
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(c)); } catch { /* sem espaço: segue sem guardar */ } };
/** Quanto está escuro, de 0 (dia) a 1 (noite fechada). */
export const escuroEm = (h: number): number => (h >= 7 && h < 17.5 ? 0 : h >= 17.5 && h < 19.5 ? (h - 17.5) / 2 : h >= 5 && h < 7 ? (7 - h) / 2 : 1);
export const clima = {
  get hora(): number { return c.hora; },
  get chove(): boolean { return c.chove; },
  /** A chuva engrossa e passa aos poucos: 0 a 1. */
  get chuva(): number { return forca; },
  get escuro(): number { return escuroEm(c.hora); },
  get periodo(): Periodo { return c.hora >= 18.5 || c.hora < 6 ? 'noite' : 'dia'; },
  get nome(): string { const h = Math.floor(c.hora), q = h < 5 ? 'Madrugada' : h < 12 ? 'Manhã' : h < 18 ? 'Tarde' : 'Noite'; return `${q}${c.chove ? ' de chuva' : ''}, ${h}h`; },
  passar(dt: number): void {
    c.hora = (c.hora + dt * H_POR_S) % 24; c.vira -= dt; forca = Math.max(0, Math.min(1, forca + (c.chove ? dt : -dt) / 5));
    if (c.vira <= 0) { c.chove = !c.chove; c.vira = c.chove ? 80 + Math.random() * 80 : 240 + Math.random() * 240; guardar(); }
    if ((guardado += dt) > 5) { guardado = 0; guardar(); }
  },
  /** Um cochilo: acorda no próximo período. */
  cochilar(): void { c.hora = clima.periodo === 'dia' ? 20 : 8; c.vira = Math.max(40, c.vira - 120); guardar(); },
  por(hora: number, chove: boolean): void { c.hora = hora; c.chove = chove; c.vira = 120; forca = chove ? 1 : 0; guardar(); },
};
