import { Pincel } from './pincel';
import { shade } from './pixel';

// Foto de cada produto da loja, 56x40, uma por item do catálogo. Peças parecidas
// dividem o desenho e mudam no que muda de verdade: furação, cor, rótulo, medida.
// Confira todas em /arte.html.
const W = 56, H = 40;
const O = '#1d1519', P = '#2b252b', G = '#3d383f', M = '#5c5a63', C = '#8b8e96', L = '#c3c8cc', B = '#f2f1e6';
const VM = '#c2272d', AM = '#ffc629', AZ = '#2c5f86', AZc = '#4f86ad', VD = '#2f6b4f', VDc = '#5fbf80', LJ = '#e8821e', CB = '#b8703a', CBc = '#e0a060', PP = '#c9a26b', PPc = '#e0c08c', VI = '#a9d3dc', CR = '#d9cfb4';

type D = (p: Pincel) => void;
const roda = (furos: number, pcd: number, cor = L, texto = ''): D => (p) => {
  p.circ(O, 28, 20, 19).circ(P, 28, 20, 18).circ(M, 28, 20, 14).circ(cor, 28, 20, 13).circ(shade(cor, -0.25), 28, 20, 10);
  for (let i = 0; i < furos; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / furos; p.linha(cor, 4, [28, 20], [28 + Math.cos(a + 0.5) * 12, 20 + Math.sin(a + 0.5) * 12]); }
  p.circ(cor, 28, 20, pcd + 1.5).circ(G, 28, 20, 2.5);
  for (let i = 0; i < furos; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / furos; p.circ(O, 28 + Math.cos(a) * pcd, 20 + Math.sin(a) * pcd, 1.3); }
  if (texto) p.texto(O, texto, 48, 34, 8);
};
const pneu = (perfil: number, n = 1): D => (p) => {
  for (let i = n - 1; i >= 0; i--) {
    const x = 28 + (n > 1 ? (i - (n - 1) / 2) * 9 : 0);
    p.circ(O, x, 20, 18).circ(G, x, 20, 17).circ(P, x, 20, 15).circ(M, x, 20, 18 - perfil).circ(B, x, 20, 16.5 - perfil).circ(PP, x, 20, 15.5 - perfil);
    for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8; p.linha(O, 1, [x + Math.cos(a) * 15.5, 20 + Math.sin(a) * 15.5], [x + Math.cos(a) * 17.5, 20 + Math.sin(a) * 17.5]); }
  }
};
const flangeRoda = (r: number, f: number, r1: number, f2 = 0, r2 = 0, cor = C): D => (p) => {
  p.circ(O, 29, 22, r + 1).circ(M, 29, 22, r).circ(cor, 27, 20, r).circ(shade(cor, 0.3), 27, 20, r - 2).circ(G, 27, 20, 5);
  for (let i = 0; i < f; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / f; p.circ(O, 27 + Math.cos(a) * r1, 20 + Math.sin(a) * r1, 1.8); }
  for (let i = 0; i < f2; i++) { const a = -Math.PI / 4 + (i * 2 * Math.PI) / f2; p.circ(AM, 27 + Math.cos(a) * r2, 20 + Math.sin(a) * r2, 1.8).circ(O, 27 + Math.cos(a) * r2, 20 + Math.sin(a) * r2, 0.8); }
};
const disco = (furos: number): D => (p) => {
  p.circ(O, 24, 20, 18).circ(L, 24, 20, 17).circ(C, 24, 20, 14).circ(M, 24, 20, 9).circ(C, 24, 20, 8).circ(G, 24, 20, 3);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; p.circ(G, 24 + Math.cos(a) * 13, 20 + Math.sin(a) * 13, 1); }
  for (let i = 0; i < furos; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / furos; p.circ(O, 24 + Math.cos(a) * 5.5, 20 + Math.sin(a) * 5.5, 1.1); }
  p.curva(VM, 'M36 6C46 10 49 28 38 35L33 30C39 25 39 15 33 11Z').linha('#e2574d', 1.5, [41, 13], [43, 25]);
};
const tambor: D = (p) => { p.circ(O, 28, 20, 18).circ(M, 28, 20, 17).circ(C, 28, 20, 14).circ(M, 28, 20, 9).circ(L, 28, 20, 4).circ(G, 28, 20, 2); };
const lata = (cor: string, texto: string, bico = false): D => (p) => {
  p.ret(O, 18, 7, 21, 31, 2).ret(cor, 19, 8, 19, 29, 1).ret(shade(cor, 0.3), 20, 8, 4, 29).ret(L, 18, 6, 21, 3, 1).ret(L, 18, 35, 21, 3, 1).ret(B, 20, 16, 17, 12).texto(O, texto, 28.5, 22, 8);
  if (bico) p.ret(P, 25, 1, 7, 6, 1);
};
const garrafa = (cor: string, tampa: string, texto: string): D => (p) => { p.ret(tampa, 24, 1, 9, 6, 1).poli(cor, [24, 6], [33, 6], [39, 13], [39, 36], [18, 36], [18, 13]).ret(shade(cor, 0.3), 20, 14, 3, 20).ret(B, 21, 17, 16, 12).texto(O, texto, 29, 23, 8); };
const pote = (cor: string, texto: string): D => (p) => { p.ret(cor, 13, 14, 30, 22, 3).ret(shade(cor, -0.3), 11, 8, 34, 8, 2).ret(shade(cor, 0.3), 15, 17, 3, 16).ret(B, 14, 20, 28, 11).texto(O, texto, 28, 25, 8); };
const caixinha = (cor: string, texto: string, pernas = true): D => (p) => {
  if (pernas) for (const x of [20, 26, 32]) p.ret(CBc, x, 30, 3, 7);
  p.ret(O, 14, 7, 28, 24, 2).ret(cor, 15, 8, 26, 22, 1).ret(shade(cor, 0.35), 16, 9, 24, 3).ret(B, 18, 15, 20, 10).texto(O, texto, 28, 20, 8);
};
const bobina = (cor: string, texto: string): D => (p) => { p.ret(P, 20, 4, 15, 8, 2).ret(CBc, 26, 0, 4, 5).ret(CBc, 17, 7, 3, 4).ret(CBc, 36, 7, 3, 4).ret(cor, 18, 11, 20, 26, 3).ret(shade(cor, 0.35), 20, 12, 4, 24, 1).ret(C, 16, 22, 24, 4, 1).ret(B, 24, 27, 12, 8).texto(O, texto, 30, 31, 8); };
const correia = (cor: string, fina = false): D => (p) => { p.traco(cor, fina ? 3 : 6, 'M15 8C28 2 44 8 46 18S38 36 26 33S4 14 15 8Z').traco(M, 1, 'M15 8C28 2 44 8 46 18S38 36 26 33S4 14 15 8Z'); };
const alternador = (kit: boolean, ap = false): D => (p) => {
  p.ret(M, 16, 9, 26, 24, 7).ret(L, 18, 10, 22, 22, 6).ret(C, 22, 10, 14, 22); for (let y = 13; y < 30; y += 4) p.ret(G, 24, y, 10, 2);
  p.circ(O, 13, 21, 8).circ(C, 13, 21, 7).circ(G, 13, 21, 3).ret(L, 24, 33, 10, 5, 1).circ(G, 29, 36, 1.3);
  if (kit) p.poli(AM, [40, 6], [53, 6], [53, 10], [44, 34], [40, 34]).circ(O, 49, 8, 1.3).traco(P, 3, 'M8 14C2 26 6 36 16 37');
  if (ap) p.ret(AZ, 40, 14, 9, 13, 1).texto(B, 'AP', 45, 20, 8);
};
const cilindroMotor = (cor: string, polia: boolean): D => (p) => {
  p.ret(O, 12, 10, 34, 20, 4).ret(cor, 13, 11, 32, 18, 3).ret(shade(cor, 0.3), 14, 13, 30, 3).ret(G, 13, 11, 5, 18).ret(G, 38, 11, 3, 18).ret(CBc, 28, 6, 4, 5);
  if (polia) p.circ(O, 9, 20, 8).circ(C, 9, 20, 7).circ(G, 9, 20, 2.5); else p.ret(L, 5, 17, 8, 6).ret(C, 3, 15, 4, 10, 1).ret(M, 16, 3, 22, 9, 4).ret(C, 18, 4, 18, 3, 1).circ(CBc, 40, 7, 2);
};
const motorzinho = (volts: string): D => (p) => { p.ret(M, 6, 12, 26, 18, 6).ret(L, 8, 13, 22, 4, 2).ret(G, 28, 9, 14, 24, 2).ret(C, 30, 11, 10, 20, 1).linha(L, 4, [40, 21], [51, 21]).circ(L, 50, 21, 3).texto(B, volts, 18, 23, 8).traco(VM, 2, 'M8 30C6 36 14 38 20 37').traco(AZ, 2, 'M12 30C12 34 18 35 24 34'); };
const braco = (mola: boolean, n = 2): D => (p) => { for (let i = 0; i < n; i++) { const y = i * 12; p.linha(L, 3, [6, 12 + y], [34, 9 + y]).linha(C, 2, [34, 9 + y], [50, 14 + y]).circ(M, 7, 12 + y, 4).circ(L, 7, 12 + y, 2); if (mola) for (let x = 14; x < 28; x += 3) p.linha(AM, 1.5, [x, 14 + y], [x + 2, 8 + y]); } };
const mola = (cor: string, n: number): D => (p) => { for (let i = 0; i < n; i++) { const y = 20 + (i - (n - 1) / 2) * 15; p.linha(cor, 2, [5, y], [13, y]).linha(cor, 2, [43, y], [51, y]); for (let x = 13; x < 43; x += 4) p.linha(cor, 2, [x, y - 5], [x + 3, y + 5]).linha(shade(cor, -0.4), 1, [x + 3, y + 5], [x + 4, y - 5]); } };
const farol = (angel: boolean): D => (p) => { for (const x of angel ? [16, 40] : [28]) { const r = angel ? 13 : 18; p.circ(O, x, 20, r + 0.5).circ(L, x, 20, r).circ(angel ? P : VI, x, 20, r - 3); if (angel) p.anel(B, x, 20, r - 4.5, 2.5).circ(VI, x, 20, 4); else { for (let k = -10; k <= 10; k += 5) p.linha('#d8eef0', 1, [x + k, 8], [x + k, 32]); p.circ(B, x - 5, 13, 4, 3); } } };
const lampada = (cor: string, tam = 1, dois = false): D => (p) => { p.circ(cor, 28, 14, 11 * tam).circ(shade(cor, 0.6), 24, 11, 3 * tam).traco(LJ, 1, 'M24 22L25 15L28 18L31 15L32 22').ret(L, 22, 22, 12, 11, 1).ret(C, 22, 26, 12, 2).ret(C, 22, 30, 12, 1).ret(G, 25, 33, 6, 3); p.ret(C, 19, 25, 3, 2); if (dois) p.ret(G, 24, 34, 3, 3).ret(G, 30, 34, 3, 3); };
const bateria = (texto: string): D => (p) => { p.ret(O, 7, 11, 42, 26, 2).ret(G, 8, 12, 40, 24, 1).ret(M, 8, 12, 40, 5).ret(AZ, 11, 20, 34, 13).texto(AM, texto, 28, 26, 8).ret(VM, 12, 5, 8, 7, 1).ret(C, 36, 5, 8, 7, 1).ret(B, 14, 8, 4, 1).ret(B, 15.5, 6.5, 1, 4).ret(O, 38, 8, 4, 1); };
const caboGrosso = (cor: string, tranca = false): D => (p) => { p.traco(O, 7, 'M9 30C10 4 44 36 47 9').traco(cor, 5, 'M9 30C10 4 44 36 47 9'); if (tranca) for (const [x, y] of [[11, 22], [16, 17], [22, 18], [28, 20], [34, 22], [41, 20], [45, 15]]) p.linha(B, 1, [x - 1, y - 2], [x + 2, y + 2]); for (const [x, y] of [[9, 32], [47, 7]]) p.circ(L, x, y, 5).circ(G, x, y, 2); };
const caboFino = (cor = P): D => (p) => { p.traco(cor, 3, 'M8 32C2 4 34 -2 40 12S22 38 18 24S40 14 50 30').linha(L, 2, [8, 32], [8, 38]).linha(L, 2, [50, 30], [52, 37]).ret(C, 5, 28, 6, 6, 1).ret(C, 47, 26, 6, 6, 1); };
const mangueira = (cor: string, metal = false): D => (p) => { p.traco(O, 8, 'M8 30C8 2 48 2 48 30').traco(cor, 6, 'M8 30C8 2 48 2 48 30').traco(shade(cor, 0.35), 1, 'M10 26C12 6 44 6 46 26'); if (metal) for (const x of [8, 48]) p.ret(CBc, x - 5, 28, 10, 5, 1).ret(CB, x - 3, 33, 6, 5); else for (const x of [8, 48]) p.circ(O, x, 31, 4, 2); };
const velas = (n = 4): D => (p) => { for (let i = 0; i < n; i++) { const x = 28 + (i - (n - 1) / 2) * 12; p.ret(L, x - 1.5, 2, 3, 5).ret(B, x - 3, 6, 6, 12, 1).ret(L, x + 1, 7, 1, 10).ret(C, x - 5, 17, 10, 6, 1).ret(M, x - 3, 23, 6, 9); for (let y = 24; y < 32; y += 2) p.ret(L, x - 3, y, 6, 1); p.ret(L, x - 1, 32, 2, 3).ret(C, x - 1, 36, 4, 1); } };
const distribuidor = (x = 28): D => (p) => { p.ret(C, x - 5, 24, 10, 13, 1).ret(M, x - 9, 17, 18, 8, 1).ret('#7a4a2a', x - 11, 9, 22, 10, 3).ret('#94602f', x - 9, 10, 6, 3, 1); for (const k of [-8, -3, 2, 7]) p.ret(P, x + k - 1.5, 3, 4, 7, 1); };
const carburador = (x: number): D => (p) => { p.ret(M, x - 9, 32, 18, 5, 1).ret(C, x - 7, 10, 14, 23, 2).ret(L, x - 5, 12, 3, 18).ret(M, x - 8, 4, 16, 7, 2).circ(G, x, 5, 6, 2).ret(L, x + 6, 15, 8, 13, 1).circ(CBc, x + 10, 21, 2).linha(CB, 2, [x - 7, 25], [x - 13, 28]).circ(CBc, x - 4, 29, 1.5); };
const juntas = (n: number, cor = PP): D => (p) => { for (let i = 0; i < n; i++) { const x = 28 + (i - (n - 1) / 2) * 24; p.ret(O, x - 11, 8, 22, 24, 6).ret(cor, x - 10, 9, 20, 22, 5).ret(B, x - 6, 13, 12, 14, 4).circ(O, x - 7, 12, 1).circ(O, x + 7, 28, 1); } };
const bucha = (cor: string, metal: boolean): D => (p) => { p.ret(shade(cor, -0.3), 14, 10, 26, 22, 4).circ(shade(cor, -0.3), 40, 21, 6, 11).circ(cor, 15, 21, 7, 12).circ(metal ? L : B, 15, 21, 4, 7).circ(O, 15, 21, 2.5, 5).ret(shade(cor, 0.3), 22, 12, 16, 2); };
const anelDentado = (cor: string, r: number, d: number, x = 28): D => (p) => { for (let i = 0; i < d; i++) { const a = (i * 2 * Math.PI) / d; p.circ(cor, x + Math.cos(a) * r, 20 + Math.sin(a) * r, 2); } p.anel(cor, x, 20, r - 2, 5).anel(shade(cor, 0.4), x, 20, r - 3, 1.5); };
const engrenagem = (x: number, y: number, r: number, cor = C): D => (p) => { for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; p.circ(cor, x + Math.cos(a) * r, y + Math.sin(a) * r, 2); } p.circ(cor, x, y, r).circ(shade(cor, 0.35), x, y, r - 3).circ(G, x, y, 2.5); };
const alavanca = (curta: boolean): D => (p) => { p.ret(M, 14, 31, 28, 6, 2).circ(P, 28, 30, 9, 5); const t = curta ? 14 : 6; p.linha(L, 3, [28, 30], [31, t]).circ(P, 31, t, 5).circ(VM, 30, t - 1, 2); if (curta) p.ret(AM, 25, 21, 8, 5, 1); };
const fone = (x: number, r: number): D => (p) => { p.circ(O, x, 20, r).circ(M, x, 20, r - 1).circ(P, x, 20, r - 3).circ(G, x, 20, r - 6).circ(L, x, 20, 2.5); };
const mostrador = (t: string, ang: number): D => (p) => { p.circ(O, 28, 20, 19).circ(L, 28, 20, 18).circ(P, 28, 20, 15); for (let i = 0; i < 9; i++) { const a = 2.4 + i * 0.57; p.linha(B, 1, [28 + Math.cos(a) * 11, 20 + Math.sin(a) * 11], [28 + Math.cos(a) * 14, 20 + Math.sin(a) * 14]); } p.texto(B, t, 28, 28, 8).linha(LJ, 2, [28, 20], [28 + Math.cos(ang) * 11, 20 + Math.sin(ang) * 11]).circ(L, 28, 20, 2.5); };
const boia = (cor: string): D => (p) => { p.circ(C, 16, 9, 12, 5).circ(L, 16, 8, 10, 3).ret(CBc, 14, 2, 4, 5).linha(M, 3, [16, 12], [16, 30]).linha(L, 2, [16, 28], [40, 26]).ret(cor, 36, 19, 15, 13, 4).ret(shade(cor, 0.35), 38, 21, 10, 3, 1); };
const botaoPainel = (simb: D): D => (p) => { p.ret(M, 12, 14, 20, 14, 2).ret(CBc, 6, 16, 7, 3).ret(CBc, 6, 23, 7, 3).ret(L, 31, 17, 8, 8).circ(O, 43, 21, 10).circ(P, 43, 21, 9).circ(G, 41, 19, 5); simb(p); };
const lanterna: D = (p) => { p.circ(O, 28, 20, 13, 19).circ(L, 28, 20, 12, 18).circ(VM, 28, 25, 9, 11).circ(LJ, 28, 9, 7, 6).circ('#e2574d', 25, 22, 3, 5).circ(AM, 26, 8, 2).ret(L, 19, 14, 18, 1.5); };
const lonas = (n: number): D => (p) => { for (let i = 0; i < n; i++) { const x = i * 10; p.traco(O, 7, `M${10 + x} 34C${2 + x} 20 ${8 + x} 8 ${22 + x} 5`).traco(CB, 5, `M${10 + x} 34C${2 + x} 20 ${8 + x} 8 ${22 + x} 5`).traco(C, 2, `M${13 + x} 33C${7 + x} 21 ${12 + x} 11 ${23 + x} 8`); } };
const cilindroH = (comp: number, saidas: number): D => (p) => { const x = 28 - comp / 2; p.ret(O, x, 15, comp, 14, 3).ret(C, x + 1, 16, comp - 2, 12, 2).ret(L, x + 2, 17, comp - 4, 3).ret(P, x - 4, 17, 5, 10, 2).ret(P, x + comp - 1, 17, 5, 10, 2); for (let i = 0; i < saidas; i++) p.ret(CBc, x + 6 + i * 10, 9, 5, 7, 1).circ(G, x + 8.5 + i * 10, 9, 1.5); };
const amortecedor: D = (p) => { p.anel(C, 28, 4, 3, 2).linha(L, 3, [28, 7], [28, 18]).ret(P, 21, 9, 14, 4, 1).ret(AZ, 22, 14, 12, 20, 2).ret(AZc, 24, 15, 3, 18).anel(C, 28, 37, 2, 2); };
const caixaSom: D = (p) => { p.poli(PP, [4, 12], [52, 12], [54, 34], [2, 34]).poli(P, [6, 14], [50, 14], [52, 32], [4, 32]); for (const x of [16, 40]) p.circ(M, x, 23, 9, 8).circ(G, x, 23, 7, 6).circ(L, x, 23, 2); };
const modulo = (cor: string, texto: string): D => (p) => { p.ret(O, 5, 9, 46, 23, 2).ret(cor, 6, 10, 44, 21, 1); for (let x = 9; x < 48; x += 4) p.ret(shade(cor, 0.25), x, 10, 1.5, 21); p.ret(P, 15, 16, 26, 10, 1).texto(AM, texto, 28, 21, 8); for (let i = 0; i < 5; i++) p.ret(CBc, 12 + i * 7, 32, 3, 3); };
const camera: D = (p) => { p.ret(O, 20, 3, 33, 23, 2).ret(AZ, 22, 5, 29, 19).poli(VD, [22, 24], [30, 15], [43, 15], [51, 24]).linha(AM, 1, [26, 23], [32, 16]).linha(AM, 1, [47, 23], [41, 16]).ret(P, 3, 23, 18, 13, 3).circ(L, 12, 29, 5).circ(O, 12, 29, 3.5).circ(AZc, 11, 28, 1).traco(P, 2, 'M20 32C28 38 36 34 37 27'); };
const sensores: D = (p) => { for (let i = 0; i < 4; i++) p.circ(O, 9 + i * 12.5, 28, 6).circ(G, 9 + i * 12.5, 28, 5).circ(C, 9 + i * 12.5, 28, 2.5).traco(P, 1, `M${9 + i * 12.5} 22L${20 + i * 5} 14`); p.ret(P, 14, 3, 28, 12, 2).ret(VDc, 18, 6, 6, 6).ret(AM, 25, 6, 6, 6).ret(VM, 32, 6, 6, 6); };
const radio: D = (p) => { p.ret(O, 4, 9, 48, 22, 3).ret(L, 5, 10, 46, 20, 2).ret(P, 14, 12, 28, 8, 1).texto(AM, '89.1', 28, 16, 8); for (let i = 0; i < 5; i++) p.ret(CR, 15 + i * 5.4, 23, 4, 5, 1); for (const x of [9.5, 46.5]) p.circ(G, x, 20, 4).circ(L, x, 20, 2); };
const motorVidro = (n: number, sobra?: D): D => (p) => { for (let i = 0; i < n; i++) { const x = i * 24; p.linha(C, 3, [6 + x, 34], [24 + x, 10]).linha(L, 3, [6 + x, 10], [24 + x, 34]).ret(L, 4 + x, 6, 22, 3, 1).circ(M, 15 + x, 22, 6).circ(C, 15 + x, 22, 4).ret(P, 14 + x, 25, 7, 11, 2); } sobra?.(p); };
const maquinaVidro = (lado: string): D => (p) => { p.ret(L, 6, 4, 40, 4, 1).linha(C, 4, [10, 34], [40, 8]).linha(L, 4, [12, 8], [42, 34]).circ(M, 26, 21, 8).circ(C, 26, 21, 6); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.circ(C, 26 + Math.cos(a) * 9, 21 + Math.sin(a) * 9, 1.5); } p.circ(G, 26, 21, 2).texto(VM, lado, 50, 34, 8); };
const antena: D = (p) => { p.circ(M, 14, 34, 7, 3).ret(L, 11, 28, 6, 6, 1).linha(C, 3, [14, 28], [26, 18]).linha(L, 2, [26, 18], [38, 9]).linha(L, 1, [38, 9], [49, 1]).circ(L, 49, 2, 2); };
const chaveIgnicao: D = (p) => { p.ret(M, 5, 12, 20, 18, 3).circ(L, 26, 21, 9).circ(C, 26, 21, 7).ret(O, 25, 16, 2, 10).ret(C, 28, 19, 12, 4).circ(AM, 45, 21, 7).circ(B, 47, 21, 2).ret(CBc, 1, 15, 5, 3).ret(CBc, 1, 23, 5, 3); };
const escovas: D = (p) => { for (const x of [16, 40]) p.ret(G, x - 5, 20, 10, 15, 1).ret(M, x - 3, 21, 3, 13).traco(CB, 2, `M${x} 20C${x - 8} 12 ${x + 8} 10 ${x} 4`).circ(CBc, x, 4, 3).circ(G, x, 4, 1); };
const terminais: D = (p) => { for (const [x, c] of [[15, VM], [41, P]] as [number, string][]) p.circ(L, x, 14, 9).circ(G, x, 14, 4.5).ret(L, x - 4, 21, 8, 14, 1).ret(c, x - 6, 28, 12, 9, 1).parafuso(x + 8, 9, 2); };
const fusiveis: D = (p) => { [B, VM, B, AZc, B, VM].forEach((c, i) => p.ret(CBc, 5 + i * 8, 8, 6, 24, 2).ret(c, 5.5 + i * 8, 12, 5, 16, 1).ret(CB, 7.5 + i * 8, 12, 1, 16)); };
const luzTeto: D = (p) => { p.ret(L, 5, 10, 46, 19, 6).ret(B, 8, 13, 40, 13, 4); for (let i = 0; i < 6; i++) p.ret(AM, 12 + i * 6, 17, 3, 5, 1); p.linha(AM, 1, [14, 32], [11, 38]).linha(AM, 1, [28, 32], [28, 38]).linha(AM, 1, [42, 32], [45, 38]); };
const platinado: D = (p) => { p.ret(C, 6, 27, 40, 6, 2).circ(G, 12, 30, 2).circ(G, 40, 30, 2).ret(L, 26, 12, 3, 16).linha(CBc, 3, [10, 14], [44, 9]).ret(PP, 7, 11, 8, 12, 1).circ(L, 28, 12, 3).circ(L, 40, 12, 3).ret(C, 38, 14, 5, 14, 1).traco(P, 2, 'M44 9C54 10 52 20 48 24'); };
const condensador: D = (p) => { p.ret(L, 10, 13, 26, 14, 3).ret(B, 11, 15, 24, 3).ret(C, 18, 26, 12, 9, 1).circ(G, 24, 31, 2).traco(P, 3, 'M36 20C48 20 42 34 51 33').circ(CBc, 51, 33, 3).circ(G, 51, 33, 1); };
const cabosVela: D = (p) => { ['M8 6C10 30 20 34 26 34', 'M20 6C20 24 24 30 30 34', 'M34 6C34 20 32 28 34 34', 'M48 6C46 26 42 32 38 34'].forEach((d) => p.traco(P, 3, d)); for (const x of [8, 20, 34, 48]) p.ret(VM, x - 3, 2, 6, 9, 2).ret(L, x - 1, 0, 2, 3); p.ret('#7a4a2a', 23, 32, 19, 6, 2); };
const bomba: D = (p) => { p.poli(C, [12, 26], [44, 26], [40, 33], [16, 33]).ret(M, 22, 32, 12, 6, 1).circ(L, 28, 20, 15, 8).circ(C, 28, 16, 13, 7).circ(L, 28, 13, 9, 5).parafuso(28, 13, 2).ret(CBc, 3, 15, 12, 4, 1).ret(CBc, 41, 15, 12, 4, 1); };
const filtroComb: D = (p) => { p.ret(P, 1, 18, 12, 4, 1).ret(P, 43, 18, 12, 4, 1).ret(C, 10, 11, 5, 18, 2).ret(C, 41, 11, 5, 18, 2).ret(VI, 14, 10, 28, 20, 2).ret(CR, 19, 14, 18, 12, 1); for (let x = 21; x < 37; x += 3) p.ret(PP, x, 14, 1, 12); p.ret('#d8eef0', 15, 11, 26, 2); };
const filtroAr: D = (p) => { p.circ(O, 28, 27, 22, 9).circ(LJ, 28, 26, 21, 8).ret(CR, 7, 14, 42, 13); for (let x = 8; x < 49; x += 3) p.ret(PP, x, 14, 1, 14); p.circ(LJ, 28, 14, 21, 8).circ(P, 28, 14, 13, 4); };
const cruzeta: D = (p) => { p.ret(C, 2, 15, 18, 10, 2).ret(C, 36, 15, 18, 10, 2).ret(L, 3, 16, 16, 3).ret(L, 37, 16, 16, 3).circ(P, 28, 20, 12).circ(G, 28, 20, 9).linha(L, 4, [28, 10], [28, 30]).linha(L, 4, [18, 20], [38, 20]).circ(M, 28, 20, 3); };
const chapaGuia: D = (p) => { p.poli(C, [8, 8], [48, 8], [51, 33], [5, 33]).poli(L, [10, 10], [46, 10], [47, 14], [9, 14]).ret(O, 17, 17, 22, 3, 1).ret(O, 17, 14, 3, 14, 1).ret(O, 27, 14, 3, 14, 1).ret(O, 36, 14, 3, 14, 1).circ(G, 11, 29, 2).circ(G, 45, 29, 2); };
const embreagem: D = (p) => { p.circ(O, 20, 20, 17).circ(CB, 20, 20, 16).circ(CBc, 20, 20, 13).circ(C, 20, 20, 8).circ(G, 20, 20, 3); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; p.linha(CB, 1, [20 + Math.cos(a) * 9, 20 + Math.sin(a) * 9], [20 + Math.cos(a) * 15, 20 + Math.sin(a) * 15]).circ(AM, 20 + Math.cos(a + 0.5) * 6, 20 + Math.sin(a + 0.5) * 6, 1.2); } p.circ(O, 41, 23, 13).circ(M, 41, 23, 12).circ(C, 41, 23, 8); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.linha(G, 1, [41, 23], [41 + Math.cos(a) * 8, 23 + Math.sin(a) * 8]); } p.circ(O, 41, 23, 3); };
const rolamento = (x: number, r: number): D => (p) => { p.circ(O, x, 20, r).circ(L, x, 20, r - 1).circ(G, x, 20, r - 4); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.circ(B, x + Math.cos(a) * (r - 5.5), 20 + Math.sin(a) * (r - 5.5), 1.8); } p.circ(L, x, 20, r - 8).circ(O, x, 20, r - 11); };
const valvulas: D = (p) => { for (let i = 0; i < 4; i++) { const x = 9 + i * 12.5; p.ret(P, x - 2.5, 3, 5, 6, 1).ret(CBc, x - 1.5, 9, 3, 14).poli(P, [x - 2, 20], [x + 2, 20], [x + 5, 34], [x - 5, 34]).ret(G, x - 6, 33, 12, 3, 1); } };
const pivo: D = (p) => { p.linha(C, 6, [4, 30], [32, 18]).linha(L, 2, [5, 28], [30, 17]).circ(M, 37, 18, 9).circ(C, 37, 17, 7).poli(P, [31, 10], [43, 10], [40, 5], [34, 5]).ret(L, 35, 0, 4, 7).circ(G, 37, 17, 2); for (let x = 5; x < 18; x += 3) p.linha(M, 1, [x, 27 - (x - 5) * 0.4], [x + 2, 32 - (x - 5) * 0.4]); };
const caixaDirecao: D = (p) => { p.ret(M, 8, 18, 28, 15, 4).ret(C, 10, 19, 24, 5, 2).linha(L, 5, [32, 18], [51, 4]).ret(C, 15, 11, 12, 8, 1).parafuso(21, 14, 2).ret(G, 16, 32, 9, 6, 1).circ(G, 12, 29, 1.5).circ(G, 32, 29, 1.5); };
const flangeAP: D = (p) => { p.poli(C, [12, 3], [42, 3], [51, 16], [47, 35], [9, 35], [4, 16]).poli(L, [14, 5], [40, 5], [44, 9], [11, 9]).circ(O, 28, 20, 11).circ(B, 28, 20, 10); for (const [x, y] of [[13, 8], [42, 8], [47, 18], [9, 18], [13, 31], [43, 31]]) p.circ(O, x, y, 2); p.texto(O, 'AP', 28, 20, 8); };
const radiador: D = (p) => { p.ret(P, 4, 3, 48, 5, 1).ret(P, 4, 33, 48, 5, 1).ret(L, 5, 8, 46, 25); for (let x = 7; x < 51; x += 3) p.ret(C, x, 8, 1, 25); p.circ(P, 28, 20, 11).circ(G, 28, 20, 9); for (let i = 0; i < 5; i++) { const a = i * 1.257; p.linha(L, 3, [28, 20], [28 + Math.cos(a) * 7, 20 + Math.sin(a) * 7]); } p.circ(VM, 28, 20, 2.5).ret(P, 0, 9, 6, 4); };
const fios = (cores: string[], extra?: D): D => (p) => { cores.forEach((c, i) => p.traco(c, 2.5, `M4 ${10 + i * 5}C20 ${2 + i * 8} 32 ${34 - i * 5} 52 ${8 + i * 5}`)); p.ret(P, 0, 7, 7, cores.length * 5 + 1, 1).ret(P, 49, 5, 7, cores.length * 5 + 1, 1); extra?.(p); };
const borracha: D = (p) => { p.traco(O, 7, 'M8 35L8 18C10 8 20 5 30 5L48 5L48 35Z').traco(G, 5, 'M8 35L8 18C10 8 20 5 30 5L48 5L48 35Z').traco(M, 1, 'M8 33L8 18C10 8 20 5 30 5L46 5'); };
const canaleta: D = (p) => { for (const x of [0, 12]) p.traco(O, 6, `M${8 + x} 36L${8 + x} 14C${10 + x} 6 ${20 + x} 4 ${40 + x} 4`).traco(G, 4, `M${8 + x} 36L${8 + x} 14C${10 + x} 6 ${20 + x} 4 ${40 + x} 4`).traco(CR, 1, `M${8 + x} 36L${8 + x} 14C${10 + x} 6 ${20 + x} 4 ${40 + x} 4`); };
const manivela: D = (p) => { p.circ(M, 14, 13, 9).circ(L, 14, 13, 8).circ(C, 14, 13, 4).linha(C, 7, [16, 15], [40, 28]).linha(L, 4, [16, 14], [40, 27]).circ(P, 42, 27, 7).circ(G, 41, 25, 4); };
const fechadura: D = (p) => { p.ret(C, 10, 5, 26, 30, 2).ret(L, 12, 7, 22, 4).circ(G, 23, 21, 6).circ(L, 23, 21, 3).ret(M, 35, 13, 10, 13, 1).ret(L, 43, 15, 8, 6, 2).circ(G, 14, 31, 1.5).circ(G, 32, 31, 1.5).linha(L, 2, [23, 21], [15, 14]); };
const macaneta: D = (p) => { p.ret(L, 6, 12, 42, 9, 4).ret(B, 9, 13, 34, 2, 1).circ(C, 12, 21, 7).circ(L, 12, 21, 5).ret(O, 11, 18, 2, 6).ret(C, 40, 19, 7, 7, 1).circ(AM, 42, 33, 4).ret(AM, 24, 32, 16, 2).ret(AM, 26, 33, 2, 4); };
const presilhas: D = (p) => { for (let i = 0; i < 8; i++) { const x = 9 + (i % 4) * 12.5, y = i < 4 ? 8 : 26; p.circ(i % 2 ? B : AM, x, y, 5, 2.5).poli(i % 2 ? L : LJ, [x - 2.5, y + 2], [x + 2.5, y + 2], [x, y + 11]); } };
const trilho: D = (p) => { for (const y of [8, 23]) { p.ret(M, 3, y, 50, 9, 1).ret(L, 3, y, 50, 3).ret(C, 14, y - 3, 26, 5, 1); for (let x = 7; x < 52; x += 6) p.ret(O, x, y + 5, 3, 2); } p.linha(P, 3, [40, 23], [51, 17]).circ(P, 51, 17, 3); };
const sensorOleo: D = (p) => { p.ret(CBc, 22, 24, 12, 13, 1); for (let y = 25; y < 37; y += 3) p.ret(CB, 22, y, 12, 1); p.poli(L, [17, 16], [39, 16], [37, 24], [19, 24]).ret(P, 21, 7, 14, 10, 2).ret(CBc, 26, 1, 4, 7); };
const escapamento: D = (p) => { p.traco(M, 5, 'M6 5C6 16 8 20 14 21').traco(M, 5, 'M50 5C50 16 48 20 42 21').ret(O, 8, 16, 40, 14, 6).ret('#7a5f50', 9, 17, 38, 12, 5).ret('#a3887a', 13, 18, 30, 3, 1).linha(L, 4, [20, 30], [20, 38]).linha(L, 4, [36, 30], [36, 38]); };
const coxim: D = (p) => { for (const x of [14, 42]) p.ret(C, x - 11, 6, 22, 6, 1).ret(P, x - 8, 11, 16, 17, 3).ret(G, x - 6, 13, 3, 13).ret(C, x - 11, 27, 22, 6, 1).ret(L, x - 1.5, 1, 3, 6).ret(L, x - 1.5, 33, 3, 6); };
const latas: D = (p) => { p.curva(P, 'M6 34C6 10 16 3 28 3S50 10 50 34L38 34C38 24 34 20 28 20S18 24 18 34Z').curva(G, 'M10 30C10 14 18 7 28 7S42 11 45 20C38 12 32 11 28 11S14 14 10 30Z').parafuso(12, 30, 2).parafuso(44, 30, 2).parafuso(28, 15, 2); };
const tanque: D = (p) => { p.poli(O, [3, 13], [14, 5], [52, 5], [53, 28], [45, 36], [3, 34]).poli(M, [4, 14], [14, 6], [51, 6], [43, 14]).poli(P, [4, 14], [43, 14], [44, 35], [4, 33]).poli(G, [43, 14], [51, 6], [52, 28], [45, 35]).circ(L, 26, 10, 6, 2.5).ret(M, 8, 19, 30, 2).ret(M, 8, 26, 30, 2); };
const controle = (sirene: boolean): D => (p) => { p.ret(P, 3, 6, 15, 26, 5).circ(VM, 10.5, 13, 3).circ(L, 10.5, 21, 3).ret(O, 22, 12, 14, 20, 1).ret(G, 23, 13, 12, 18).texto(VDc, 'on', 29, 21, 8); if (sirene) p.poli(P, [40, 17], [44, 17], [53, 9], [53, 33], [44, 25], [40, 25]).ret(VM, 38, 17, 4, 8); else for (const x of [41, 49]) p.ret(M, x - 3, 14, 7, 16, 1).linha(L, 2, [x, 14], [x, 5]); };
const atuador: D = (p) => { p.ret(O, 8, 13, 28, 17, 2).ret(P, 9, 14, 26, 15, 1).ret(M, 11, 16, 22, 3).ret(L, 35, 19, 14, 4).anel(L, 50, 21, 3, 2).circ(G, 12, 26, 1.5).traco(AZc, 2, 'M9 24C2 26 4 34 12 37').traco(VDc, 2, 'M9 27C4 30 8 36 16 37'); };
const chaveSeta: D = (p) => { p.circ(O, 15, 22, 12).circ(C, 15, 22, 11).circ(P, 15, 22, 7).linha(O, 5, [23, 18], [48, 8]).linha(L, 3, [23, 18], [48, 8]).circ(P, 49, 8, 5).circ(G, 48, 7, 2); [LJ, VM, AZc].forEach((c, i) => p.traco(c, 2, `M${11 + i * 4} 32C${11 + i * 4} 37 ${20 + i * 5} 34 ${24 + i * 6} 38`)); };
const soquete: D = (p) => { p.ret(C, 8, 8, 18, 22, 3).circ(L, 17, 9, 9, 4).circ(G, 17, 9, 6, 2.5).ret(M, 6, 20, 22, 4, 1).traco(LJ, 2.5, 'M17 30C20 40 36 34 38 22').traco(P, 2.5, 'M21 30C26 38 42 36 46 22').ret(B, 35, 14, 15, 9, 1).ret(CBc, 38, 11, 3, 4).ret(CBc, 44, 11, 3, 4); };
const parafusos = (tipo: 'esf' | 'con' | 'longo'): D => (p) => { const c = tipo === 'longo' ? 21 : tipo === 'con' ? 9 : 14; for (let i = 0; i < 5; i++) { const x = 8 + i * 10; p.ret(L, x - 4, 4, 8, 6, 1).ret(C, x - 4, 7, 8, 3); if (tipo === 'esf') p.circ(C, x, 11, 5, 3); else p.poli(C, [x - 5, 10], [x + 5, 10], [x + 2, 14], [x - 2, 14]); p.ret(M, x - 2, 13, 4, c); for (let y = 14; y < 13 + c; y += 2) p.ret(L, x - 2, y, 4, 1); } };
const calibrador: D = (p) => { p.circ(O, 20, 16, 14).circ(VM, 20, 16, 13).circ(B, 20, 16, 10).linha(O, 1, [13, 20], [11, 21]).linha(O, 1, [13, 11], [12, 10]).linha(O, 1, [20, 8], [20, 6]).linha(O, 1, [27, 11], [29, 10]).linha(VM, 2, [20, 16], [25, 10]).circ(O, 20, 16, 2).texto(O, 'psi', 20, 22, 8).traco(P, 4, 'M30 25C40 36 50 30 48 16').ret(CBc, 45, 8, 6, 9, 1); };
const politriz: D = (p) => { p.ret(O, 8, 7, 34, 13, 5).ret(LJ, 9, 8, 32, 11, 4).ret(AM, 12, 9, 22, 3, 1).ret(P, 38, 9, 15, 7, 3).ret(P, 13, 19, 11, 6, 1).circ(B, 18, 28, 14, 5).circ(AM, 18, 31, 14, 4).ret(AZ, 38, 20, 9, 17, 2).ret(B, 39, 26, 7, 6).ret(L, 40, 17, 5, 4); };
const boinaLa: D = (p) => { p.circ(CR, 28, 20, 18); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 3 + (i % 7) * 2.3; p.circ(i % 2 ? B : PPc, 28 + Math.cos(a) * r, 20 + Math.sin(a) * r, 2.5); } p.circ(P, 28, 20, 3); };
const fita: D = (p) => { p.circ(O, 25, 20, 17).circ(AZc, 25, 20, 16).circ(AZ, 25, 20, 12).circ(PP, 25, 20, 9).circ(B, 25, 20, 7).poli(AZc, [25, 32], [52, 32], [54, 37], [25, 37]).ret('#7fb0d0', 28, 33, 22, 1); };
const flexD: D = mangueira(P, true);
const boxer: D = (p) => { p.ret(M, 16, 13, 24, 18, 3).circ(C, 28, 21, 9).circ(P, 28, 21, 6).circ(L, 28, 21, 2.5); for (const x of [4, 41]) { p.ret(M, x, 16, 11, 14, 1); for (let i = 0; i < 4; i++) p.ret(L, x + 1 + i * 2.6, 16, 1, 14); } p.circ(P, 28, 7, 10, 4).ret(G, 25, 8, 6, 6); };
const junto = (...ds: [D, number, number, number][]): D => (p) => { for (const [d, x, y, e] of ds) { p.g.save(); p.g.translate(x, y); p.g.scale(e, e); d(p); p.g.restore(); } };
const buzina: D = (p) => { p.circ(O, 24, 21, 17).circ(VM, 24, 21, 16).circ('#e2574d', 24, 21, 12).circ(VM, 24, 21, 9).circ(P, 24, 21, 5).circ(L, 24, 21, 2).poli(VM, [30, 6], [52, 2], [52, 17], [36, 14]).circ(P, 52, 9.5, 2.5, 7).ret(CBc, 6, 34, 6, 5); };
const corneta: D = (p) => { for (const [y, c] of [[10, 34], [25, 26]]) p.poli(L, [6, y], [c, y - 2], [c + 14, y - 8], [c + 14, y + 11], [c, y + 5], [6, y + 3]).poli(B, [8, y], [c, y - 1], [c + 12, y - 5], [c, y + 1]).circ(G, c + 14, y + 1.5, 2.5, 8); p.ret(VM, 1, 7, 7, 24, 2); };

