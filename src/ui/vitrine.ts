import { arvore } from '../art/melhorias';
import { desenharFusca } from '../art/fusca';
import { guincho } from '../art/melhorias';
import { pessoa, type Direcao, type Visual as Roupa } from '../art/personagens';
import { hex, shade, toHex } from '../art/pixel';
import { clima } from '../core/clima';
import type { HISTORIA } from '../data/vidas';
// Desenho ao vivo da tela inicial e da historinha de abertura: a frente da oficina, vista da calçada.
export const mix = (a: string, b: string, t: number): string => { const x = hex(a), y = hex(b); return toHex([0, 1, 2].map((i) => Math.round(x[i] + (y[i] - x[i]) * t)) as [number, number, number]); };
export type G = CanvasRenderingContext2D;
export type Cena = (typeof HISTORIA)[number]['cena'];
export interface Elenco { /** Fusca do dono, já pintado e com o teto. */ carro: (farol: boolean) => HTMLCanvasElement; eu: Roupa; cor: string; passantes: Roupa[]; marta: Roupa; ricardo: Roupa; /** Cor do Fusca da Dona Marta. */ verde: string }
/** Quem está de boca aberta agora na historinha. */
export const palco = { quem: '' };
const LAMPADA = '#ffe9a8', CHAO_CARRO = 2;
const im = (f: () => HTMLCanvasElement): (() => HTMLCanvasElement) => { let c: HTMLCanvasElement | null = null; return () => (c ??= f()); };
export const R = (g: G, c: string, x: number, y: number, w: number, h: number): void => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export const bola = (g: G, c: string, x: number, y: number, r: number): void => { g.fillStyle = c; for (let i = -r; i <= r; i++) { const l = Math.floor(Math.sqrt(r * r - i * i)); g.fillRect(Math.round(x - l), Math.round(y + i), l * 2 + 1, 1); } };
export const solo = (g: G, c: HTMLCanvasElement, x: number, chao: number, vira = false): void => { if (!vira) { g.drawImage(c, Math.round(x), Math.round(chao - c.height)); return; } g.save(); g.translate(Math.round(x) + c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, Math.round(chao - c.height)); g.restore(); };
export const sombra = (g: G, x: number, y: number, w: number): void => { g.fillStyle = '#1d151966'; g.beginPath(); g.ellipse(x, y, w / 2, 4, 0, 0, 7); g.fill(); };
export const gente = (g: G, v: Roupa, x: number, y: number, d: Direcao = 'baixo', p: 0 | 1 | 2 | 3 = 0, vira = false): void => { sombra(g, x + 13, y - 1, 20); solo(g, pessoa(v, d, p), x, y, vira); };

function ceu(g: G, W: number, H: number, chao: number, t: number, escuro: number, chove: boolean): void {
  const de = (dia: string, noite: string): string => mix(dia, noite, escuro), topo = chove ? de('#7f95a3', '#141b2b') : de('#6fb4cf', '#131a33'), baixo = chove ? de('#b4bec2', '#273044') : escuro > 0.15 && escuro < 0.85 ? '#f0a56a' : de('#dff0ea', '#34406a');
  for (let i = 0; i < 9; i++) R(g, mix(topo, baixo, i / 8), 0, (chao * i) / 9, W, chao / 9 + 1);
  if (!chove && escuro > 0.5) for (let i = 0; i < 46; i++) { const x = (i * 83) % W, y = (i * 47) % (chao * 0.6); if ((i + Math.floor(t * 1.5)) % 13) R(g, i % 5 ? '#c9d2f0' : '#fff3c0', x, y, 1, 1); }
  if (!chove) { const x = W * 0.84, y = chao * 0.17; if (escuro > 0.5) { bola(g, '#f2eed8', x, y, 9); bola(g, topo, x + 4, y - 2, 8); } else { bola(g, '#ffe7a0', x, y, 11); bola(g, '#fff6d6', x, y, 8); } }
  for (let i = 0; i < 4; i++) { const x = ((i * 137 + t * (3 + i)) % (W + 90)) - 60, y = 14 + ((i * 31) % 40), c = de(chove ? '#8b9aa3' : '#ffffff', chove ? '#232b3b' : '#2b3658'); R(g, c, x, y + 5, 46, 6); R(g, c, x + 9, y, 24, 6); }
  for (let i = 0; i < W / 46 + 1; i++) { const h = 26 + ((i * 29) % 34), x = i * 46 - 8; R(g, de('#a9b8b0', '#1f2742'), x, chao - 62 - h, 40, h + 62); R(g, de('#98a8a2', '#19203a'), x, chao - 62 - h, 40, 3); for (let j = 0; j < 4; j++) R(g, escuro > 0.4 && (i * 3 + j) % 3 ? '#e8c56a' : de('#8ba0a4', '#141a30'), x + 6 + (j % 2) * 18, chao - 52 - h + (j >> 1) * 15, 8, 8); }
}
function chuva(g: G, W: number, H: number, t: number): void { g.fillStyle = '#cfe3ee99'; for (let i = 0; i < W / 3; i++) { const v = 300 + (i % 5) * 40, y = (i * 97 + t * v) % (H + 20), x = (i * 61 + y * 0.12) % W; g.fillRect(Math.round(x), Math.round(y) - 8, 1, 7); } }
/** Luz quente que cai de uma lâmpada, em faixas de pixel. */
function cone(g: G, x: number, y: number, h: number, abre: number): void { for (let i = 0; i < h; i += 3) { g.fillStyle = `rgba(255,233,168,${0.2 * (1 - i / h) + 0.03})`; const l = 4 + (abre * i) / h; g.fillRect(Math.round(x - l), Math.round(y + i), Math.round(l * 2), 3); } }

