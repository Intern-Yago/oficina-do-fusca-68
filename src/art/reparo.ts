import { Pincel } from './pincel';
import { desenharServico, ferramentaPesada } from './servicos';
import { REPAROS, type Ferr, type Gesto, type IdReparo, type Ponto } from '../data/reparos';

const O = '#1d1519', G = '#3d383f', M = '#5c5a63', C = '#8b8e96', L = '#c3c8cc', B = '#f2f1e6', AM = '#ffc629', VM = '#c2272d', VD = '#5fbf80', MA = '#7a4a2c', PELE = '#d99a6c';
/** `k`: andamento do gesto (0 a 1, passa de 1 se apertar demais). `pos`: peça que está na mão. */
export interface Visao { i: number; k: number; ang: number; pos: Ponto | null; mm: number; came: number; ferr: Ferr; cursor: Ponto | null; lamina: '' | 'solta' | 'presa' | 'justa'; marca: boolean; /** Pontos já tocados. */ feitos: number[]; /** Calços entre as metades da polia. */ n: number; pego: boolean }
/** Abertura do platinado pelo ângulo do eixo: quatro ressaltos. */
export const abertura = (came: number): number => Math.max(0, Math.cos(came * 4));
const roda = (x: number, y: number, r: number, a: number): Ponto => [x + Math.cos(a) * r, y + Math.sin(a) * r];

export function desenharReparo(c: HTMLCanvasElement, id: IdReparo, v: Visao): void {
  const p = new Pincel(320, 180), gs = REPAROS[id].gestos, g: Gesto | undefined = gs[v.i], feito = (n: string) => gs.findIndex((x) => x.id === n) < v.i && gs.some((x) => x.id === n), agora = (n: string) => g?.id === n;
  const no = (n: string, em: Ponto): Ponto => (agora(n) && v.pos ? v.pos : em);
  if (id === 'velas') velas(p, v, g, feito, agora, no); else if (id.startsWith('platinado')) distribuidor(p, v, feito, agora, no); else desenharServico(p, id, v, g, feito, agora);
  if (g && v.marca && g.t !== 'toca' && g.t !== 'calco') {
    const alvo: Ponto = g.t === 'leva' ? (v.pos ? g.para : g.de) : g.em;
    if (g.t !== 'folga' || v.ferr !== 'lamina') p.anel(B, ...alvo, 30, 4).anel(AM, ...alvo, 30, 2);
    if (g.t === 'gira') { const s = g.sentido, a = s > 0 ? 0.2 : -0.2 + Math.PI, q = roda(...alvo, 30, a), d = 8; p.poli(O, [q[0] - d, q[1] - 3], [q[0] + d, q[1] - 3], [q[0], q[1] + 10]).poli(AM, [q[0] - d + 3, q[1] - 2], [q[0] + d - 3, q[1] - 2], [q[0], q[1] + 7]); }
  }
  if ((g?.t === 'gira' || g?.t === 'enche') && g.zona) {
    // Relógio do aperto
    p.ret(O, 268, 16, 22, 130, 3).ret(G, 270, 18, 18, 126, 2); const y = (k: number) => 144 - Math.min(1, k) * 126;
    p.ret(VM, 270, 18, 18, y(g.zona[1]) - 18).ret(VD, 270, y(g.zona[1]), 18, y(g.zona[0]) - y(g.zona[1])).poli(O, [262, y(v.k) - 6], [262, y(v.k) + 6], [274, y(v.k)]).poli(B, [264, y(v.k) - 3], [264, y(v.k) + 3], [271, y(v.k)]).texto(B, g.t === 'enche' ? 'nível' : 'aperto', 279, 158, 8);
  }
  if (v.cursor) ferramenta(p, v.ferr, v.cursor, !!v.pos);
  const x = c.getContext('2d')!; x.clearRect(0, 0, 320, 180); x.drawImage(p.pronto(), 0, 0);
}

