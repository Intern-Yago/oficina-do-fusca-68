// Onde cada móvel fica na oficina. A cena e as fotos do Foto68 leem daqui.
import type { MelhoriaId, Perfil } from '../data/melhorias';
import { desenharFusca } from './fusca';
import { icone } from './icones';
import { DESENHO } from './melhorias';
import { MANTA } from '../core/sujeira';
import { fundo, MOVEIS, MUNDO, type NomeMovel } from './oficina';
import { mecanicoDe, pessoa } from './personagens';

export const MOVEIS_FIXOS: [NomeMovel, number, number][] = [ // chave, x esquerdo, y da base
  ['loja', 112, 112], ['estante', 184, 112], ['compressor', 250, 110], ['ferramentas', 306, 112], ['tambor', 356, 108],
  ['bancada', 400, 114], ['pneus', 550, 128], ['sofa', 18, 352], ['planta', 108, 354],
];
/** Onde cada compra fica: x esquerdo, y da base, e se dá para esbarrar nela. */
export const LUGAR: Record<Exclude<MelhoriaId, 'sofa' | 'celular'>, [number, number, boolean]> = { cafe: [8, 292, true], tv: [146, 354, true], radio: [196, 64, false], poster: [128, 38, false], neon: [380, 32, false], luz: [314, 62, false], elevador: [MUNDO.box.x - 2, MUNDO.box.y + 7, false], absorvente: [MANTA.x, MANTA.y, false], alinhador: [519, 118, true], telefone: [530, 56, false], ventilador: [236, 356, true], frigobar: [6, 176, true], fliperama: [200, 356, true], aquario: [6, 236, true], tapete: [4, 384, false], relogio: [3, 32, false], samambaia: [211, 40, false], miniatura: [446, 70, false] };

export interface FotoOficina { itens: MelhoriaId[]; carro?: string; /** Compra que é a notícia da foto. */ foco?: MelhoriaId; /** Comemoração com confete e troféu. */ festa?: boolean }
/** Na foto posada, o que é da sala de espera vem para perto: x de cada vaga. */
const POSADOS: MelhoriaId[] = ['fliperama', 'tv', 'frigobar', 'aquario', 'cafe', 'ventilador'], VAGAS = [150, 420, 186, 386];
const LARG = 330, ALT = 206, CORES = ['#ffc629', '#c2272d', '#5b9bb5', '#57a55e', '#f2f1e6'];
/** Foto da oficina como ela está: parede na cor da casa, móveis comprados, o carro no box ou o mecânico comemorando. */
export function fotoOficina(f: FotoOficina, perfil: Perfil): HTMLCanvasElement {
  const alvo = f.foco && f.foco !== 'celular' ? (f.foco === 'sofa' ? [18, 352] : LUGAR[f.foco]) as [number, number] : null;
  // Sem uma compra em destaque, a foto é posada junto da parede, para os móveis aparecerem.
  const x0 = alvo ? Math.round(Math.max(0, Math.min(MUNDO.rua - LARG, alvo[0] + 20 - LARG / 2))) : 140, chao = 218;
  const y0 = alvo ? Math.round(Math.max(0, Math.min(MUNDO.oficina - ALT, alvo[1] + 34 - ALT + (alvo[1] < 90 ? 90 : 0)))) : 20;
  const c = document.createElement('canvas'); c.width = LARG; c.height = ALT; const g = c.getContext('2d')!; g.imageSmoothingEnabled = false;
  g.drawImage(fundo(perfil.cor, perfil.oficina), -x0, -y0);
  if (!alvo) { const k = fundo(perfil.cor, perfil.oficina); g.drawImage(k, 0, 316, LARG, 56, 0, 150, LARG, 56); }
  const coisas: { im: HTMLCanvasElement; x: number; y: number; z: number }[] = MOVEIS_FIXOS.map(([k, x, y]) => ({ im: k === 'sofa' && f.itens.includes('sofa') ? DESENHO.sofa() : MOVEIS[k](), x, y, z: y }));
  const perto = alvo ? [] : POSADOS.filter((k) => f.itens.includes(k)).slice(0, f.carro ? 2 : 4);
  perto.forEach((k, i) => { const im = DESENHO[k](); coisas.push({ im, x: VAGAS[i] - (i % 2 ? 0 : im.width / 2 - 12), y: chao - 22, z: chao - 22 }); });
  for (const id of f.itens) if (id !== 'sofa' && id !== 'celular' && !perto.includes(id)) { const [x, y, duro] = LUGAR[id]; coisas.push({ im: DESENHO[id](), x, y, z: duro ? y : id === 'miniatura' ? 115 : id === 'absorvente' ? 0.5 : id === 'elevador' ? 1 : 2 }); }
  if (f.carro) coisas.push({ im: desenharFusca({ cor: f.carro }), x: 212, y: chao, z: chao });
  const eu = pessoa(mecanicoDe(perfil), 'baixo', 0), px = alvo ? Math.min(x0 + LARG - 34, alvo[0] + 46) : f.carro ? 384 : 140 + (LARG - eu.width) / 2, py = alvo ? Math.max(alvo[1] + 8, 150) : chao;
  coisas.push({ im: eu, x: px, y: py, z: py + 1 });
  for (const k of coisas.sort((a, b) => a.z - b.z)) g.drawImage(k.im, Math.round(k.x - x0), Math.round(k.y - k.im.height - y0));
  if (f.festa) {
    const t = icone('trofeu', perfil); g.drawImage(t, px - x0 + Math.round((eu.width - t.width) / 2), py - y0 - eu.height - t.height + 2);
    for (let i = 0; i < 70; i++) { const a = Math.sin(i * 91.7) * 9301, b = Math.sin(i * 47.3) * 7919; g.fillStyle = CORES[i % 5]; g.fillRect(Math.floor((a - Math.floor(a)) * LARG), Math.floor((b - Math.floor(b)) * ALT * 0.85), 3, i % 2 ? 2 : 4); }
  }
  return c;
}