/** Onde fica o letreiro, em pontos da cena, para o título em texto cair em cima. */
export interface Placa { x: number; y: number; w: number; h: number }
export function placaDe(W: number, H: number): Placa { const w = Math.min(W - 16, 262), chao = chaoDe(H); return { x: (W - w) / 2, y: chao - 168, w, h: 54 }; }
/** Altura coberta pelos botões, em pontos da cena: o carro fica sempre acima deles. */
let coberto = 0;
const chaoDe = (H: number): number => Math.round(Math.max(176, Math.min(H * 0.68, H - coberto - 24)));

function fachada(g: G, W: number, H: number, t: number, e: Elenco, escuro: number, aberta: boolean): void {
  const chao = chaoDe(H), cx = W / 2, L = Math.min(W + 20, 380), x0 = Math.round(cx - L / 2), noite = (c: string): string => mix(c, '#141a30', escuro * 0.55), topo = chao - 140, piscou = Math.floor(t * 9) % 53 === 0;
  // Calçada e rua
  R(g, noite('#b4aea2'), 0, chao - 18, W, 40); for (let x = (cx % 34) - 34; x < W; x += 34) R(g, noite('#a39d91'), x, chao - 18, 1, 40); R(g, noite('#8b8e96'), 0, chao + 20, W, 4); R(g, noite('#4b4850'), 0, chao + 24, W, H - chao); for (let x = 6; x < W; x += 44) R(g, noite('#d9cfa0'), x, chao + 24 + (H - chao - 24) * 0.55, 24, 3);
  // Parede da oficina, com platibanda
  R(g, noite('#dcd8c6'), x0, topo, L, 122); R(g, noite(shade(e.cor, -0.3)), x0 - 3, topo - 6, L + 6, 7); for (let y = topo + 8; y < chao - 60; y += 9) for (let x = x0 + ((y / 9) % 2 ? 6 : 18); x < x0 + L - 14; x += 30) R(g, noite('#cfcab6'), x, y, 13, 1);
  R(g, noite(e.cor), x0, chao - 54, L, 36); R(g, noite('#ffc629'), x0, chao - 56, L, 2); R(g, noite(shade(e.cor, -0.3)), x0, chao - 22, L, 4);
  // Portão aberto: lá dentro tem luz e ferramenta
  const pw = Math.min(196, W - 26), px = Math.round(cx - pw / 2), py = chao - 92;
  R(g, noite('#5c5a63'), px - 5, py - 6, pw + 10, 80); R(g, aberta ? mix('#6b5d4c', '#8a6a3c', escuro) : noite('#8b8e96'), px, py, pw, 74);
  if (aberta) {
    R(g, mix('#8f8577', '#a98a5a', escuro), px, chao - 34, pw, 16); R(g, '#8a6a48', px + 14, py + 12, 74, 26); for (let i = 0; i < 6; i++) R(g, '#c3c8cc', px + 20 + i * 8, py + 16, 2, 18 - i * 2); R(g, '#c2272d', px + 72, py + 16, 3, 15); R(g, '#ffc629', px + 79, py + 16, 3, 13);
    R(g, '#a23b2e', px + pw - 46, chao - 58, 26, 34); for (let i = 0; i < 4; i++) { R(g, '#7a2a22', px + pw - 44, chao - 55 + i * 8, 22, 1); R(g, '#c3c8cc', px + pw - 36, chao - 52 + i * 8, 7, 1); } for (let i = 0; i < 3; i++) { R(g, '#2b252b', px + pw - 80, chao - 34 - i * 8, 26, 7); R(g, '#4a4650', px + pw - 76, chao - 32 - i * 8, 18, 2); }
    R(g, '#3d383f', cx - 1, py, 2, 8); R(g, LAMPADA, cx - 9, py + 8, 18, 3); cone(g, cx, py + 11, 60, 74); for (let i = 0; i < 4; i++) R(g, noite('#6d6a78'), px, py + i * 3 - 3, pw, 2);
  } else for (let y = py; y < chao - 18; y += 6) R(g, noite('#6d6a78'), px, y, pw, 1);
  // Janela e plantas dos lados, quando cabem
  if (W > 330) for (const x of [px - 54, px + pw + 16]) { R(g, noite('#4a3f45'), x, py + 4, 38, 30); R(g, escuro > 0.4 ? '#f0cf7a' : '#a9d3dc', x + 2, py + 6, 34, 26); R(g, noite('#4a3f45'), x + 18, py + 6, 2, 26); R(g, noite('#4a3f45'), x + 2, py + 18, 34, 2); R(g, noite('#8e4a34'), x + 3, chao - 34, 32, 16); for (let i = 0; i < 5; i++) R(g, noite(i % 2 ? '#4f8a4b' : '#6da860'), x + 5 + i * 6, chao - 43 + (i % 2) * 3, 5, 11); }
  // Letreiro: o texto vem por cima, em HTML
  const P = placaDe(W, H); R(g, '#1d1519', P.x - 3, P.y - 3, P.w + 6, P.h + 6); R(g, '#f2f1e6', P.x - 1, P.y - 1, P.w + 2, P.h + 2); R(g, shade(e.cor, -0.12), P.x + 1, P.y + 1, P.w - 2, P.h - 2);
  for (let i = 0; i < P.w / 9; i++) { const on = !piscou && (escuro > 0.25 ? (i + Math.floor(t * 3)) % 3 !== 0 : i % 2 === 0), c = on ? '#ffd76a' : '#a8862e'; R(g, c, P.x + 4 + i * 9, P.y + 3, 3, 3); R(g, c, P.x + 4 + i * 9, P.y + P.h - 6, 3, 3); }
  if (escuro > 0.3) { g.fillStyle = `rgba(255,215,106,${piscou ? 0.02 : 0.1 * escuro})`; g.fillRect(P.x - 14, P.y + P.h + 3, P.w + 28, 26); }
}

