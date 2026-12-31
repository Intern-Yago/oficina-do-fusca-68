import { desenharFusca } from './fusca';
import { Pincel } from './pincel';
import { shade } from './pixel';
export type SiteId = 'loja' | 'casa' | 'ferramentas' | 'telefonia' | 'site' | 'foto' | 'copa';
const O = '#1d1519', B = '#f2f1e6', AM = '#ffc629', VM = '#c2272d', L = '#c3c8cc', C = '#8b8e96';
/** Cor do cabeçalho de cada site. O da oficina usa a cor escolhida no perfil. */
export const COR_SITE: Record<Exclude<SiteId, 'site'>, string> = { loja: '#14406b', casa: '#8a3d28', ferramentas: '#2d3138', telefonia: '#1c6347', foto: '#84295f', copa: '#1f3f2e' };
export function logo(s: SiteId, cor: string): HTMLCanvasElement {
  const p = new Pincel(40, 40);
  if (s === 'loja') { // Engrenagem com o Zé de bigode
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.circ(AM, 20 + Math.cos(a) * 15, 20 + Math.sin(a) * 15, 4); }
    return p.circ(AM, 20, 20, 15).circ('#e0a06c', 20, 21, 10).ret(VM, 10, 9, 20, 6, 3).ret('#8e1d22', 9, 14, 22, 2, 1).ret(O, 15, 19, 2, 3).ret(O, 23, 19, 2, 3).poli('#3a241a', [20, 24], [28, 28], [24, 29], [20, 27], [16, 29], [12, 28]).pronto(O);
  }
  if (s === 'casa') return p.poli('#f0b35a', [20, 3], [38, 19], [2, 19]).ret(B, 7, 18, 26, 18).ret('#2f7d74', 11, 27, 18, 7, 2).ret('#235a55', 11, 23, 18, 6, 2).ret(VM, 28, 5, 5, 9).pronto(O);
  if (s === 'ferramentas') return p.ret(AM, 2, 2, 36, 36, 8).linha(O, 7, [11, 30], [28, 12]).linha(L, 4, [11, 30], [28, 12]).circ(O, 29, 11, 7).circ(L, 29, 11, 5).poli(AM, [28, 10], [31, 2], [38, 9]).circ(O, 11, 30, 5).circ(L, 11, 30, 3).pronto(O);
  if (s === 'telefonia') return p.ret(B, 2, 3, 36, 27, 8).poli(B, [9, 28], [20, 28], [9, 38]).linha('#1c6347', 6, [12, 11], [14, 19], [22, 23], [28, 23]).circ('#1c6347', 12, 11, 4).circ('#1c6347', 28, 22, 4).ret(AM, 24, 8, 3, 6, 1).ret(AM, 29, 8, 3, 6, 1).pronto(O);
  if (s === 'foto') return p.ret('#f3a93c', 2, 9, 36, 27, 7).ret('#e2574d', 2, 24, 36, 12, 6).ret('#f3a93c', 12, 4, 15, 8, 2).circ(O, 20, 23, 10).circ(B, 20, 23, 8).circ('#3b7f96', 20, 23, 6).circ('#a9d3dc', 18, 21, 2).ret(B, 30, 13, 4, 3).pronto(O);
  if (s === 'copa') { // Bandeira quadriculada com o besouro
    p.ret(B, 3, 3, 34, 34, 7); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) p.ret(O, 4 + i * 8, 4 + j * 8, 8, 8);
    return p.circ(AM, 20, 20, 12).circ('#2e7d6b', 20, 21, 8).ret('#1f5a4d', 19, 14, 2, 15).circ(O, 20, 13, 4).pronto(O);
  }
  // Oficina: Fusca de frente num escudo com a cor da casa
  return p.poli(AM, [3, 3], [37, 3], [37, 23], [20, 39], [3, 23]).poli(cor, [6, 6], [34, 6], [34, 22], [20, 35], [6, 22]).ret(B, 12, 9, 16, 10, 5).ret('#a9d3dc', 14, 11, 12, 6, 2).ret(B, 8, 17, 24, 9, 4).circ(AM, 11, 21, 2).circ(AM, 29, 21, 2).ret(C, 9, 26, 22, 2, 1).ret(shade(cor, -0.35), 19, 18, 2, 7).pronto(O);
}
export type Cenario = 'oficina' | 'praia' | 'garagem' | 'serra' | 'rua';
/** Foto de postagem: um Fusca num lugar. */
export function foto(cor: string, onde: Cenario): HTMLCanvasElement {
  const p = new Pincel(200, 124);
  if (onde === 'praia') { p.ret('#8fd0e0', 0, 0, 200, 60).circ('#fff3c0', 160, 22, 11).ret('#3b8fa8', 0, 52, 200, 24).ret(B, 0, 74, 200, 3).ret('#e3c98d', 0, 77, 200, 47).linha('#6e4a35', 5, [22, 92], [30, 28]); for (const [x, y] of [[8, 32], [18, 18], [44, 18], [54, 34]]) p.linha('#3f8a4c', 6, [30, 27], [x, y]); }
  else if (onde === 'serra') p.ret('#f0b98a', 0, 0, 200, 80).circ('#fff3c0', 100, 48, 14).poli('#6a7a8c', [0, 84], [46, 30], [96, 84]).poli('#52657a', [70, 84], [134, 22], [200, 84]).ret('#5d8a4b', 0, 80, 200, 18).ret('#5c5a63', 0, 96, 200, 28).ret(AM, 10, 114, 40, 2).ret(AM, 80, 114, 40, 2).ret(AM, 150, 114, 40, 2);
  else if (onde === 'garagem') { p.ret('#b7a98c', 0, 0, 200, 90).ret('#7c6f5a', 0, 86, 200, 38).ret('#5b4a3a', 120, 14, 70, 4).ret(VM, 128, 4, 8, 10).ret('#2e7d6b', 142, 2, 10, 12).ret(AM, 160, 5, 14, 9); for (let i = 0; i < 5; i++) p.ret(C, 14 + i * 11, 14, 3, 26 - i * 3); }
  else if (onde === 'rua') { p.ret('#a9d3dc', 0, 0, 200, 80); for (const [x, y, w, k] of [[0, 20, 46, '#c9774a'], [48, 34, 40, '#d9cfb4'], [90, 12, 52, '#8fb3c4'], [144, 28, 56, '#b98f9d']] as [number, number, number, string][]) { p.ret(k, x, y, w, 70); for (let i = 0; i < 6; i++) p.ret('#3d4a58', x + 6 + (i % 3) * 13, y + 8 + Math.floor(i / 3) * 20, 7, 10); } p.ret('#b4aea2', 0, 88, 200, 8).ret('#4b4850', 0, 96, 200, 28); }
  else { p.ret('#dcd8c6', 0, 0, 200, 46).ret('#2c5f86', 0, 44, 200, 44).ret(AM, 0, 42, 200, 2).ret('#8f8577', 0, 86, 200, 38); for (let x = 0; x < 200; x += 40) p.ret('#978d7e', x, 86, 20, 19).ret('#978d7e', x + 20, 105, 20, 19); for (let i = 0; i < 5; i++) p.ret(C, 140 + i * 10, 12, 3, 24 - i * 3); }
  p.circ('#1d1519', 100, 113, 78, 6); const c = p.pronto(); c.getContext('2d')!.drawImage(desenharFusca({ cor }), 17, 50); return c;
}