type Teste = (n: string) => boolean; type No = (n: string, em: Ponto) => Ponto;
function velaDeFrente(p: Pincel, [x, y]: Ponto, a: number, velha: boolean): void {
  p.poli(O, ...[0, 1, 2, 3, 4, 5].map((i) => roda(x, y, 21, a + (i * Math.PI) / 3))).poli(L, ...[0, 1, 2, 3, 4, 5].map((i) => roda(x, y, 18, a + (i * Math.PI) / 3))).circ(C, x, y, 13).circ(velha ? '#d8c9a8' : B, x, y, 11).circ(C, x, y, 5).circ(O, x, y, 2);
}
function velas(p: Pincel, v: Visao, g: Gesto | undefined, feito: Teste, agora: Teste, no: No): void {
  // Cabeçote de alumínio com aletas, visto na direção da vela
  p.ret(G, 0, 0, 320, 180).ret(C, 18, 8, 190, 164, 6); for (let y = 14; y < 170; y += 11) p.ret(M, 18, y, 190, 5).ret(L, 18, y + 5, 190, 1);
  p.ret('#d9cfb4', 194, 100, 72, 58, 3).ret('#c4b896', 200, 112, 60, 2).ret('#c4b896', 200, 146, 60, 2);
  const c: Ponto = [118, 90];
  p.circ(O, ...c, 38).circ(L, ...c, 36).circ(C, ...c, 32).circ(M, ...c, 25).circ(O, ...c, 14);
  if (agora('folga')) {
    // A vela nova de lado, bem de perto
    p.ret(O, 40, 14, 158, 152, 4).ret('#2b3f4a', 42, 16, 154, 148, 3);
    p.ret(O, 88, 22, 62, 58, 2).ret(L, 90, 24, 58, 54, 1); for (let y = 28; y < 76; y += 8) p.ret(C, 90, y, 58, 4);
    p.ret(O, 107, 80, 24, 18, 2).ret(B, 109, 80, 20, 16, 1).ret(O, 113, 96, 12, 12).ret(C, 114, 96, 10, 11);
    const f = 107 + 4 + v.mm * 18; p.ret(O, 140, 78, 12, f - 66, 2).ret(C, 142, 78, 8, f - 69, 1).ret(O, 104, f - 1, 48, 12, 2).ret(C, 106, f + 1, 44, 8, 1).ret(L, 106, f + 1, 44, 2);
    if (v.lamina) { const lx = 74; p.ret(O, lx - 24, 107, v.lamina === 'presa' ? 52 : 82, 8, 1).ret(v.lamina === 'justa' ? VD : L, lx - 22, 109, v.lamina === 'presa' ? 48 : 78, 4); }
    return;
  }
  const temVela = !feito('tira') || feito('folga'), velha = !feito('tira'), giro = g?.t === 'gira' ? v.ang : 0;
  if (temVela) velaDeFrente(p, agora('rosca') || velha || feito('rosca') ? no('tira', c) : c, giro, velha);
  if (feito('tira')) { p.ret(O, 206, 118, 44, 16, 3).ret('#d8c9a8', 208, 120, 20, 12, 2).ret(C, 226, 120, 14, 12).ret(MA, 240, 122, 8, 8, 1); }
  // Cabo com a capa de borracha
  const q: Ponto = agora('cabo') && v.pos ? v.pos : agora('volta') && v.pos ? v.pos : !feito('cabo') || feito('volta') ? c : [44, 150], d = `M0 40C${q[0] * 0.3} 20 ${q[0] - 30} ${q[1] - 60} ${q[0]} ${q[1]}`;
  p.traco(O, 12, d).traco(G, 8, d).circ(O, ...q, 21).circ('#2b252b', ...q, 19).circ(G, q[0] - 4, q[1] - 5, 9);
}
function distribuidor(p: Pincel, v: Visao, feito: Teste, agora: Teste, no: No): void {
  const c: Ponto = [118, 90], came = v.came, abre = abertura(came);
  p.ret('#2b252b', 0, 0, 320, 180).ret(G, 0, 150, 320, 30).ret(M, 0, 150, 320, 3).ret('#d9cfb4', 186, 14, 74, 150, 3).ret('#c4b896', 192, 88, 62, 2);
  p.circ(O, ...c, 72).circ(C, ...c, 70).circ(L, ...c, 64).circ(M, ...c, 60).circ(C, c[0], c[1] + 2, 57);
  for (const s of [-1, 1]) p.ret(O, c[0] + s * 70 - 7, 80, 14, 20, 2).ret(L, c[0] + s * 70 - 5, 82, 10, 16, 1);
  // Condensador do lado de fora
  p.ret(O, 46, 144, 44, 18, 6).ret(L, 48, 146, 40, 14, 5).ret(C, 48, 154, 40, 4);
  const novo = feito('velho'), base = no(novo ? 'novo' : 'velho', novo && !feito('novo') ? [222, 90] : [150, 88]), noLugar = !agora('velho') && !(agora('novo')), dx = base[0] - 150, dy = base[1] - 88;
  // Folga exagerada no desenho para dar para ver
  const vao = (noLugar ? abre : 0) * (2 + v.mm * 14);
  p.poli(O, [136 + dx, 98 + dy], [176 + dx, 92 + dy], [174 + dx, 126 + dy], [142 + dx, 126 + dy]).poli('#a87b1a', [139 + dx, 101 + dy], [173 + dx, 95 + dy], [171 + dx, 123 + dy], [145 + dx, 123 + dy]);
  p.ret(O, 152 + dx, 60 + dy + 12, 12, 26, 1).ret('#a87b1a', 154 + dx, 62 + dy + 12, 8, 26).ret(novo ? L : MA, 147 + dx, 76 + dy, 7, 9, 1);
  p.linha(O, 9, [128 + dx, 116 + dy], [141 + dx - vao, 80 + dy]).linha(L, 5, [128 + dx, 116 + dy], [141 + dx - vao, 80 + dy]).ret(novo ? L : MA, 141 + dx - vao, 76 + dy, 6, 9, 1).circ(O, 128 + dx, 116 + dy, 5).circ(C, 128 + dx, 116 + dy, 3);
  if (v.lamina) p.ret(O, 142 - vao + vao / 2, 28, 8, v.lamina === 'presa' ? 42 : 66, 1).ret(v.lamina === 'justa' ? VD : B, 144 - vao + vao / 2, 28, 4, v.lamina === 'presa' ? 40 : 64);
  // Parafuso da base
  const pa = agora('solta') || agora('aperta') || (agora('folga') && v.ferr === 'fenda') ? v.ang : 0.6, [sx, sy] = [158, 116];
  if (!(feito('solta') && !feito('novo'))) p.circ(O, sx, sy, 9).circ(L, sx, sy, 7).linha(O, 2, roda(sx, sy, 6, pa), roda(sx, sy, -6, pa));
  // Eixo com quatro ressaltos
  p.circ(O, ...c, 20); const lobo = (r: number) => Array.from({ length: 24 }, (_, i): Ponto => { const a = (i * Math.PI) / 12; return roda(...c, r + Math.max(0, Math.cos((a - came) * 4)) * 4, a); });
  p.poli(L, ...lobo(13)).circ(C, ...c, 9).ret(O, c[0] - 1, c[1] - 9, 3, 6);
  const r = agora('rotor') ? no('rotor', c) : agora('rotor2') ? (v.pos ?? [222, 46]) : !feito('rotor') || feito('rotor2') ? c : ([222, 46] as Ponto);
  p.circ(O, ...r, 18).circ(MA, ...r, 16).poli(O, [r[0] - 8, r[1] - 8], [r[0] + 8, r[1] - 8], [r[0] + 6, r[1] - 34], [r[0] - 6, r[1] - 34]).poli(MA, [r[0] - 6, r[1] - 8], [r[0] + 6, r[1] - 8], [r[0] + 4, r[1] - 32], [r[0] - 4, r[1] - 32]).ret(AM, r[0] - 3, r[1] - 34, 6, 20);
  const t = agora('tampa') ? no('tampa', c) : agora('tampa2') ? (v.pos ?? [222, 134]) : !feito('tampa') || feito('tampa2') ? c : ([222, 134] as Ponto), k = t === c ? 1 : 0.62;
  p.circ(O, ...t, 66 * k).circ(MA, ...t, 63 * k).circ('#935d3a', t[0] - 3, t[1] - 4, 54 * k);
  for (let i = 0; i < 5; i++) { const q = i ? roda(...t, 40 * k, 0.8 + (i * Math.PI) / 2) : t; p.circ(O, ...q, 14 * k).circ(MA, ...q, 12 * k).circ(G, ...q, 7 * k); }
}
function ferramenta(p: Pincel, f: Ferr, [x, y]: Ponto, segura: boolean): void {
  if (ferramentaPesada(p, f, [x, y])) return;
  if (f === 'mao') { p.linha(O, 13, [x + 4, y + 7], [x + 16, y + 24]).ret(O, x + 8, y + 16, 38, 34, 9).linha(PELE, 9, [x + 5, y + 8], [x + 16, y + 24]).ret(PELE, x + 10, y + 18, 34, 30, 8); for (const k of [20, 28, 36]) p.linha('#b87950', 1.5, [x + k, y + (segura ? 18 : 22)], [x + k, y + 32]); return; }
  if (f === 'fenda') { p.linha(O, 6, [x, y], [x + 24, y + 24]).linha(L, 3, [x + 1, y + 1], [x + 24, y + 24]).linha(O, 15, [x + 24, y + 24], [x + 48, y + 48]).linha(VM, 11, [x + 26, y + 26], [x + 46, y + 46]); return; }
  if (f === 'vela' || f === 'boca') { p.linha(O, 12, [x, y], [x + 56, y + 30]).linha(L, 8, [x, y], [x + 54, y + 29]).circ(O, x, y, 14).circ(C, x, y, 12).circ(G, x, y, 6); return; }
  if (f === 'lamina') { p.linha(O, 9, [x, y], [x + 34, y + 20]).linha(L, 6, [x + 1, y], [x + 33, y + 19]).ret(O, x + 28, y + 12, 32, 18, 4).ret(M, x + 30, y + 14, 28, 14, 3); return; }
  p.linha(O, 8, [x, y], [x + 18, y + 14]).linha(L, 5, [x + 1, y + 1], [x + 18, y + 14]).circ(O, x + 20, y + 16, 7).circ(C, x + 20, y + 16, 5).linha(O, 9, [x + 22, y + 18], [x + 50, y + 28]).linha(VM, 6, [x + 23, y + 18], [x + 49, y + 28]).linha(O, 9, [x + 20, y + 20], [x + 36, y + 46]).linha(VM, 6, [x + 21, y + 21], [x + 35, y + 45]);
}