/** A tela inicial, viva: hora e chuva do jogo, gente passando e o Fusca do dono na porta. */
function telaInicial(e: Elenco): (g: G, W: number, H: number, t: number) => void {
  const dia = im(() => e.carro(false)), noite = im(() => e.carro(true)), arv = im(arvore);
  return (g, W, H, t) => {
    const escuro = clima.escuro, chao = chaoDe(H), cx = W / 2; ceu(g, W, H, chao - 18, t, escuro, clima.chove);
    if (W > 420) { solo(g, arv(), 4, chao - 14); solo(g, arv(), W - arv().width - 4, chao - 14); }
    fachada(g, W, H, t, e, escuro, true);
    // Um vizinho de cada vez, pela calçada de trás
    const ciclo = 19, k = Math.floor(t / ciclo), f = (t % ciclo) / 13, quem = e.passantes[k % e.passantes.length]; if (f < 1 && quem) { const vai = k % 2 === 0, x = (vai ? f : 1 - f) * (W + 40) - 30; gente(g, quem, x, chao - 2, 'lado', (Math.floor(t * 6) % 4) as 0 | 1 | 2 | 3, vai); }
    const c = (escuro > 0.45 ? noite : dia)(), x = Math.round(cx - c.width / 2 - (W > 240 ? 14 : 8)), y = chao + 16;
    if (escuro > 0.45) for (let i = 0; i < 74; i += 3) { g.fillStyle = `rgba(255,240,190,${0.26 * (1 - i / 74)})`; g.fillRect(x + 6 - i, y - 32 + Math.round(i * 0.12), 3, 6 + Math.round(i * 0.28)); }
    sombra(g, x + c.width / 2, y - 1, c.width - 8); solo(g, c, x, y + CHAO_CARRO);
    if (W > 230) { const pano = Math.floor(t * 2.4) % 8; gente(g, e.eu, x + c.width + 2, y + 3, pano < 5 ? 'baixo' : 'lado', 0, pano >= 5); }
    if (escuro > 0) { g.fillStyle = `rgba(16,22,52,${0.2 * escuro})`; g.fillRect(0, chao + 20, W, H); }
    if (clima.chove) { g.fillStyle = '#a9c4d455'; for (let i = 0; i < 5; i++) g.fillRect((i * 91) % W, chao + 34 + (i * 13) % Math.max(8, H - chao - 40), 30, 2); chuva(g, W, H, t); }
  };
}

