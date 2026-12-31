import type { Pincel } from './pincel';
import type { Visao } from './reparo';
import type { Ferr, Gesto, IdReparo, Ponto } from '../data/reparos';
import { C, FUROS, JARRO, MACACO, PEDAL, POLIA, PORCAS, RESERV, RODAS, SANG } from '../data/servicosMao';
const O = '#1d1519', G = '#3d383f', M = '#5c5a63', K = '#8b8e96', L = '#c3c8cc', B = '#f2f1e6', AM = '#ffc629', VM = '#c2272d', VD = '#5fbf80', OLEO = '#8a5a1c', NOVO = '#d9a53a', PANO = '#d9cfb4', PELE = '#d99a6c', BOR = '#2b252b';
type Teste = (n: string) => boolean; interface Cena { p: Pincel; v: Visao; g?: Gesto; feito: Teste; agora: Teste }
const em = (c: Cena, n: string, x: Ponto): Ponto => (c.agora(n) && c.v.pos ? c.v.pos : x);
const pano = (p: Pincel): void => { p.ret(PANO, 192, 12, 72, 156, 3).ret('#c4b896', 198, 88, 60, 2); };
const sext = (p: Pincel, [x, y]: Ponto, r: number, a = 0, cor = L): void => { const h = (k: number): Ponto[] => [0, 1, 2, 3, 4, 5].map((i) => [x + Math.cos(a + (i * Math.PI) / 3) * k, y + Math.sin(a + (i * Math.PI) / 3) * k]); p.poli(O, ...h(r + 2)).poli(cor, ...h(r)).circ(K, x, y, r * 0.5); };