const DESENHOS: Record<string, D> = {
  'buzina-caracol': buzina, 'buzina-dupla': junto([buzina, 0, 4, 0.62], [buzina, 23, 10, 0.62]), 'buzina-24v': corneta,
  'rele-buzina': caixinha(P, '40A'), 'rele-alerta': caixinha(AM, '12V'), 'rele-farol': junto([caixinha(P, '30A'), -4, 2, 0.8], [fios([VM, AM, P]), 26, 10, 0.55]),
  'motor-limpador': motorzinho('12V'), 'motor-limpador-6v': motorzinho('6V'),
  palheta: (p) => { for (const y of [12, 27]) p.linha(P, 3, [4, y + 3], [52, y + 3]).linha(L, 2, [9, y], [47, y]).linha(C, 2, [18, y - 1], [28, y - 5], [38, y - 1]).ret(G, 25, y - 7, 6, 4, 1); },
  'braco-limpador': braco(true), 'mola-braco-limpador': mola(L, 2), 'braco-limpador-universal': braco(false, 1),
  'farol-angel': farol(true), 'farol-original': farol(false), 'lampada-h4': (p) => { p.ret(VI, 5, 15, 24, 10, 5).ret(B, 8, 17, 12, 2, 1).linha(LJ, 1, [12, 20], [24, 20]).circ(L, 32, 20, 4, 13).ret(C, 34, 12, 8, 16, 1).ret(CBc, 42, 13, 9, 3).ret(CBc, 42, 19, 9, 3).ret(CBc, 42, 25, 9, 3); },
  'bateria-45': bateria('45 Ah'), 'bateria-60': bateria('60 Ah'), 'cabo-terra': caboGrosso(CB, true), 'cabo-positivo': caboGrosso(VM), 'kit-fusiveis': fusiveis, 'luz-interna-led': luzTeto,
  'kit-alternador-fusca': alternador(true), 'alternador-gol-ap': alternador(false, true), 'alternador-sem-kit': alternador(false), 'dinamo-recondicionado': cilindroMotor(M, true), 'regulador-externo': caixinha(M, 'REG', true),
  'correia-fusca': correia(P), 'correia-universal': correia(G, true), 'correia-ventoinha': junto([correia(P), 0, 4, 0.9], [(p) => p.ret(B, 36, 2, 20, 11, 1).texto(O, 'VW', 46, 7, 8), 0, 0, 1]),
  platinado, condensador, 'bobina-12v': bobina(AZ, '12V'), 'bobina-6v': bobina(M, '6V'), 'jogo-velas': velas(), 'cabos-vela': cabosVela,
  'modulo-ignicao': junto([distribuidor(12), 0, 0, 1], [modulo(AZ, 'CDI'), 24, 10, 0.58]),
  'carburador-30pic': carburador(27), 'carburador-dupla': junto([carburador(16), -2, 2, 0.95], [carburador(16), 25, 2, 0.95]), 'bomba-combustivel': bomba,
  'kit-reparo-carb': (p) => { juntas(1)(p); p.circ(CBc, 8, 12, 4).circ(G, 8, 12, 1.5).circ(CBc, 8, 26, 3).linha(CBc, 3, [46, 8], [50, 22]).anel(P, 47, 31, 4, 2); }, 'filtro-combustivel': filtroComb,
  'bucha-varao': bucha(CR, false), 'bucha-bandeja': bucha(G, true), 'bucha-amortecedor': junto([bucha(P, true), 0, 6, 0.6], [bucha(P, true), 24, 10, 0.6]),
  'acoplamento-cambio': cruzeta, 'chapa-guia': chapaGuia, 'quick-shifter': alavanca(true), 'kit-embreagem': embreagem, 'sincronizador-3a': anelDentado(CBc, 15, 24),
  'oleo-cambio': garrafa(VD, AM, '90'), 'cabo-embreagem': caboFino(), 'lonas-freio': lonas(4), 'cilindro-mestre': cilindroH(40, 3), 'flexivel-freio': flexD,
  'som-bagagito': caixaSom, 'modulo-som': modulo(M, '4 CH'), 'camera-re': camera, 'sensor-estacionamento': sensores, 'radio-retro': radio, 'mecanismo-vidro': motorVidro(2), antena,
  'boia-combustivel': boia(CBc), 'marcador-instrumento': mostrador('R 1/2', -0.9), 'boia-gol': (p) => { p.ret(P, 8, 4, 18, 32, 3).ret(G, 10, 6, 4, 28).circ(M, 17, 4, 12, 3).linha(L, 2, [25, 24], [44, 30]).ret(P, 40, 26, 12, 8, 2).ret(AZc, 13, 0, 9, 4); },
  'chave-ignicao': chaveIgnicao, 'motor-arranque': cilindroMotor(G, false), 'motor-arranque-ap': (p) => { cilindroMotor(AZ, false)(p); p.texto(B, 'AP', 28, 22, 8); },
  'interruptor-limpador': botaoPainel((p) => p.traco(B, 1, 'M38 25C39 16 47 16 48 25').linha(B, 1, [43, 25], [46, 18])), 'interruptor-luz': botaoPainel((p) => p.circ(AM, 43, 21, 3)),
  'lanterna-traseira': lanterna, 'lampada-painel': lampada(B, 0.6), 'lampada-lanterna': lampada(VI, 1, true), 'lampada-seta': lampada(LJ), 'escovas-dinamo': escovas, 'terminal-bateria': terminais,
  'filtro-ar': filtroAr, 'junta-base-carb': (p) => { p.ret(O, 9, 10, 38, 20, 9).ret(PP, 10, 11, 36, 18, 8).circ(B, 28, 20, 7).circ(O, 15, 20, 2).circ(O, 41, 20, 2); }, 'mangueira-combustivel': mangueira(P),
  'oleo-motor': garrafa(AM, VM, '20W'), 'junta-tampa-valvula': (p) => { for (const y of [4, 21]) p.ret(PP, 4, y, 48, 14, 6).ret(B, 9, y + 4, 38, 6, 3); },
  'cilindro-roda': cilindroH(28, 1), 'fluido-freio': garrafa(B, AZ, 'DOT'), 'rolamento-roda': junto([rolamento(18, 17), 0, 0, 1], [rolamento(44, 12), 0, 4, 1]), amortecedor,
  'pneu-165': pneu(8), 'pneu-175-14': pneu(9), 'valvula-pneu': valvulas, 'terminal-direcao': pivo, 'caixa-direcao': caixaDirecao,
  'kit-quinta': (p) => { engrenagem(16, 22, 13)(p); engrenagem(40, 16, 9, CBc)(p); p.texto(VM, '5', 47, 33, 14); }, 'flange-ap': flangeAP, 'radiador-ap': radiador,
  'kit-fios-som': fios([VM, P, AZc], (p) => p.ret(AM, 22, 28, 14, 8, 2).ret(VM, 26, 30, 6, 4)),
  'maquina-vidro': maquinaVidro('E'), 'maquina-vidro-dir': maquinaVidro('D'), 'maquina-vidro-gol': junto([motorVidro(1), 14, 0, 1]), 'canaleta-vidro': canaleta, 'manivela-vidro': manivela, 'borracha-porta': borracha,
  'fechadura-porta': fechadura, 'macaneta-externa': macaneta, 'presilhas-forro': presilhas, 'trilho-banco': trilho, 'cabo-velocimetro': caboFino(G), 'sensor-pressao-oleo': sensorOleo, velocimetro: mostrador('km', -2.4),
  'graxa-rolamento': pote(AZ, 'graxa'), escapamento, 'coxim-motor': coxim, 'lata-refrigeracao': latas, 'cabo-freio-mao': (p) => { caboFino(C)(p); p.ret(VM, 3, 32, 10, 5, 1); }, 'kit-reparo-cilindro': (p) => { for (const [x, r] of [[12, 9], [31, 8], [47, 6]]) p.circ(P, x, 14, r).circ(G, x, 13, r - 3).circ(P, x, 13, r - 5); mola(L, 1)((p.g.save(), p.g.translate(8, 18), p.g.scale(0.7, 0.7), p)); p.g.restore(); },
  'tanque-combustivel': tanque, 'kit-vidro-eletrico-fusca': motorVidro(2, (p) => p.ret(O, 20, 28, 16, 11, 2).ret(B, 22, 30, 5, 7, 1).ret(B, 29, 30, 5, 7, 1)), 'kit-vidro-eletrico-universal': motorVidro(2, (p) => p.texto(VM, '?', 28, 34, 14)),
  'kit-trava-eletrica': controle(false), 'kit-alarme-trava': controle(true), 'atuador-trava': atuador, 'chave-seta': chaveSeta, 'soquete-seta': soquete,
  'kit-rodas-17-5x205': roda(5, 9, L), 'kit-aro17-adaptador-4x100': junto([roda(4, 5, C), -4, 0, 0.95], [flangeRoda(17, 5, 13, 4, 8), 28, 14, 0.62]), 'kit-disco-5x112-rodas': junto([roda(5, 5.5, L), -5, 0, 0.95], [disco(5), 27, 13, 0.62]),
  'kit-rodas-15-5x205-larga': roda(5, 9, CR), 'rodas-17-4x100-et35': roda(4, 5, B), 'rodas-17-5x112-et20': roda(5, 5.5, M), 'rodas-18-5x205-et0': roda(5, 9, P), 'rodas-17-5x205-et15': roda(5, 9, CBc), 'rodas-15-4x130': roda(4, 7, C),
  'adaptador-5x205-4x100-25': flangeRoda(17, 5, 13, 4, 8), 'adaptador-5x205-4x100-38': (p) => { p.circ(O, 32, 24, 17).circ(G, 32, 24, 16); flangeRoda(15, 5, 11.5, 4, 7)(p); }, 'adaptador-universal-sem-centro': (p) => { flangeRoda(17, 8, 13, 4, 8, M)(p); p.texto(VM, '?', 27, 20, 14); },
  'espacador-20': flangeRoda(17, 5, 12), 'tambores-5x112': (p) => { tambor(p); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.257; p.circ(O, 28 + Math.cos(a) * 6.5, 20 + Math.sin(a) * 6.5, 1.4); } }, 'kit-disco-5x205': junto([disco(5), 0, 0, 1], [(p) => p.texto(O, '205', 47, 5, 8), 0, 0, 1]), 'kit-disco-gol-4x100': disco(4),
  'pneu-195-55-17': pneu(6), 'pneu-185-55-17': pneu(5.5), 'pneu-225-45-17': pneu(5), 'pneu-205-40-17': pneu(4), 'kit-pneus-195-55-17': pneu(6, 3), 'kit-pneus-estreitos-17': pneu(5.5, 3),
  'parafusos-roda-esfericos': parafusos('esf'), 'parafusos-roda-conicos-curtos': parafusos('con'), 'parafusos-roda-longos': parafusos('longo'), 'kit-adaptador-fino-correto': junto([flangeRoda(17, 5, 13, 4, 8), -5, 1, 0.95], [parafusos('esf'), 30, 12, 0.5]), 'calibrador-pneu': calibrador,
  'kit-polimento-fusca': politriz, 'massa-corte-forte': pote(VM, 'corte'), 'boina-la-agressiva': boinaLa, 'cera-carnauba': pote(AM, 'cera'), 'fita-mascaramento': fita,
  'kit-chicote-completo': junto([fios([VM, AZc, AM, VDc, P]), 0, 0, 1], [caixinha(P, '40A'), 18, 18, 0.5]), 'kit-revisao-motor-completa': junto([boxer, 0, 0, 1], [velas(2), 24, 20, 0.5]), 'kit-freios-completos': junto([tambor, -6, 0, 0.95], [lonas(1), 30, 0, 0.7], [cilindroH(28, 1), 26, 20, 0.5]),
  'kit-cambio-completo': (p) => { engrenagem(13, 25, 11)(p); anelDentado(CBc, 9, 16, 34)(p); p.ret(CR, 44, 24, 9, 12, 2).circ(O, 48, 24, 2); },
};
const prontas = new Map<string, string>();
/** Imagem do produto, já em pixel art, pronta para um <img>. */
export function fotoTela(id: string): HTMLCanvasElement { const p = new Pincel(W, H); (DESENHOS[id] ?? caixinha(PP, '68', false))(p); return p.pronto(O); }
export function fotoPeca(id: string): string {
  let url = prontas.get(id);
  if (!url) prontas.set(id, url = fotoTela(id).toDataURL());
  return url;
}
export const temFoto = (id: string): boolean => id in DESENHOS;