/** Um quadro da historinha. */
function quadro(cena: Cena, e: Elenco): (g: G, W: number, H: number, t: number) => void {
  const c = im(() => e.carro(false)), verde = im(() => desenharFusca({ cor: e.verde })), arv = im(arvore), gui = im(guincho);
  const base = (H: number): number => Math.round(H * 0.6);
  return (g, W, H, t) => {
    const diz = (n: string, v: Roupa): Roupa => (palco.quem === n ? { ...v, fala: true } : v), eu = diz('Você', e.eu), ricardo = diz('Ricardo', e.ricardo), marta = diz('Dona Marta', e.marta), cx = W / 2, y = base(H), fuma = (x: number, yy: number, n: number): void => { for (let i = 0; i < n; i++) { const f = (t * 0.55 + i / n) % 1; g.fillStyle = `rgba(226,222,212,${0.75 * (1 - f)})`; const l = 3 + f * 9; g.fillRect(Math.round(x + Math.sin(i * 9 + t) * 5 + f * 12), Math.round(yy - f * 44), l, l); } };
    if (cena === 'quintal' || cena === 'chave') {
      ceu(g, W, H, y - 14, t, 0.32, false); R(g, '#8a5f42', 0, y - 54, W, 40); for (let x = 0; x < W; x += 12) { R(g, '#6e4a35', x, y - 54, 1, 40); R(g, '#9b6f50', x + 3, y - 58, 6, 4); } R(g, '#6d9a58', 0, y - 16, W, H); for (let i = 0; i < W / 3; i++) R(g, i % 3 ? '#5d8a4b' : '#83ad6a', (i * 53) % W, y - 12 + ((i * 37) % (H - y + 12)), 3, 2);
      solo(g, arv(), Math.max(-10, cx - 190), y - 10); const x = cx - 100; sombra(g, x + 83, y + 25, 158); solo(g, c(), x, y + 28); for (let i = 0; i < 22; i++) R(g, i % 2 ? '#4f7a40' : '#6da860', x + 4 + i * 7, y + 21 - (i * 5) % 6, 2, 9);
      if (cena === 'quintal') { R(g, '#6e4a35', x + 70, y + 12, 2, 18); R(g, '#1d1519', x + 47, y - 2, 48, 17); R(g, '#f2f1e6', x + 48, y - 1, 46, 15); g.fillStyle = '#c2272d'; g.font = '10px "Jersey 10", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VENDE-SE', x + 71, y + 7); }
      const perto = cena === 'chave'; gente(g, ricardo, cx + (perto ? 50 : 62), y + 42, 'lado'); gente(g, eu, cx + (perto ? 14 : 18), y + 46, 'lado', 0, true);
      if (perto) { const b = Math.sin(t * 3) * 2, kx = cx + 42, ky = y - 18 + b; bola(g, '#ffc629', kx - 5, ky, 5); bola(g, '#7a5a1c', kx - 5, ky, 2); R(g, '#ffc629', kx, ky - 1, 14, 3); R(g, '#ffc629', kx + 8, ky + 2, 2, 3); R(g, '#ffc629', kx + 12, ky + 2, 2, 3); for (let i = 0; i < 4; i++) R(g, '#fff3c0', kx - 14 + i * 11, ky - 13 + ((i * 7 + Math.floor(t * 4)) % 5), 2, 2); }
    } else if (cena === 'guincho') {
      const d = t * 60; ceu(g, W, H, y - 8, t, 0.55, false); for (let i = 0; i < W / 90 + 2; i++) solo(g, arv(), ((i * 90 + d * 0.6) % (W + 120)) - 70, y - 4); R(g, '#a99e8c', 0, y - 8, W, 14); R(g, '#4b4850', 0, y + 6, W, H); for (let i = 0; i < W / 44 + 2; i++) R(g, '#d9cfa0', ((i * 44 + d) % (W + 60)) - 40, y + 50, 24, 3);
      const b = Math.round(Math.sin(t * 9)), gx = cx - 128; sombra(g, gx + 52, y + 37, 104); solo(g, gui(), gx, y + 39 + b, true); const k = c(); g.save(); g.translate(gx + 98 + k.width, y + 36 + b); g.rotate(0.1); g.drawImage(k, -k.width, -k.height); g.restore(); fuma(gx + 98 + k.width - 8, y + 4, 7);
    } else if (cena === 'garagem') {
      R(g, '#c9bda3', 0, 0, W, y); for (let yy = 6; yy < y - 14; yy += 9) for (let x = (yy / 9) % 2 ? 0 : 12; x < W; x += 24) R(g, '#b9ac90', x, yy, 11, 1); R(g, '#7d7a74', 0, y - 14, W, H); R(g, '#6f6c66', 0, y - 14, W, 2);
      R(g, '#8a6a48', cx - 118, y - 92, 90, 40); for (let i = 0; i < 7; i++) R(g, '#c3c8cc', cx - 110 + i * 9, y - 86, 2, 28 - i * 3); R(g, '#6e4a35', cx + 34, y - 74, 80, 4); ['#c2272d', '#2c5f86', '#ffc629', '#2f6b4f'].forEach((k, i) => R(g, k, cx + 40 + i * 16, y - 87, 11, 13));
      R(g, '#3d383f', cx - 1, 0, 2, y - 128); R(g, LAMPADA, cx - 10, y - 128, 20, 4); cone(g, cx, y - 124, 138, 96); const x = cx - 104; sombra(g, x + 83, y + 25, 158); solo(g, c(), x, y + 28); fuma(x + 146, y - 16, 6); gente(g, eu, x + 170, y + 34, 'lado', Math.floor(t * 2) % 2 ? 1 : 0); R(g, '#a23b2e', x + 196, y + 14, 22, 18); R(g, '#c3c8cc', x + 200, y + 20, 14, 1);
    } else {
      const W2 = W; ceu(g, W2, H, y - 14, t, 0.4, false); const cor = '#c9b48a'; R(g, cor, cx - 130, y - 120, 260, 106); R(g, '#8e4a34', cx - 138, y - 128, 276, 12); for (let x = cx - 138; x < cx + 138; x += 12) R(g, '#76392a', x, y - 128, 1, 12);
      R(g, '#5c5a63', cx - 70, y - 88, 156, 74); R(g, '#5b5145', cx - 66, y - 84, 148, 70); R(g, LAMPADA, cx - 4, y - 80, 18, 3); cone(g, cx + 5, y - 77, 62, 56); R(g, '#8a6a48', cx - 54, y - 70, 50, 20); for (let i = 0; i < 5; i++) R(g, '#c3c8cc', cx - 49 + i * 8, y - 67, 2, 14 - i); R(g, '#f2f1e6', cx - 118, y - 88, 32, 28); R(g, '#a9d3dc', cx - 116, y - 86, 28, 24); R(g, '#f2f1e6', cx - 103, y - 86, 2, 24);
      R(g, '#b4aea2', 0, y - 14, W, 60); R(g, '#8b8e96', 0, y + 44, W, 3); R(g, '#4b4850', 0, y + 47, W, H); const f = Math.min(1, t / 1.6), x = cx - 62 + (1 - f) * (1 - f) * 220; sombra(g, x + 83, y + 33, 158); solo(g, verde(), x, y + 36); gente(g, eu, cx - 96, y + 14, 'lado', 0, true); if (f === 1) gente(g, marta, cx - 70, y + 40, 'lado');
    }
  };
}