function rodaDe(p: Pincel, [x, y]: Ponto, k: number, parafusos: (i: number) => 0 | 1 | 2): void {
  p.circ(O, x, y, 70 * k).circ(BOR, x, y, 68 * k).circ(G, x, y, 58 * k).circ(O, x, y, 50 * k).circ(L, x, y, 48 * k).circ(K, x, y, 43 * k).circ(L, x, y, 24 * k).circ(M, x, y, 14 * k);
  FUROS.forEach(([fx, fy], i) => { const q: Ponto = [x + (fx - C[0]) * k, y + (fy - C[1]) * k], n = parafusos(i); p.circ(O, ...q, 8 * k); if (n && k === 1) sext(p, q, n === 2 ? 7 : 6, i, n === 2 ? L : AM); });
}
function roda(c: Cena, montar: boolean): void {
  const { p, v, feito, agora } = c, sobe = montar ? (agora('desce') ? 1 - v.k : feito('desce') ? 0 : 1) : agora('sobe') ? v.k : feito('sobe') ? 1 : 0, chao = 156 + Math.min(1, sobe) * 9;
  p.ret('#8fa7b0', 0, 0, 320, 180).ret('#2e7d6b', 0, 0, 320, 40).ret('#236354', 0, 36, 320, 6).circ(O, C[0], C[1], 84).ret('#8fa7b0', 0, 42, 320, 130).ret('#8b8881', 0, chao, 320, 40).ret(M, 0, chao, 320, 2);
  // Tambor atrás da roda
  p.circ(O, ...C, 48).circ(M, ...C, 46).circ(K, ...C, 40).circ(M, ...C, 16); FUROS.forEach((f) => p.circ(O, ...f, 6));
  if (!montar) {
    p.circ(O, 296, chao - 18, 20).circ(BOR, 296, chao - 18, 18).circ(L, 296, chao - 18, 9);
    const cal = em(c, 'calco', feito('calco') ? [274, chao - 6] : [30, 146]), cav = em(c, 'cavalete', feito('cavalete') ? [198, 140] : [30, 146]);
    if (feito('calco') || agora('calco')) p.poli(O, [cal[0] - 14, cal[1] + 7], [cal[0] + 12, cal[1] + 7], [cal[0] + 12, cal[1] - 12]).poli(AM, [cal[0] - 10, cal[1] + 5], [cal[0] + 10, cal[1] + 5], [cal[0] + 10, cal[1] - 8]);
    if (feito('cavalete') || agora('cavalete')) p.poli(O, [cav[0] - 16, cav[1] + 22], [cav[0] + 16, cav[1] + 22], [cav[0] + 5, cav[1] - 22], [cav[0] - 5, cav[1] - 22]).poli(VM, [cav[0] - 12, cav[1] + 20], [cav[0] + 12, cav[1] + 20], [cav[0] + 3, cav[1] - 20], [cav[0] - 3, cav[1] - 20]).ret(O, cav[0] - 10, cav[1] - 26, 20, 5);
  }
  if (!montar ? agora('sobe') || feito('sobe') : !feito('desce')) { const y = MACACO[1]; p.ret(O, MACACO[0] - 7, 40, 14, chao - 40).ret(K, MACACO[0] - 4, 42, 8, chao - 44).ret(O, MACACO[0] - 18, chao - 6, 36, 7, 2).ret(O, MACACO[0] - 14, y - 9, 28, 18, 3).ret(VM, MACACO[0] - 12, y - 7, 24, 14, 2); if (agora('sobe') || agora('desce')) p.linha(O, 7, [MACACO[0], y], [MACACO[0] + Math.cos(v.ang) * 26, y + Math.sin(v.ang) * 26]).linha(L, 3, [MACACO[0], y], [MACACO[0] + Math.cos(v.ang) * 25, y + Math.sin(v.ang) * 25]); }
  const fora = montar ? agora('poe') : feito('fora'), q: Ponto = agora(montar ? 'poe' : 'fora') ? (v.pos ?? (montar ? [226, 84] : C)) : fora ? [236, 60] : C, perto = Math.hypot(q[0] - C[0], q[1] - C[1]) < 40;
  const tem = (i: number): 0 | 1 | 2 => montar ? (feito('rosca') ? (feito('torque2') || (feito('torque') && v.feitos.includes(i)) || (agora('encosta') && v.feitos.includes(i)) ? 2 : 1) : agora('rosca') && v.feitos.includes(i) ? 1 : 0) : feito('tira') || (agora('tira') && v.feitos.includes(i)) ? 0 : feito('solta2') || (feito('solta') && v.feitos.includes(i)) ? 1 : 2;
  rodaDe(p, q, perto ? 1 : 0.55, tem);
  if (agora('solta') || agora('torque')) sext(p, FUROS[0], 7, v.ang);
}
function correia(c: Cena): void {
  const { p, v, g, feito, agora } = c;
  p.ret(G, 0, 0, 320, 180).ret(M, 14, 10, 170, 160, 6).ret('#4b4850', 20, 16, 158, 148, 4); for (let y = 24; y < 160; y += 14) p.ret(M, 24, y, 26, 6, 2); pano(p);
  if (g?.t === 'calco') {
    // Corte da polia: as duas metades, os calços e a correia vista de lado
    p.ret(O, 34, 14, 160, 152, 4).ret('#2b3f4a', 36, 16, 156, 148, 3); const n = v.n, w = n * 4, x = 92;
    p.ret(L, 48, 60, 130, 8).poli(O, [x - w / 2 - 2, 48], [x - w / 2 - 2, 80], [x - w / 2 - 24, 100], [x - w / 2 - 24, 28]).poli(K, [x - w / 2 - 4, 52], [x - w / 2 - 4, 76], [x - w / 2 - 22, 95], [x - w / 2 - 22, 33]).poli(O, [x + w / 2 + 2, 48], [x + w / 2 + 2, 80], [x + w / 2 + 24, 100], [x + w / 2 + 24, 28]).poli(K, [x + w / 2 + 4, 52], [x + w / 2 + 4, 76], [x + w / 2 + 22, 95], [x + w / 2 + 22, 33]);
    for (let i = 0; i < n; i++) p.ret(i % 2 ? AM : B, x - w / 2 + i * 4, 46, 3, 36); for (let i = 0; i < 6 - n; i++) p.ret(i % 2 ? AM : B, 146 + i * 4, 46, 3, 36); p.ret(O, 172, 50, 10, 28, 1).ret(L, 174, 52, 6, 24);
    const topo = 40 - (4 - n) * 4; p.poli(BOR, [x - 9, topo - 8], [x + 9, topo - 8], [x + 6, topo + 4], [x - 6, topo + 4]);
    p.texto(B, 'dentro', x, 106, 8).texto(B, 'fora', 158, 106, 8); const d = v.lamina ? 4 + n * 5 : 0;
    p.circ(K, 56, 138, 9).circ(K, 172, 138, 9).traco(BOR, 6, `M56 130Q114 ${130 + d * 2} 172 130`); if (v.lamina) p.ret(PELE, 108, 112, 12, 14 + d, 5).ret(v.lamina === 'justa' ? VD : B, 126, 126, 5, Math.max(2, d)).texto(B, `${((4 + n * 5) / 10).toFixed(1).replace('.', ',')} cm`, 66, 156, 8);
    return;
  }
  const baixo: Ponto = [118, 138]; p.circ(O, ...baixo, 30).circ(K, ...baixo, 28).circ(M, ...baixo, 20).circ(L, ...baixo, 7);
  const cor = (q: Ponto, cor: string): void => { const dx = q[0] - 118, dy = q[1] - 92; p.traco(cor, 7, `M${90 + dx} ${52 + dy}A28 28 0 0 1 ${146 + dx} ${52 + dy}L${148 + dx} ${138 + dy}A30 30 0 0 1 ${88 + dx} ${138 + dy}Z`); };
  p.circ(O, ...POLIA, 28).circ(M, ...POLIA, 26); const mt = em(c, 'metade', !feito('metade') || feito('calcos') ? POLIA : [226, 58]);
  const bel = agora('velha') ? (v.pos ?? [118, 92] as Ponto) : agora('nova') ? (v.pos ?? null) : feito('velha') && !feito('nova') ? null : [118, 92] as Ponto; if (bel) cor(bel, feito('velha') ? BOR : '#5a4636'); else p.circ(BOR, 226, 130, 22).circ(PANO, 226, 130, 15);
  if (mt !== POLIA && !feito('calcos')) p.circ(L, ...POLIA, 6);
  p.circ(O, ...mt, 26).circ(K, ...mt, 24).circ(L, ...mt, 15); p.ret(O, mt[0] - 25, mt[1] - 22, 7, 7); sext(p, mt, 9, agora('solta') || agora('aperta') ? v.ang : 0);
  const fe = agora('trava') ? v.pos ?? [226, 36] as Ponto : agora('destrava') ? v.pos ?? [90, 34] as Ponto : feito('trava') && !feito('destrava') ? [90, 34] as Ponto : null; if (fe) p.linha(O, 7, fe, [fe[0] - 34, fe[1] - 16]).linha(L, 3, fe, [fe[0] - 33, fe[1] - 15]).linha(O, 13, [fe[0] - 34, fe[1] - 16], [fe[0] - 60, fe[1] - 28]).linha(VM, 9, [fe[0] - 35, fe[1] - 16], [fe[0] - 59, fe[1] - 27]);
}
function oleo(c: Cena): void {
  const { p, v, feito, agora } = c;
  p.ret(G, 0, 0, 320, 180).ret(K, 14, 10, 170, 148, 8).ret(M, 20, 16, 158, 136, 6); for (let x = 28; x < 176; x += 14) p.ret(K, x, 18, 4, 132); pano(p);
  if (agora('enche')) {
    p.ret(O, 34, 14, 154, 152, 4).ret('#2b3f4a', 36, 16, 150, 148, 3); const y = 150 - Math.min(1, v.k) * 100;
    p.ret(L, 80, 22, 7, 134, 2).ret(OLEO, 80, y, 7, 156 - y, 2).ret(O, 76, 78, 15, 2).ret(O, 76, 58, 15, 2).texto(B, 'máx', 106, 59, 8).texto(B, 'mín', 106, 79, 8);
    p.poli(O, [128, 74], [180, 74], [160, 100], [160, 124], [148, 124], [148, 100]).poli(VM, [132, 76], [176, 76], [158, 99], [158, 122], [150, 122], [150, 99]); if (v.pego) p.ret(NOVO, 152, 30, 5, 48); return;
  }
  p.circ(O, ...C, 54).circ(L, ...C, 52);
  const pl = em(c, 'placa', feito('placa') && !feito('placa2') ? [226, 84] : C), q: Ponto = agora('placa2') ? v.pos ?? [226, 84] : pl, noPano = Math.hypot(q[0] - C[0], q[1] - C[1]) > 30;
  if (q !== C) { p.circ(O, ...C, 30).circ('#120d10', ...C, 28); PORCAS.forEach((n) => p.circ(O, ...n, 5).circ(L, ...n, 3)); }
  const r = noPano ? 0.62 : 1; p.circ(O, ...q, 50 * r).circ(K, ...q, 48 * r).circ(L, ...q, 40 * r).circ(K, ...q, 34 * r);
  if (feito('placa') && noPano) { const sujo = feito('limpa') ? 0 : 1 - (agora('limpa') ? Math.min(1, v.k) : 0); p.circ(O, ...q, 21).circ(L, ...q, 19); for (let i = -16; i <= 16; i += 5) { const h = Math.sqrt(361 - i * i); p.ret(M, q[0] + i, q[1] - h, 1, h * 2).ret(M, q[0] - h, q[1] + i, h * 2, 1); } for (let i = 0; i < Math.round(sujo * 14); i++) p.circ('#241a10', q[0] - 14 + (i * 11) % 29, q[1] - 13 + (i * 17) % 27, 4); }
  if (!noPano) { PORCAS.forEach((n, i) => { const solta = feito('porcas2') ? false : feito('porcas') ? !(agora('porcas2') && v.feitos.includes(i)) : agora('porcas') && v.feitos.includes(i), a: Ponto = [n[0] + q[0] - C[0], n[1] + q[1] - C[1]]; if (solta) p.circ(O, ...a, 5).circ(L, ...a, 3); else sext(p, a, 5, i); }); if (!feito('bujao') || agora('bujao2') || feito('bujao2')) sext(p, q, 12, agora('bujao') || agora('bujao2') ? v.ang : 0); else p.circ(O, ...q, 9); }
  const ba = em(c, 'bacia', feito('bacia') ? [118, 160] : [226, 146]); if (feito('bujao') && !feito('placa') && !v.pos) p.ret(OLEO, C[0] - 2, C[1], 5, 70);
  p.circ(O, ba[0], ba[1], feito('bacia') ? 62 : 34, 14).circ(M, ba[0], ba[1], feito('bacia') ? 59 : 31, 11); if (feito('bujao')) p.circ('#241a10', ba[0], ba[1] + 1, 50, 8);
}
function sangria(c: Cena): void {
  const { p, v, feito, agora } = c;
  p.ret(G, 0, 0, 320, 180);
  if (agora('ordem')) {
    p.ret('#8b8881', 14, 6, 296, 168, 4); RODAS.forEach(([x, y], i) => { p.ret(O, x - 10, y - 20, 20, 40, 4).ret(BOR, x - 8, y - 18, 16, 36, 3); const n = v.feitos.indexOf(i); if (n >= 0) p.circ(O, x, y, 11).circ(VD, x, y, 9).texto(O, String(n + 1), x, y, 8); });
    p.ret(O, 82, 12, 72, 156, 26).ret('#2e7d6b', 84, 14, 68, 152, 24).ret('#236354', 90, 22, 56, 34, 12).ret(O, 90, 60, 56, 16, 4).ret('#9fd4ea', 92, 62, 52, 12, 3).ret('#3b9280', 90, 80, 56, 38, 6).ret(O, 94, 122, 48, 11, 4).ret('#9fd4ea', 96, 124, 44, 7, 3);
    p.ret(O, 95, 40, 14, 18, 2).ret(AM, 97, 42, 10, 14, 1).texto(O, 'FRENTE', 226, 24, 8).texto(O, 'cilindro', 226, 46, 8).texto(O, 'mestre', 226, 56, 8).linha(O, 2, [196, 50], [112, 50]).texto(O, 'TRÁS', 226, 156, 8); return;
  }
  p.ret(PANO, 192, 12, 72, 156, 3).circ(O, 96, 88, 68).circ(M, 96, 88, 66).circ(K, 96, 88, 58).circ(M, 96, 88, 22).circ(O, 96, 88, 12); for (const a of [0.6, 2.2, 3.8, 5.4]) p.parafuso(96 + Math.cos(a) * 34, 88 + Math.sin(a) * 34, 4);
  p.ret(O, SANG[0] - 20, SANG[1] - 10, 40, 20, 4).ret(L, SANG[0] - 18, SANG[1] - 8, 36, 16, 3).traco(O, 6, 'M136 60C168 50 160 14 178 0').traco(NOVO, 2, 'M136 60C168 50 160 14 178 0');
  sext(p, SANG, 7, agora('abre') || agora('fecha') || agora('abre2') || agora('fecha2') ? v.ang : 0, feito('tampinha') ? BOR : L);
  // Pote e mangueira transparente
  p.ret(O, JARRO[0] - 17, 134, 34, 36, 4).ret('#c9dfe4', JARRO[0] - 15, 136, 30, 32, 3).ret(feito('fecha') ? NOVO : OLEO, JARRO[0] - 15, 150, 30, 18, 3); const m = agora('mangueira') ? v.pos ?? [156, 126] as Ponto : agora('tampinha') ? v.pos ?? SANG : feito('mangueira') && !feito('tampinha') ? SANG : null;
  if (m) { const d = `M${m[0]} ${m[1]}C${m[0] + 40} ${m[1] + 30} ${JARRO[0] + 6} 110 ${JARRO[0]} 160`; p.traco(O, 9, d).traco('#c9dfe4', 6, d); if (feito('mangueira')) p.traco(feito('fecha') ? NOVO : OLEO, 3, d); p.circ(O, ...m, 8).circ('#c9dfe4', ...m, 5); if ((agora('abre') || agora('fecha')) && (v.k > 0.1 || agora('fecha'))) for (const [x, y] of [[132, 78], [146, 92], [155, 108], [158, 124], [152, 142], [160, 146]]) p.circ(O, x, y, 4).circ(B, x, y, 3); }
  // Reservatório
  p.ret(O, RESERV[0] - 24, RESERV[1] - 18, 48, 46, 5).ret('#e8ecdf', RESERV[0] - 22, RESERV[1] - 16, 44, 42, 4); const nv = agora('reserv') || agora('reserv2') ? v.k : feito('reserv2') ? 0.8 : feito('fecha') ? 0.4 : feito('reserv') ? 0.8 : 0.2; p.ret(NOVO, RESERV[0] - 22, RESERV[1] + 26 - 40 * Math.min(1, nv), 44, 40 * Math.min(1, nv), 3).ret(O, RESERV[0] - 22, RESERV[1] - 8, 12, 1).ret(O, RESERV[0] - 22, RESERV[1] + 2, 12, 1); if (v.pego && (agora('reserv') || agora('reserv2'))) p.ret(NOVO, RESERV[0] + 4, 6, 4, 40);
  const baixo = (agora('bomba') || agora('bomba2') ? v.feitos.length * 4 : 0) + (agora('abre') || agora('fecha') || agora('abre2') || agora('fecha2') ? 16 : 0); p.linha(O, 7, [250, 92], [PEDAL[0] + 4, PEDAL[1] + baixo]).linha(K, 4, [250, 92], [PEDAL[0] + 4, PEDAL[1] + baixo]).ret(O, PEDAL[0] - 18, PEDAL[1] - 8 + baixo, 32, 18, 3).ret(BOR, PEDAL[0] - 16, PEDAL[1] - 6 + baixo, 28, 14, 2); for (let i = 0; i < 4; i++) p.ret(M, PEDAL[0] - 13 + i * 7, PEDAL[1] - 4 + baixo, 2, 10);
}
export function desenharServico(p: Pincel, id: IdReparo, v: Visao, g: Gesto | undefined, feito: Teste, agora: Teste): void {
  const c: Cena = { p, v, g, feito, agora }; if (id === 'correia') correia(c); else if (id === 'oleo') oleo(c); else if (id === 'sangria') sangria(c); else roda(c, id === 'roda-cruz');
  if (!g || !v.marca) return;
  if (g.t === 'toca') { const so = g.pontos.every((x) => x === g.pontos[0]); (so ? [g.pontos[0]] : g.pontos).forEach((x, i) => { if (so || !v.feitos.includes(i)) p.anel(B, ...x, so ? 26 : 14, 4).anel(AM, ...x, so ? 26 : 14, 2); }); if (so) p.texto(O, `${v.feitos.length} de ${g.pontos.length}`, g.pontos[0][0], g.pontos[0][1] + 34, 8); }
  if (g.t === 'calco') for (const x of [g.dentro, g.fora]) p.anel(B, ...x, 26, 3).anel(AM, ...x, 26, 1.5);
}
/** Ferramentas dos serviços pesados. Devolve falso se não for uma delas. */
export function ferramentaPesada(p: Pincel, f: Ferr, [x, y]: Ponto): boolean {
  if (f === 'roda' || f === 'bujao' || f === 'dez' || f === 'sangra') { const k = f === 'roda' ? 1 : f === 'bujao' ? 0.85 : 0.65; p.linha(O, 11 * k, [x, y], [x + 60 * k, y + 32 * k]).linha(L, 7 * k, [x, y], [x + 59 * k, y + 31 * k]).anel(O, x, y, 11 * k, 7 * k).anel(L, x, y, 11 * k, 4 * k); return true; }
  if (f === 'torque') { p.linha(O, 10, [x, y], [x + 60, y + 34]).linha(L, 6, [x, y], [x + 59, y + 33]).circ(O, x, y, 11).circ(K, x, y, 9).circ(O, x + 34, y + 19, 12).circ(B, x + 34, y + 19, 10).linha(VM, 2, [x + 34, y + 19], [x + 40, y + 13]).linha(O, 13, [x + 58, y + 33], [x + 76, y + 43]).linha(VM, 9, [x + 59, y + 33], [x + 75, y + 42]); return true; }
  if (f === 'macaco') { p.linha(O, 9, [x, y], [x + 50, y + 28]).linha(K, 5, [x, y], [x + 49, y + 27]); return true; }
  if (f === 'pincel') { p.linha(O, 10, [x + 14, y + 12], [x + 54, y + 44]).linha('#b0671e', 6, [x + 15, y + 12], [x + 53, y + 43]).poli(O, [x - 6, y + 2], [x + 4, y - 8], [x + 22, y + 12], [x + 12, y + 20]).poli(PANO, [x - 3, y + 2], [x + 4, y - 4], [x + 18, y + 12], [x + 12, y + 17]); return true; }
  if (f === 'regua') { p.poli(O, [x, y], [x + 10, y - 6], [x + 62, y + 40], [x + 52, y + 48]).poli(AM, [x + 3, y], [x + 10, y - 3], [x + 58, y + 40], [x + 52, y + 45]); return true; }
  if (f === 'frasco') { p.poli(O, [x, y], [x + 8, y - 8], [x + 20, y - 2], [x + 50, y + 14], [x + 34, y + 50], [x + 6, y + 34], [x + 10, y + 8]).poli(VD, [x + 12, y], [x + 47, y + 16], [x + 33, y + 46], [x + 9, y + 32]).ret(B, x + 20, y + 16, 16, 12); return true; }
  if (f === 'pe') { p.ret(O, x - 16, y + 2, 48, 20, 7).ret('#6e4a35', x - 14, y + 4, 44, 16, 6).ret(O, x + 14, y - 26, 20, 34, 4).ret('#2456a6', x + 16, y - 26, 16, 32, 3); return true; }
  return false;
}
