import type { EstadoRoda, Qual } from '../data/rodas';
import { agua } from '../core/agua';
import { FUSCA, desenharFusca } from './fusca';
import { roda } from './fusca';
import { Pincel } from './pincel';
import { shade } from './pixel';
import type { Vivo } from '../core/carro';
import type { Estacao } from '../missions/types';

// Ilustrações de inspeção, 320x180. As peças ficam nas posições de POSICAO/spots
// (src/data/index.ts), em % — ao mexer num desenho, confira os pontos.
const W = 320, H = 180;
const N = { o: '#1d1519', p: '#2b252b', g: '#3d383f', m: '#5c5a63', c: '#8b8e96', l: '#c3c8cc', b: '#f2f1e6' };

/** Nas telas com o carro inteiro o chão vem separado, para só o carro balançar. */
export const TEM_FUNDO: Estacao[] = ['frente', 'pintura'];
export function desenharEstacao(e: Estacao, cor: string, parte: 'tudo' | 'fundo' | 'carro' = 'tudo', qual: Qual = 'DE', estado: EstadoRoda = 'boa'): HTMLCanvasElement {
  const p = new Pincel(W, H);
  const claro = shade(cor, 0.24), brilho = shade(cor, 0.5), escuro = shade(cor, -0.3), fundo = shade(cor, -0.52);
  const chao = (y: number) => { if (parte === 'carro') return; p.ret('#6f665b', 0, 0, W, H).ret('#857b6e', 0, y, W, H - y); for (let x = 0; x < W; x += 40) p.linha('#786f63', 1, [x, y], [x - 20, H]); };
  const D: Record<Estacao, () => void> = {
    frente() {
      chao(138);
      if (parte !== 'carro') p.circ('#4f4840', 160, 168, 138, 8);
      if (parte === 'fundo') return;
      p.ret(N.p, 40, 122, 34, 46, 8).ret(N.p, 246, 122, 34, 46, 8);
      // cabine e para-brisa
      p.curva(N.o, 'M88 78C90 26 112 6 160 6S230 26 232 78Z').curva(cor, 'M91 78C93 29 114 9 160 9S227 29 229 78Z').curva(claro, 'M112 20C126 11 140 9 160 9S196 11 208 20C190 15 130 15 112 20Z');
      p.curva(N.o, 'M100 62C102 36 118 24 160 24S218 36 220 62Q160 54 100 62Z').curva('#a9d3dc', 'M103 59C106 38 121 27 160 27S214 38 217 59Q160 51 103 59Z').poli('#d8eef0', [132, 28], [148, 27], [126, 55], [110, 57]);
      // capô bojudo com friso central
      p.curva(N.o, 'M92 72C120 60 200 60 228 72C226 112 206 146 160 148C114 146 94 112 92 72Z').curva(cor, 'M95 74C122 63 198 63 225 74C223 110 204 143 160 145C116 143 97 110 95 74Z');
      p.curva(claro, 'M104 76C124 68 148 67 154 68L150 128C124 120 108 100 104 76Z').linha(brilho, 2, [118, 78], [126, 104]).linha(N.l, 2, [160, 66], [160, 136]).circ(N.l, 160, 74, 7).circ(cor, 160, 74, 5).circ(N.l, 160, 74, 2);
      p.ret(N.l, 154, 134, 12, 4, 1);
      for (const s of [-1, 1]) {
        const x = (v: number) => 160 + s * v;
        p.curva(N.o, `M${x(66)} 74C${x(84)} 66 ${x(122)} 78 ${x(124)} 122L${x(122)} 150L${x(82)} 150C${x(70)} 128 ${x(62)} 100 ${x(66)} 74Z`);
        p.curva(cor, `M${x(69)} 77C${x(85)} 70 ${x(118)} 81 ${x(121)} 122L${x(119)} 147L${x(84)} 147C${x(73)} 126 ${x(66)} 102 ${x(69)} 77Z`);
        p.curva(claro, `M${x(76)} 79C${x(92)} 74 ${x(112)} 86 ${x(116)} 106C${x(106)} 88 ${x(92)} 82 ${x(76)} 79Z`);
        p.circ(N.m, x(86), 104, 18, 20).circ(N.b, x(86), 104, 16, 18).circ('#d8eef0', x(86), 104, 13, 15).circ('#a9d3dc', x(86), 108, 10, 9).circ(N.b, x(90), 98, 4, 4);
        p.ret(N.l, x(86) - 9, 72, 18, 4, 2).ret('#e8821e', x(86) - 8, 65, 16, 8, 4).ret('#ffb457', x(86) - 5, 66, 7, 2, 1);
        // buzina atrás da grade
        p.circ(N.p, x(48), 137, 8, 5).linha(cor, 1, [x(48) - 7, 136], [x(48) + 7, 136]).linha(cor, 1, [x(48) - 7, 139], [x(48) + 7, 139]);
      }
      p.circ(N.g, 160, 133, 13, 11).circ(N.c, 160, 133, 10, 8).circ(N.g, 160, 133, 4, 3); // buzina, à vista para inspeção
      p.ret(N.o, 34, 146, 252, 12, 5).ret(N.l, 36, 147, 248, 9, 4).ret(N.b, 40, 149, 240, 2, 1);
      for (const x of [104, 208]) p.ret(N.o, x, 138, 9, 25, 3).ret(N.l, x + 1, 139, 7, 23, 2);
      p.ret(N.g, 140, 157, 40, 12, 1).texto(N.b, 'FU 1968', 160, 164, 8);
      // detalhe da lanterna traseira
      p.ret('#ffc629', 252, 126, 66, 46, 3).ret(cor, 254, 128, 62, 42, 2).circ(N.l, 285, 148, 12, 18).circ('#b3261e', 285, 151, 9, 13).circ('#e8821e', 285, 138, 7, 5).circ('#e2574d', 282, 148, 3, 5);
    },
    rodas() {
      const tras = qual[0] === 'T', dir = qual[1] === 'D', murcha = ['murcha', 'parafuso', 'valvula'].includes(estado), cy = murcha ? 109 : estado === 'baixa' ? 106 : 104;
      if (qual === 'ES') {
        // Estepe em pé no porta-malas da frente, visto de perto.
        p.ret(fundo, 0, 0, W, H).ret(escuro, 0, 0, W, 16).ret(claro, 0, 14, W, 2).ret(N.o, 26, 26, 268, 60, 10).ret(N.m, 29, 29, 262, 54, 9).ret(N.c, 34, 31, 252, 7, 3).circ(N.o, 250, 48, 15, 11).circ(N.l, 250, 46, 12, 8).circ(N.c, 250, 46, 5, 3);
        p.ret(N.p, 0, 158, W, 22); roda(p.g, 160, cy, 70, 0.3, false); if (murcha) p.circ(N.p, 160, 172, 56, 8);
        for (const c of [N.o, N.g, N.p, N.c, N.b, N.m, N.l]) p.ret(c, 0, 0, 0, 0);
        return;
      }
      chao(152);
      if (dir) { p.g.save(); p.g.translate(W, 0); p.g.scale(-1, 1); }
      p.curva(N.o, 'M0 118C6 40 60 10 118 10S226 44 232 118L214 118A98 98 0 0 0 20 118Z').curva(cor, 'M0 114C8 44 60 13 118 13S222 46 229 116L212 116A96 96 0 0 0 18 116L0 118Z').curva(claro, 'M34 52C58 26 90 18 122 18S186 32 204 58C180 38 152 28 120 28S60 38 34 52Z');
      p.ret(N.p, 20, 60, 190, 60); p.circ(N.p, 115, 112, 92, 80);
      roda(p.g, 115, cy, 66, 0.2, true); p.circ(N.b, 113, cy - 1, 7);
      if (murcha) p.circ(N.p, 115, 170, 54, 8).circ(N.g, 115, 171, 46, 3);
      for (const c of [N.o, N.g, N.p, N.c, N.b, N.m, N.l]) p.ret(c, 0, 0, 0, 0);
      for (let i = 0; i < 5; i++) { const a = -0.95 + (i * Math.PI * 2) / 5; p.parafuso(115 + Math.cos(a) * 31, cy + Math.sin(a) * 31, 4); }
      if (estado === 'parafuso') p.circ(N.o, 167, 143, 5).circ(N.l, 167, 143, 4).linha(N.g, 1, [164, 143], [170, 143]);
      if (estado === 'valvula') p.linha(N.o, 6, [88, 140], [80, 150]).linha(N.m, 4, [88, 140], [81, 149]).linha('#ffc629', 1, [86, 141], [83, 146]);
      if (estado === 'rachada') { for (let i = 0; i < 9; i++) { const a = 0.3 + i * 0.28; p.linha(N.c, 1, [115 + Math.cos(a) * 50, cy + Math.sin(a) * 50], [115 + Math.cos(a + 0.05) * 61, cy + Math.sin(a + 0.05) * 61]); } p.circ(N.g, 172, 82, 9, 12).circ(N.m, 171, 79, 3, 5); }
      if (estado === 'gasta') for (let i = 0; i < 12; i++) { const a = 1.7 + i * 0.13; p.linha(N.c, 2, [115 + Math.cos(a) * 60, cy + Math.sin(a) * 60], [115 + Math.cos(a) * 65, cy + Math.sin(a) * 65]); }
      if (estado === 'umida') p.circ('#a87b1a', 98, 158, 26, 5).circ('#c9a04a', 96, 157, 14, 2).linha('#c9a04a', 2, [96, 140], [94, 156]).linha('#c9a04a', 2, [106, 143], [107, 156]);
      if (tras) p.curva(N.o, 'M6 92C22 48 66 30 116 30S206 48 226 92C196 66 156 56 116 56S36 66 6 92Z').curva(cor, 'M10 86C28 50 70 33 116 33S202 50 221 86C192 62 154 53 116 53S38 62 10 86Z').curva(claro, 'M40 56C66 40 92 37 118 37S172 42 190 56C166 46 142 43 118 43S62 47 40 56Z');
      // lado aberto: tambor 5x205; na frente mola e amortecedor, atrás o semieixo
      p.ret('#ffc629', 196, 4, 122, 152, 3).ret('#3a3436', 198, 6, 118, 148, 2);
      if (tras) p.ret(N.o, 200, 98, 112, 17, 3).ret(N.m, 200, 100, 112, 13, 2).ret(N.c, 200, 101, 112, 3).linha(N.g, 9, [222, 14], [222, 90]).linha(N.l, 3, [222, 10], [222, 40]);
      else {
        p.linha(N.m, 9, [206, 60], [300, 60]).linha(N.g, 12, [243, 18], [243, 92]).linha('#ffc629', 7, [243, 34], [243, 70]).linha(N.l, 3, [243, 12], [243, 34]);
        for (let y = 38; y < 70; y += 6) p.linha('#a87b1a', 1.5, [239, y], [247, y + 2]);
      }
      if (estado === 'oleo') p.linha('#a8741a', 4, [249, 36], [250, 78]).circ('#a8741a', 250, 80, 5, 6).circ('#d8b45a', 249, 78, 1, 2);
      p.circ(N.o, 246, 106, 45).circ(N.m, 246, 106, 43).circ(N.c, 246, 106, 38).circ(N.m, 246, 106, 30).circ(N.c, 246, 106, 27).circ(N.g, 246, 106, 10).circ(N.l, 246, 106, 7);
      for (let i = 0; i < 5; i++) { const a = 0.95 + (i * Math.PI * 2) / 5; p.circ(N.o, 246 + Math.cos(a) * 22, 106 + Math.sin(a) * 22, 4); }
      if (dir) p.g.restore();
      p.texto('#ffc629', '5x205', dir ? 30 : 290, 144, 10);
    },
    painel() {
      p.ret('#3a3436', 0, 0, W, H).ret('#d9cfb4', 0, 0, W, 36).curva('#a9d3dc', 'M22 26Q160 8 298 26L310 74L10 74Z').poli('#d8eef0', [70, 20], [110, 16], [80, 74], [36, 74]);
      p.curva(claro, 'M40 74Q160 52 280 74Z');
      p.ret(N.o, 138, 12, 44, 18, 4).ret('#fff3c0', 140, 14, 40, 14, 3).ret(N.b, 144, 17, 20, 3, 1);
      p.ret(N.o, 0, 73, W, 66).ret(cor, 0, 75, W, 60).ret(claro, 0, 75, W, 6).ret(escuro, 0, 128, W, 7).ret(N.l, 0, 84, W, 1);
      p.circ(N.o, 118, 105, 29).circ(N.l, 118, 105, 27).circ(N.p, 118, 105, 24);
      for (let i = 0; i < 9; i++) { const a = 2.4 + i * 0.57; p.linha(N.b, 1, [118 + Math.cos(a) * 19, 105 + Math.sin(a) * 19], [118 + Math.cos(a) * 22, 105 + Math.sin(a) * 22]); }
      p.linha('#e8821e', 2, [118, 105], [104, 117]).circ(N.l, 118, 105, 3).texto(N.b, 'km/h', 118, 119, 7);
      p.circ(N.o, 179, 109, 13).circ(N.l, 179, 109, 12).circ(N.p, 179, 109, 10).linha('#e8821e', 1.5, [179, 113], [173, 104]).texto(N.b, 'R', 184, 106, 6);
      p.ret(N.o, 187, 89, 30, 9, 2).circ('#a8741a', 213, 93.5, 3).circ('#b3261e', 192, 93.5, 3).circ('#3f9a55', 199, 93.5, 3).circ('#3a78c2', 206, 93.5, 3);
      p.circ(N.o, 237, 108, 9).circ(N.l, 237, 108, 7).poli('#b3261e', [237, 103], [242, 111], [232, 111]);
      p.circ(N.o, 272, 108, 10).circ(N.l, 272, 108, 8).ret(N.p, 271, 103, 2.5, 10).ret('#ffc629', 270, 112, 5, 13, 1).circ('#ffc629', 272, 126, 4);
      for (const [x, y] of [[36, 112], [51, 112], [66, 112]]) p.circ(N.o, x, y, 7).circ(N.l, x, y, 5).circ(N.g, x, y, 2);
      p.ret(N.o, 288, 88, 26, 34, 2).ret(escuro, 290, 90, 22, 30, 1).ret(N.l, 298, 93, 6, 2);
      p.ret(N.o, 134, 142, 96, 30, 3).ret('#d9cfb4', 136, 144, 92, 26, 2);
      ['#f2f1e6', '#b3261e', '#f2f1e6', '#f2f1e6', '#3a78c2', '#f2f1e6', '#b3261e', '#f2f1e6'].forEach((c, i) => p.ret(N.c, 141 + i * 10.6, 147, 7, 20).ret(c, 142.5 + i * 10.6, 150, 4, 14));
    },
    bateria() {
      p.ret('#4a4039', 0, 0, W, H).ret('#5a4e45', 0, 0, W, 24).ret('#7b3b2c', 0, 0, W, 16).ret('#96503c', 0, 10, W, 4);
      for (let x = 10; x < W; x += 46) p.ret('#423833', x, 30, 30, 2).ret('#423833', x, 164, 30, 2);
      p.circ('#372f2b', 128, 146, 82, 14);
      p.ret(N.o, 64, 52, 130, 90, 3).ret(N.p, 66, 54, 126, 86, 2).ret(N.g, 66, 54, 126, 18).ret('#1f3c5c', 74, 84, 110, 40, 2).texto('#ffc629', '12 V  36 Ah', 129, 98, 14).texto(N.b, 'BATERIA', 129, 113, 9);
      for (let i = 0; i < 6; i++) p.circ(N.m, 84 + i * 18, 64, 5).circ(N.g, 84 + i * 18, 64, 2);
      p.ret(N.c, 86, 40, 14, 14, 2).ret('#b3261e', 82, 36, 22, 10, 2).texto(N.b, '+', 93, 41, 10).ret(N.c, 156, 40, 14, 14, 2).ret(N.m, 152, 36, 22, 10, 2).ret(N.b, 159, 40, 8, 2);
      p.traco(N.o, 7, 'M90 36C84 10 40 14 0 30').traco('#b3261e', 5, 'M90 36C84 10 40 14 0 30');
      p.traco(N.o, 8, 'M168 38C200 18 226 60 248 118').traco('#7a6a58', 6, 'M168 38C200 18 226 60 248 118').traco('#a3927c', 1, 'M168 38C200 18 226 60 248 118');
      p.circ('#5f8a72', 250, 122, 13).circ('#7fae93', 247, 119, 5).parafuso(250, 122, 6);
      p.ret(N.o, 236, 52, 48, 46, 3).ret(N.g, 238, 54, 44, 42, 2).ret(N.m, 242, 58, 36, 14, 1).texto(N.b, 'REG.', 260, 65, 9);
      ['#b3261e', '#3a78c2', '#ffc629'].forEach((c, i) => p.ret(N.l, 243 + i * 13, 84, 8, 7).traco(c, 2.5, `M${247 + i * 13} 92C${248 + i * 14} 120 ${300 - i * 6} 110 320 ${120 + i * 9}`));
    },
    motor() {
      // vão do motor visto por trás, com a tampa aberta
      p.ret(fundo, 0, 0, W, H).ret(escuro, 0, 0, W, 8).ret(N.p, 10, 6, 300, 168, 22).ret('#38323a', 14, 10, 292, 160, 18);
      p.curva(N.o, 'M54 96C54 34 92 14 170 14S286 34 286 96Z').curva(N.m, 'M58 94C58 38 94 18 170 18S282 38 282 94Z').curva('#75737d', 'M76 58C90 32 124 23 170 23S246 32 262 56C240 38 206 32 170 32S98 40 76 58Z');
      p.ret(N.o, 20, 96, 280, 8, 2).ret(N.m, 22, 97, 276, 5, 1).ret(N.g, 70, 104, 180, 44, 6).ret(N.m, 78, 108, 164, 8, 3);
      // cilindros, tampas de válvula e velas
      for (const x of [16, 250]) { p.ret(N.g, x, 104, 54, 22, 2); for (let i = 0; i < 6; i++) p.ret(N.c, x + 3, 106 + i * 3.4, 48, 1.4); p.ret(N.o, x + 2, 128, 50, 26, 5).ret(N.p, x + 4, 130, 46, 22, 4).ret(N.m, x + 8, 133, 38, 3, 1).linha(N.l, 2, [x + 6, 146], [x + 27, 150], [x + 48, 146]); }
      for (const [x, y] of [[30, 98], [48, 100]]) p.ret(N.b, x - 2, y - 6, 5, 10, 1).ret(N.p, x - 3, y - 12, 7, 8, 2);
      p.traco(N.p, 3, 'M30 88C40 70 100 84 134 96').traco(N.p, 3, 'M48 90C70 80 100 92 134 98');
      // filtro de ar a banho de óleo e carburador
      p.ret(N.o, 82, 46, 38, 34, 3).ret(N.c, 85, 50, 32, 28, 2).ret(N.l, 88, 53, 10, 20, 1).ret(N.g, 104, 58, 10, 8, 1).circ('#ffc629', 109, 73, 2.5).ret(N.m, 94, 78, 14, 20);
      p.circ(N.o, 90, 42, 33, 9).circ(N.p, 90, 32, 32, 19).circ(N.g, 90, 27, 30, 13).circ(N.m, 90, 24, 20, 7).parafuso(90, 23, 4);
      // bobina e distribuidor
      p.ret(N.o, 134, 30, 21, 40, 4).ret('#2c5f86', 136, 34, 17, 34, 3).ret('#4f86ad', 138, 36, 4, 28, 1).ret(N.p, 138, 26, 13, 9, 2).traco(N.p, 3, 'M144 26C158 18 160 76 138 90');
      p.ret(N.m, 129, 108, 11, 14).ret(N.o, 120, 90, 29, 20, 4).ret('#7a4a2a', 122, 92, 25, 14, 4).circ('#94602f', 134, 92, 11, 5);
      for (const x of [126, 134, 142]) p.ret(N.p, x - 2, 84, 5, 8, 1);
      p.circ(N.o, 90, 117, 15, 12).circ(N.c, 90, 115, 13, 9).circ(N.l, 88, 112, 7, 4).parafuso(90, 122, 2).traco('#7a4a2a', 3, 'M80 112C66 104 76 88 88 82');
      // dínamo, correia e polia
      p.ret(N.o, 160, 78, 60, 26, 3).ret(N.m, 162, 80, 56, 22, 2);
      p.circ(N.o, 189, 62, 26).circ(N.c, 189, 62, 24).circ(N.m, 189, 62, 19).circ(N.l, 189, 62, 9).parafuso(189, 62, 4);
      p.linha(N.o, 6, [167, 66], [165, 140]).linha(N.o, 6, [211, 66], [213, 140]).linha('#4b4850', 3, [167, 66], [165, 140]).linha('#4b4850', 3, [211, 66], [213, 140]);
      p.circ(N.o, 189, 140, 28).circ(N.c, 189, 140, 25).circ(N.m, 189, 140, 20).circ(N.l, 189, 140, 8).parafuso(189, 140, 5).ret('#ffc629', 188, 116, 2, 5);
      // bocal e vareta do óleo
      p.ret(N.m, 228, 92, 17, 26, 2).circ(N.o, 237, 92, 12, 6).circ(N.c, 237, 90, 10, 5).anel('#ffc629', 234, 122, 4, 2).linha(N.l, 2, [234, 118], [234, 104]);
      p.parafuso(252, 44, 3).parafuso(268, 66, 3).parafuso(238, 30, 3);
      // escapamento e coxim
      p.ret(N.o, 54, 158, 246, 16, 7).ret('#7a5f50', 56, 160, 242, 12, 5).ret('#94796a', 62, 161, 220, 3, 1).ret(N.o, 246, 168, 28, 10, 3).ret(N.l, 248, 169, 24, 7, 2).ret(N.o, 112, 152, 34, 16, 2).ret(N.p, 115, 154, 28, 12, 1).parafuso(120, 160, 2).parafuso(138, 160, 2);
    },
    cambio() {
      p.ret('#3a3436', 0, 0, W, H).ret(cor, 0, 0, W, 20).ret(escuro, 0, 16, W, 5).ret('#5a5048', 0, 60, W, H);
      for (let y = 66; y < H; y += 7) p.ret('#50473f', 0, y, W, 2);
      p.poli('#6f6358', [132, 60], [188, 60], [226, H], [96, H]).poli('#7d7063', [142, 60], [178, 60], [200, H], [122, H]);
      p.anel(N.o, 64, 47, 38, 8).anel(N.b, 64, 47, 38, 5).linha(N.b, 5, [28, 50], [100, 50]).circ(N.o, 64, 48, 14).circ(N.g, 64, 48, 12).texto('#ffc629', '68', 64, 49, 10).linha(N.l, 3, [102, 40], [124, 34]).circ(N.p, 126, 33, 4);
      p.circ(N.p, 160, 112, 24, 11).circ(N.g, 160, 108, 20, 9).circ(N.p, 160, 104, 13, 7).linha(N.o, 6, [160, 104], [166, 58]).linha(N.l, 4, [160, 104], [166, 58]).circ(N.o, 167, 54, 10).circ(N.b, 167, 53, 8).texto(N.g, 'R 1 3', 167, 51, 5).parafuso(144, 114, 2).parafuso(176, 114, 2);
      p.linha(N.o, 9, [204, 146], [200, 100]).linha(N.l, 6, [204, 146], [200, 100]).ret(N.o, 195, 92, 11, 20, 4).ret(N.p, 196, 104, 8, 14, 2).circ(N.g, 204, 146, 10, 5);
      for (const x of [51, 86]) p.linha(N.o, 6, [x, 172], [x, 146]).linha(N.c, 4, [x, 172], [x, 146]).ret(N.o, x - 12, 130, 24, 20, 3).ret(N.g, x - 10, 132, 20, 16, 2).ret(N.m, x - 8, 135, 16, 2).ret(N.m, x - 8, 139, 16, 2).ret(N.m, x - 8, 143, 16, 2);
      p.linha(N.o, 6, [116, 172], [120, 128]).linha(N.g, 4, [116, 172], [120, 128]);
      p.ret('#ffc629', 176, 134, 142, 44, 3).ret('#2b252b', 178, 136, 138, 40, 2).linha(N.c, 4, [182, 158], [246, 158]).ret(N.o, 197, 149, 17, 18, 3).ret('#c2272d', 199, 151, 13, 14, 2).ret(N.c, 204, 151, 3, 14);
      p.poli(N.c, [242, 150], [258, 143], [296, 143], [308, 150], [308, 168], [296, 172], [258, 172], [242, 166]).poli(N.l, [258, 145], [294, 145], [300, 149], [252, 149]).ret(N.m, 268, 150, 2, 20).ret(N.m, 284, 150, 2, 20).parafuso(276, 166, 2.5).texto(N.b, 'por baixo', 216, 142, 7);
    },
    porta() {
      p.ret('#4a4039', 0, 0, W, H).curva(N.o, 'M22 172L22 78C30 38 66 10 118 8L282 8L300 24L300 172Z').curva(cor, 'M25 169L25 79C33 41 68 13 118 11L281 11L297 26L297 169Z');
      p.curva(N.p, 'M30 80C40 46 72 19 120 17L276 17L288 28L288 94L30 94Z').curva(N.g, 'M36 84C44 50 74 24 120 22L272 22L282 31L282 88L36 88Z').curva('#a9d3dc', 'M92 86L92 32Q104 26 122 25L270 25L278 32L278 86Z').curva('#8fbcc7', 'M44 86C48 60 64 42 86 34L86 86Z').poli('#d8eef0', [150, 25], [184, 25], [150, 86], [116, 86]).ret(N.l, 87, 32, 4, 56).ret(N.l, 34, 88, 252, 4);
      p.linha('#c2272d', 3, [27, 96], [27, 166]).linha(N.p, 5, [32, 90], [32, 164]);
      p.ret('#d9cfb4', 40, 96, 246, 70, 4).ret('#b9ae90', 40, 158, 246, 8, 3).ret('#b9ae90', 46, 146, 134, 1).ret('#b9ae90', 46, 151, 134, 1);
      // recorte mostrando a máquina de vidro
      p.ret(N.o, 78, 100, 108, 44, 5).ret('#3a3436', 80, 102, 104, 40, 4).linha(N.c, 4, [92, 138], [172, 106]).linha(N.l, 4, [92, 108], [172, 138]).circ(N.c, 134, 122, 12).circ(N.m, 134, 122, 8).parafuso(134, 122, 3).ret(N.l, 86, 104, 92, 3);
      for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; p.ret(N.c, 133 + Math.cos(a) * 13, 121 + Math.sin(a) * 13, 3, 3); }
      p.circ(N.m, 211, 122, 9).circ(N.l, 211, 122, 7).linha(N.o, 6, [211, 122], [228, 138]).linha(N.l, 4, [211, 122], [228, 138]).circ(N.p, 229, 139, 5);
      p.ret(N.o, 236, 66, 36, 12, 4).ret(N.l, 238, 68, 32, 7, 3).circ(N.m, 244, 72, 2);
      p.ret(N.o, 280, 88, 18, 34, 2).ret(N.c, 282, 90, 14, 30, 1).ret(N.p, 288, 97, 10, 9).ret(N.l, 292, 99, 8, 5);
    },
    pintura() {
      chao(150);
      if (parte !== 'carro') p.circ('#4f4840', 160, 156, 140, 9);
      if (parte !== 'fundo') { p.imagem(desenharFusca({ cor, escala: 1.9 }), 2, 34); if (parte === 'carro') return; }
      p.poli('#fff3c0', [292, 6], [310, 14], [304, 24], [286, 16]).linha(N.m, 3, [306, 18], [312, 60], [312, 160]);
      p.ret(N.o, 12, 142, 22, 26, 3).ret('#3a78c2', 14, 144, 18, 22, 2).ret('#7fd0c0', 14, 144, 18, 5, 2).ret(N.o, 44, 152, 26, 16, 3).ret('#e0a81c', 46, 154, 22, 12, 2).circ(N.b, 57, 167, 13, 4);
      for (const c of [N.o, N.p, N.g, N.m, N.c, N.l, N.b, '#a9d3dc', '#d8eef0', '#6fa3b3', '#ffd76a', '#e8821e', '#b3261e', cor, brilho, claro, escuro, fundo]) p.ret(c, 0, 0, 0, 0);
    },
    bancada() {
      p.ret('#2c5f86', 0, 0, W, H).ret('#dcd8c6', 0, 0, W, 18).ret('#8a6a48', 12, 6, 296, 48).ret('#755639', 12, 50, 296, 4);
      for (let i = 0; i < 9; i++) { const x = 24 + i * 15; p.ret(N.l, x, 14, 3, 32 - i * 2).circ(N.l, x + 1.5, 13, 4).circ('#8a6a48', x + 1.5, 11, 2); }
      ['#c2272d', '#ffc629', '#2f6b4f', '#c2272d'].forEach((c, i) => p.ret(c, 176 + i * 13, 12, 6, 14, 2).ret(N.l, 178 + i * 13, 26, 2, 20));
      p.ret('#6e4a35', 246, 12, 4, 36).ret(N.c, 238, 10, 20, 9, 2).anel(N.c, 284, 24, 9, 3);
      p.ret('#a3744f', 0, 100, W, 34).ret('#b98a60', 0, 100, W, 4).ret('#8a5f42', 0, 134, W, 12).ret('#583a29', 0, 146, W, 34);
      for (let x = 0; x < W; x += 54) p.linha('#8f6443', 1, [x, 104], [x - 14, 133]);
      p.ret(N.o, 44, 66, 60, 48, 3).ret(N.p, 46, 68, 56, 44, 2).ret('#1f3c5c', 50, 84, 48, 20).texto('#ffc629', '12 V', 74, 94, 14).ret('#b3261e', 52, 58, 10, 10, 1).ret(N.m, 86, 58, 10, 10, 1);
      p.traco('#b3261e', 3, 'M57 58C70 34 120 60 150 82').traco(N.p, 3, 'M91 58C104 50 130 66 156 92');
      p.circ('#7d583b', 174, 108, 40, 7).ret(N.o, 146, 60, 56, 46, 6).ret(N.c, 148, 62, 52, 42, 5).ret(N.l, 152, 65, 44, 8, 3).circ(N.m, 174, 86, 13).circ(N.g, 174, 86, 8).parafuso(154, 98, 2).parafuso(194, 98, 2);
      roda(p.g, 266, 88, 32, 0.3);
      for (const c of [N.o, N.p, N.g, N.m, N.c, N.l, N.b]) p.ret(c, 0, 0, 0, 0);
      p.ret(N.o, 110, 112, 26, 18, 2).ret('#e0a81c', 111, 113, 24, 16, 2).ret('#d8eef0', 114, 115, 12, 7).circ(N.p, 131, 120, 3);
    },
  };
  D[e]();
  return parte === 'carro' && e === 'pintura' ? p.c : p.pronto();
}