/** Liga o desenho ao canvas e acompanha o tamanho da tela. Para sozinho quando o canvas sai da página. */
export function acender(tela: HTMLCanvasElement, e: Elenco, cena: Cena | 'titulo', aoMedir?: (escala: number, W: number, H: number) => void, botoes?: HTMLElement): void {
  rodarTela(tela, cena === 'titulo' ? telaInicial(e) : quadro(cena, e), aoMedir, botoes);
}
export function rodarTela(tela: HTMLCanvasElement, pinta: (g: G, W: number, H: number, t: number) => void, aoMedir?: (escala: number, W: number, H: number) => void, botoes?: HTMLElement): void {
  const g = tela.getContext('2d')!, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; let lw = 0, lh = 0, ultimo = -1, t0 = 0;
  const passo = (ms: number): void => {
    if (!tela.isConnected) return; t0 ||= ms; const w = tela.clientWidth, h = tela.clientHeight;
    if (w && h && (w !== lw || h !== lh)) { lw = w; lh = h; ultimo = -1; const s = Math.max(1, Math.min(Math.round(h / 270), Math.floor(w / 182)) || 1); tela.width = Math.ceil(w / s); tela.height = Math.ceil(h / s); coberto = botoes ? (botoes.offsetHeight - 14) / s : 0; aoMedir?.(s, tela.width, tela.height); }
    const q = Math.floor((ms - t0) / 50); if (w && h && q !== ultimo && (!quieto || ultimo < 0)) { ultimo = q; g.imageSmoothingEnabled = false; pinta(g, tela.width, tela.height, quieto ? 6 : q / 20); }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
