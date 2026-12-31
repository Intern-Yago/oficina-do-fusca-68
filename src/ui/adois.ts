import { shade } from '../art/pixel';
import { type Visual as Roupa } from '../art/personagens';
import type { CenaPasseio } from '../data/romance';
import { bola, gente, mix, palco, R, solo, sombra, type G } from './vitrine';
// Os três lugares do passeio a dois. Mesma régua da historinha: 1 ponto do desenho por pixel da cena.
export interface Casal { eu: Roupa; par: Roupa; quem: string; carro: HTMLCanvasElement; /** Já é namoro: tem coração no ar. */ juntos: boolean }
const flor = (g: G, x: number, y: number, c: string): void => { R(g, '#3f7a3c', x + 1, y + 2, 1, 4); R(g, c, x, y, 3, 2); R(g, '#ffe9a8', x + 1, y, 1, 1); };
const coracao = (g: G, x: number, y: number): void => { R(g, '#e2574d', x, y, 2, 2); R(g, '#e2574d', x + 3, y, 2, 2); R(g, '#e2574d', x, y + 1, 5, 2); R(g, '#e2574d', x + 1, y + 3, 3, 1); R(g, '#e2574d', x + 2, y + 4, 1, 1); };
export function passeioADois(cena: CenaPasseio, e: Casal): (g: G, W: number, H: number, t: number) => void {
  const noite = document.createElement('canvas');
  const dupla = (g: G, x: number, y: number, t: number): void => {
    const boca = (r: Roupa, q: string): Roupa => ({ ...r, fala: palco.quem === q }); gente(g, boca(e.eu, 'Você'), x - 27, y, 'baixo'); gente(g, boca(e.par, e.quem), x + 1, y, 'baixo');
    if (e.juntos) for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1; if (k < 0.8) coracao(g, x - 3 + Math.sin(t * 2 + i * 2) * 7, y - 54 - k * 30); }
  };
  const carro = (g: G, x: number, y: number): void => { sombra(g, x + 83, y - 3, 158); solo(g, e.carro, x, y); };
  if (cena === 'lago') return (g, W, H, t) => {
    const m = Math.round(H * 0.36), b = Math.round(H * 0.52), cx = W / 2;
    for (let i = 0; i < 8; i++) R(g, mix('#79bfd6', '#e6f3ea', i / 7), 0, (m * i) / 8, W, m / 8 + 1); bola(g, '#fff3c0', W * 0.8, m * 0.3, 11);
    for (let i = 0; i < 3; i++) { const x = ((i * 150 + t * 4) % (W + 80)) - 60; R(g, '#ffffff', x, 14 + i * 13, 44, 6); R(g, '#ffffff', x + 9, 9 + i * 13, 22, 6); }
    for (let i = 0; i < W / 22 + 1; i++) { bola(g, i % 2 ? '#4f8a4c' : '#5d9a55', i * 22, m - 5, 13 + (i * 7) % 6); } R(g, '#467d45', 0, m - 2, W, 5);
    R(g, '#4fa0b8', 0, m + 3, W, b - m); for (let i = 0; i < 34; i++) { const y = m + 6 + ((i * 13) % (b - m - 6)), x = ((i * 71 + Math.sin(t + i) * 5) % W + W) % W; R(g, i % 3 ? '#7fc4d4' : '#c8ecf0', x, y, 6 + (i % 4) * 3, 1); }
    // O pato
    const px = Math.round(((t * 7) % (W + 40)) - 20), py = m + Math.round((b - m) * 0.45) + Math.round(Math.sin(t * 2)); R(g, '#f2f1e6', px, py, 13, 5); R(g, '#f2f1e6', px - 2, py - 1, 4, 3); R(g, '#2f7d4a', px + 10, py - 6, 5, 6); R(g, '#f0a52e', px + 15, py - 4, 3, 2); R(g, '#1d1519', px + 12, py - 5, 1, 1); R(g, '#a5dbe4', px - 2, py + 5, 17, 1);
    R(g, '#e3cf9a', 0, b, W, 4); R(g, '#6aa85a', 0, b + 4, W, H - b); for (let i = 0; i < 40; i++) R(g, i % 2 ? '#5d9a50' : '#7bb868', (i * 53) % W, b + 8 + ((i * 29) % Math.max(10, H - b - 8)), 4, 1); for (let i = 0; i < 16; i++) flor(g, (i * 67 + 9) % W, b + 14 + ((i * 37) % 70), ['#e58fb0', '#ffc629', '#f2f1e6'][i % 3]);
    carro(g, cx - 190, b + 46); dupla(g, cx + 34, b + 40, t);
  };
  if (cena === 'mirante') return (g, W, H, t) => {
    const c = Math.round(H * 0.54), cx = W / 2; for (let i = 0; i < 10; i++) R(g, mix('#d9694f', '#ffd98a', i / 9), 0, (c * 0.72 * i) / 10, W, (c * 0.72) / 10 + 1);
    bola(g, '#ffefb0', W * 0.62, c * 0.58, 17); bola(g, '#fff8dc', W * 0.62, c * 0.58, 13);
    for (const [k, cor, a] of [[0.46, '#a8606a', 60], [0.56, '#7d4a62', 44]] as const) for (let x = 0; x < W; x += 2) { const y = c * k + Math.abs(((x + a * 3) % (a * 2)) - a) * 0.7; R(g, cor, x, y, 2, c - y); }
    // A cidade acendendo
    R(g, '#4a3550', 0, c * 0.8, W, c * 0.2 + 2); for (let i = 0; i < W / 9; i++) { const h = 6 + ((i * 7) % 13), x = i * 9; R(g, i % 2 ? '#3a2a45' : '#43304d', x, c - h - 4, 8, h + 4); if ((i * 5) % 17 < Math.min(14, t * 1.5)) R(g, '#ffd98a', x + 2 + (i % 3), c - h, 2, 2); }
    R(g, '#8a6a4a', 0, c, W, H - c); R(g, '#a5815a', 0, c, W, 3); for (let i = 0; i < 40; i++) R(g, i % 2 ? '#7a5c40' : '#99774f', (i * 47) % W, c + 6 + ((i * 31) % Math.max(10, H - c - 6)), 5, 1);
    for (let x = -4; x < W; x += 34) { R(g, '#5b4032', x, c - 19, 4, 24); } R(g, '#6e4a35', 0, c - 17, W, 4); R(g, '#6e4a35', 0, c - 7, W, 3);
    carro(g, cx - 190, c + 44); dupla(g, cx + 34, c + 38, t);
  };
  return (g, W, H, t) => {
    const c = Math.round(H * 0.56), cx = W / 2, sobe = Math.min(1, t / 7), lx = cx + 22, ly = c * (0.72 - 0.34 * (1 - (1 - sobe) ** 2)), r = Math.min(38, W * 0.13);
    for (let i = 0; i < 9; i++) R(g, mix('#0d1330', '#3b3f74', i / 8), 0, (c * i) / 9, W, c / 9 + 1);
    for (let i = 0; i < 80; i++) if ((i + Math.floor(t * 1.4)) % 11) R(g, i % 6 ? '#c9d2f0' : '#fff3c0', (i * 83) % W, (i * 47) % (c * 0.8), i % 9 ? 1 : 2, 1);
    for (let i = 4; i > 0; i--) { g.fillStyle = `rgba(255,243,208,${0.045 * (5 - i)})`; g.beginPath(); g.arc(lx, ly, r + i * 9, 0, 7); g.fill(); }
    bola(g, '#fbf3d2', lx, ly, Math.round(r)); for (const [x, y, k] of [[-0.35, -0.2, 0.2], [0.3, 0.1, 0.26], [-0.1, 0.5, 0.15], [0.12, -0.5, 0.12]]) bola(g, '#e6dab2', lx + r * x, ly + r * y, Math.round(r * k));
    if (t % 9 > 6 && t % 9 < 6.7) { const k = (t % 9) - 6; for (let i = 0; i < 9; i++) R(g, '#ffffff', W * 0.15 + k * 130 - i * 3, 16 + k * 40 - i, 2, 1); }
    for (let x = 0; x < W; x += 2) { const y = c * 0.84 + Math.sin(x / 41) * 9 + Math.sin(x / 17) * 3; R(g, '#1a1f45', x, y, 2, c - y + 2); }
    R(g, '#24344a', 0, c, W, H - c); R(g, '#3a5068', 0, c, W, 2); for (let i = 0; i < 46; i++) R(g, i % 2 ? '#1e2c40' : '#32485e', (i * 47) % W, c + 5 + ((i * 31) % Math.max(10, H - c - 5)), 4, 1);
    for (let i = 0; i < 9; i++) if (Math.sin(t * 2 + i * 1.9) > 0.1) R(g, shade('#e8f07a', 0), (i * 67 + Math.sin(t + i) * 8 + W) % W, c + 6 + ((i * 23) % 60), 2, 2);
    // Só quem está no chão pega a cor da noite
    if (noite.width !== W || noite.height !== H) { noite.width = W; noite.height = H; } const n = noite.getContext('2d')!; n.clearRect(0, 0, W, H); n.imageSmoothingEnabled = false; carro(n, cx - 190, c + 46); dupla(n, cx + 34, c + 40, t); n.globalCompositeOperation = 'source-atop'; n.fillStyle = 'rgba(16,22,60,.2)'; n.fillRect(0, 0, W, H); n.globalCompositeOperation = 'source-over'; g.drawImage(noite, 0, 0);
  };
}