type Pt = [number, number];
/** Pontos de luz no perfil do Fusca, em unidades do desenho (x, altura do chão). */
export const LUZ_PERFIL = { farol: [8.9, 26.6], seta: [23.4, 36.4], lanterna: [147.5, 23], setaTras: [146.6, 26.8], palheta: [54, 44.5] } as const;
export const perfil = ([x, y]: readonly [number, number], s = 1): Pt => [(x + 4) * s, (FUSCA.chao - y) * s];
const clarao = (g: CanvasRenderingContext2D, cor: string, x: number, y: number, r: number, forca = 1) => { g.fillStyle = cor; for (const [k, a] of [[1, 0.14], [0.66, 0.2], [0.36, 0.3]]) { g.globalAlpha = a * forca; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill(); } g.globalAlpha = 1; };

export interface PosComandos { seta: 'esq' | 'off' | 'dir'; alerta: boolean; limpador: 0 | 1 | 2; farol: 0 | 1 | 2 }
export const TEM_VIDA: Estacao[] = ['painel', 'frente', 'pintura', 'motor'];
/** O que se mexe ou acende agora nesta vista, desenhado por cima da ilustração. */
export function desenharVivo(e: Estacao, v: Vivo, c: PosComandos): HTMLCanvasElement {
  const p = new Pincel(W, H), brilhos: (() => void)[] = [], g = p.g;
  const brilha = (cor: string, x: number, y: number, r: number, f = 1) => brilhos.push(() => clarao(g, cor, x, y, r, f));
  if (e === 'painel') {
    for (const x of [92, 196]) { // palhetas: 0 = deitadas
      const a = -0.12 - v.palheta * 1.75, bx = x + Math.cos(a) * 50, by = 72 + Math.sin(a) * 50, mx = x + Math.cos(a) * 20, my = 72 + Math.sin(a) * 20;
      p.linha(N.c, 2, [x, 74], [bx, by]).linha(N.p, 3, [mx, my], [bx, by]).circ(N.o, x, 74, 4).circ(N.l, x, 74, 2);
    }
    if (v.carga) { p.circ('#ff5a4a', 192, 93.5, 3); brilha('#ff5a4a', 192, 93.5, 8); }
    if (v.oleo) { p.circ('#ffc629', 213, 93.5, 3); brilha('#ffc629', 213, 93.5, 8); }
    const s = Math.max(v.setaTE, v.setaTD);
    if (s) { p.circ(s === 2 ? '#8dffa8' : '#5fbf80', 199, 93.5, 3); brilha('#8dffa8', 199, 93.5, 8, s / 2); }
    if (c.alerta) { p.circ(s ? '#ff8a7a' : '#b3261e', 237, 108, 7).poli(N.b, [237, 103], [242, 111], [232, 111]); if (s) brilha('#ff5a4a', 237, 108, 14); }
    if (v.lanterna) { p.anel('#ffd76a', 118, 105, 23, 2).anel('#ffd76a', 179, 109, 9.5, 1); brilha('#ffd76a', 118, 105, 30, 0.7); brilha('#ffd76a', 179, 109, 15, 0.7); }
    if (c.farol) p.circ(N.o, 36, 113 + c.farol, 9).circ(N.l, 36, 113 + c.farol, 7).circ('#ffc629', 36, 113 + c.farol, 3); // botão puxado
    const sy = 151 - (c.seta === 'esq' ? -10 : c.seta === 'dir' ? 10 : 0), ly = 145 - c.limpador * 6;
    p.linha(N.o, 6, [58, 172], [22, sy]).linha(N.l, 3, [58, 172], [22, sy]).circ(N.o, 21, sy, 6).circ(N.g, 21, sy, 4.5);
    p.linha(N.o, 6, [58, 172], [108, ly]).linha(N.l, 3, [58, 172], [108, ly]).circ(N.o, 109, ly, 6).circ(N.g, 109, ly, 4.5);
    p.anel(N.o, 58, 190, 50, 7).anel(N.b, 58, 190, 50, 4).linha(N.o, 7, [12, 176], [104, 176]).linha(N.b, 4, [12, 176], [104, 176]).circ(N.o, 58, 173, 14).circ(v.buzina ? N.c : N.g, 58, v.buzina ? 174 : 173, 12).circ('#ffc629', 58, 173, 4);
  }
  if (e === 'frente') {
    for (const x of [122, 170]) {
      const a = -0.16 - v.palheta * 1.45, q: Pt = [x + Math.cos(a) * 34, 59 + Math.sin(a) * 34], m: Pt = [x + Math.cos(a) * 12, 59 + Math.sin(a) * 12];
      p.linha(N.c, 1.5, [x, 60], q).linha(N.g, 2, m, q).circ(N.o, x, 60, 2);
    }
    // Olhando de frente, a esquerda do motorista fica à direita da tela.
    for (const [x, seta, farol] of [[74, v.setaFD, v.farolD], [246, v.setaFE, v.farolE]] as const) {
      if (seta) { p.ret('#ffe08a', x - 8, 65, 16, 8, 4).ret('#fff3c0', x - 5, 66, 9, 4, 2); brilha('#ffb457', x, 69, 24, seta / 2); }
      if (farol) { p.circ(farol === 2 ? '#fff3c0' : '#d9b45a', x, 104, 13, 15).circ(farol === 2 ? '#fffbe8' : '#e8c878', x, 103, 8, 9); brilha('#fff3c0', x, 104, farol === 2 ? 46 : 24, farol === 2 ? 1.3 : 0.7); }
      else if (v.lanterna) { p.circ('#ffd76a', x, 110, 4, 3); brilha('#ffd76a', x, 110, 11); }
    }
    const tras = Math.max(v.setaTE, v.setaTD);
    if (v.lanterna) { p.circ('#ff5a4a', 285, 151, 9, 13); brilha('#ff5a4a', 285, 151, 20); }
    if (tras) { p.circ('#ffe08a', 285, 138, 7, 5); brilha('#ffb457', 285, 138, 16, tras / 2); }
  }
  if (e === 'pintura') {
    const em = (k: keyof typeof LUZ_PERFIL): Pt => { const [x, y] = perfil(LUZ_PERFIL[k], 1.9); return [x + 2, y + 34]; };
    const [fx, fy] = em('farol'), [sx, sy] = em('seta'), [lx, ly] = em('lanterna'), [tx, ty] = em('setaTras'), [wx, wy] = em('palheta');
    const a = -0.95 + v.palheta * 0.75; // de perfil, a palheta sobe pelo vidro
    p.linha(N.g, 2, [wx, wy], [wx + Math.cos(a) * (9 + v.palheta * 12), wy + Math.sin(a) * (9 + v.palheta * 12)]);
    if (v.farolE) { p.circ(v.farolE === 2 ? '#fff3c0' : '#d9b45a', fx, fy, 4, 7); brilha('#fff3c0', fx - 3, fy, 26, v.farolE / 1.5); brilhos.push(() => { g.fillStyle = '#fff3c0'; g.globalAlpha = 0.12 * v.farolE; g.beginPath(); g.moveTo(fx - 2, fy - 5); g.lineTo(0, fy - 14); g.lineTo(0, fy + 34); g.lineTo(fx - 2, fy + 6); g.fill(); g.globalAlpha = 1; }); }
    if (v.setaFE) { p.circ('#ffe08a', sx, sy, 5.5, 3); brilha('#ffb457', sx, sy, 16, v.setaFE / 2); } else if (v.setaFD) brilha('#ffb457', sx, sy - 3, 12, 0.7); // clarão do outro lado
    if (v.lanterna) { p.circ('#ff5a4a', lx, ly, 3.5, 6); brilha('#ff5a4a', lx, ly, 16); }
    if (v.setaTE) { p.circ('#ffe08a', tx, ty, 3, 2.5); brilha('#ffb457', tx, ty, 13, v.setaTE / 2); } else if (v.setaTD) brilha('#ffb457', tx + 3, ty, 10, 0.7);
    if (v.giro) brilhos.push(() => fumacinha(g, 306, 136, v));
  }
  if (e === 'motor') {
    for (const [x, y, r, a] of [[189, 140, 15, v.virabrequim], [189, 62, 14, v.dinamo]] as const) {
      for (let i = 0; i < 3; i++) { const b = a + (i * Math.PI * 2) / 3; p.circ(N.g, x + Math.cos(b) * r, y + Math.sin(b) * r, 4).circ(N.o, x + Math.cos(b) * r, y + Math.sin(b) * r, 3); }
      p.linha('#ffc629', 2, [x + Math.cos(a + 1) * (r + 4), y + Math.sin(a + 1) * (r + 4)], [x + Math.cos(a + 1) * (r + 9), y + Math.sin(a + 1) * (r + 9)]);
    }
    const d = (v.virabrequim * 28) % 12; // dentes da correia: desce de um lado, sobe do outro
    for (let y = 70; y < 136; y += 12) p.linha(N.c, 1.5, [165.5, y + d], [168.5, y + d]).linha(N.c, 1.5, [210, y + 12 - d], [213, y + 12 - d]);
    const k = Math.max(0, v.giro - 0.2) * 1.3; // borboleta do carburador
    p.linha(N.o, 4, [107, 88], [107 + Math.cos(0.9 - k) * 11, 88 + Math.sin(0.9 - k) * 11]).linha('#ffc629', 2, [107, 88], [107 + Math.cos(0.9 - k) * 11, 88 + Math.sin(0.9 - k) * 11]).circ(N.l, 107, 88, 2);
    if (v.giro) brilhos.push(() => fumacinha(g, 270, 172, v));
  }
  const gotas = agua.em(e);
  const c2 = p.pronto();
  for (const q of gotas) { g.fillStyle = '#5f9fb8'; g.fillRect(Math.round(q.x), Math.round(q.y), Math.round(q.r + 1), Math.round(q.r + 1)); g.fillStyle = '#f4fdff'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
  brilhos.forEach((f) => f());
  return c2;
}
function fumacinha(g: CanvasRenderingContext2D, x: number, y: number, v: Vivo): void {
  g.fillStyle = '#d8d4cc';
  for (let i = 0; i < 4; i++) { const k = (v.virabrequim / (Math.PI * 2) + i / 4) % 1; g.globalAlpha = (1 - k) * (0.18 + v.giro * 0.35); g.beginPath(); g.arc(x + k * 30, y - k * 9, 2 + k * (4 + v.giro * 6), 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
