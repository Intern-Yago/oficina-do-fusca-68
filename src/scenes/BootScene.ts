import { caramelo, PET_ART } from '../art/cao';
import { LEMBRANCA_ART } from '../art/lembrancas';
import Phaser from 'phaser';
import { fundo, caixa, pecaNaMao, balde, rodo, MOVEIS } from '../art/oficina';
import { mecanicoDe, QUADRO, pessoa, type Direcao, type Visual } from '../art/personagens';
import { desenharFusca as fuscaComum, type FuscaOpts } from '../art/fusca';
import { fuscaDoDono } from '../art/plotagem';
import { taca } from '../art/taca';
import { arvore, bagageiro, banco, cesta, DESENHO, fachada, guincho, orelhao } from '../art/melhorias';
import { estado } from '../core/estado';

const DIRS: Direcao[] = ['baixo', 'lado', 'cima'];

/** Monta a folha de sprites de uma pessoa: 3 direções x 4 passos, livre e carregando. */
export function texturaPessoa(cena: Phaser.Scene, chave: string, v: Visual): void {
  if (cena.textures.exists(chave)) cena.textures.remove(chave);
  const c = document.createElement('canvas');
  c.width = QUADRO.w * 4; c.height = QUADRO.h * 12;
  const g = c.getContext('2d')!;
  const t = cena.textures.addCanvas(chave, c)!;
  DIRS.forEach((d, i) => [false, true].forEach((carga, k) => ([0, 1, 2, 3] as const).forEach((f) => {
    const x = f * QUADRO.w, y = (i + k * 3) * QUADRO.h;
    g.drawImage(pessoa(v, d, f, carga), x, y);
    t.add(`${d}${carga ? '-carga' : ''}-${f}`, 0, x, y, QUADRO.w, QUADRO.h);
  })));
  g.drawImage(pessoa({ ...v, fala: true }, 'baixo', 0), 0, 6 * QUADRO.h);
  t.add('baixo-fala', 0, 0, 6 * QUADRO.h, QUADRO.w, QUADRO.h);
  g.drawImage(pessoa({ ...v, fone: true }, 'baixo', 0), QUADRO.w, 6 * QUADRO.h); t.add('fone', 0, QUADRO.w, 6 * QUADRO.h, QUADRO.w, QUADRO.h);
  g.drawImage(pessoa({ ...v, fone: true, fala: true }, 'baixo', 0), QUADRO.w * 2, 6 * QUADRO.h); t.add('fone-fala', 0, QUADRO.w * 2, 6 * QUADRO.h, QUADRO.w, QUADRO.h);
  ([['tonto', { pisca: true }], ['cocar-0', { cocar: 0 }], ['cocar-1', { cocar: 1 }]] as [string, Partial<Visual>][]).forEach(([k, m], i) => { g.drawImage(pessoa({ ...v, ...m }, 'baixo', 0), i * QUADRO.w, 7 * QUADRO.h); t.add(k, 0, i * QUADRO.w, 7 * QUADRO.h, QUADRO.w, QUADRO.h); });
  // Caiu sentado: o tronco desce e as pernas vêm para a frente
  const x = 3 * QUADRO.w, y = 7 * QUADRO.h, corpo = pessoa({ ...v, pisca: true }, 'baixo', 0);
  g.drawImage(corpo, 0, 0, QUADRO.w, 33, x, y + 9, QUADRO.w, 33); g.fillStyle = '#1d1519'; g.fillRect(x + 3, y + 37, 9, 9); g.fillRect(x + 14, y + 37, 9, 9);
  g.fillStyle = v.calca; g.fillRect(x + 4, y + 36, 7, 5); g.fillRect(x + 15, y + 36, 7, 5); g.fillStyle = '#5a4448'; g.fillRect(x + 4, y + 40, 7, 5); g.fillRect(x + 15, y + 40, 7, 5);
  t.add('sentado', 0, x, y, QUADRO.w, QUADRO.h);
  // No sofá: o mesmo corpo sentado, de olhos abertos, quieto ou falando
  [false, true].forEach((fala, i) => { const sx = i * QUADRO.w, sy = 8 * QUADRO.h; g.drawImage(pessoa({ ...v, fala }, 'baixo', 0), 0, 0, QUADRO.w, 33, sx, sy + 6, QUADRO.w, 33); g.drawImage(c, x, y + 36, QUADRO.w, 10, sx, sy + 34, QUADRO.w, 10); if (v.vestido) { g.fillStyle = v.camisa; g.fillRect(sx + 3, sy + 32, 20, 6); } t.add(fala ? 'sofa-fala' : 'sofa', 0, sx, sy, QUADRO.w, QUADRO.h); });
  // Agachado: tronco e cabeça descem 7 pontos, os pés ficam no lugar
  if (chave.startsWith('mecanico')) DIRS.forEach((d, i) => ([0, 1, 2, 3] as const).forEach((f) => { const corpo = pessoa(v, d, f), ax = f * QUADRO.w, ay = (9 + i) * QUADRO.h, l = d === 'lado' ? -2 : 0; g.drawImage(corpo, 0, 37, QUADRO.w, QUADRO.h - 37, ax, ay + 37, QUADRO.w, QUADRO.h - 37); g.drawImage(corpo, Math.max(0, -l), 0, QUADRO.w + l, 32, ax, ay + 7, QUADRO.w + l, 32); t.add(`agacha-${d}-${f}`, 0, ax, ay, QUADRO.w, QUADRO.h); }));
  t.refresh();
}
/** Quatro quadros de roda girando, mais um com o farol aceso. */
export function texturaFusca(cena: Phaser.Scene, cor: string, dono = false): void {
  const desenharFusca = dono ? (o: FuscaOpts) => fuscaDoDono(o, { ...estado.visual, cor }, { nome: estado.perfil.oficina, cor: estado.perfil.cor }) : fuscaComum;
  // Fuligem na tampa do motor de quem pegou fogo
  const suja = (c: HTMLCanvasElement): HTMLCanvasElement => { if (dono || !estado.trabalho?.os.queimado) return c; const g = c.getContext('2d')!; g.save(); g.globalCompositeOperation = 'source-atop'; for (let y = 18; y < 50; y += 2) for (let x = 122; x < 164; x += 2) { const d = Math.hypot((x - 150) / 26, (y - 34) / 18) + (((x * 7 + y * 13) % 11) / 11) * 0.45; if (d < 1) { g.fillStyle = d < 0.55 ? '#2b252bd9' : '#3d383f99'; g.fillRect(x, y, 2, 2); } } g.restore(); return c; };
  for (let i = 0; i < 4; i++) {
    const k = `fusca-${i}`;
    if (cena.textures.exists(k)) cena.textures.remove(k);
    cena.textures.addCanvas(k, suja(desenharFusca({ cor, angulo: (i * Math.PI) / 16, farol: true })));
  }
  if (cena.textures.exists('fusca')) cena.textures.remove('fusca');
  cena.textures.addCanvas('fusca', suja(desenharFusca({ cor })));
}

/** Parede, letreiro e roupa do mecânico, conforme o perfil. */
export function texturaOficina(cena: Phaser.Scene): void {
  const p = estado.perfil, m = mecanicoDe(p);
  if (cena.textures.exists('fundo')) cena.textures.remove('fundo');
  cena.textures.addCanvas('fundo', fundo(p.cor, ['primeiro', 'abrir'].includes(estado.progresso.historia ?? '') ? 'GARAGEM' : p.oficina));
  texturaPessoa(cena, 'mecanico', m); texturaPessoa(cena, 'mecanico-sujo', { ...m, sujo: true }); texturaPessoa(cena, 'mecanico-sem', { ...m, bone: undefined });
}

export class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }
  create(): void {
    void document.fonts.load('14px "Jersey 10"').catch(() => undefined).then(() => {
      texturaOficina(this); this.textures.addCanvas('taca', taca(true)); for (const [k, f] of Object.entries({ cesta, bagageiro, guincho, arvore, banco, orelhao: () => orelhao(), 'orelhao-solto': () => orelhao(true), 'loja-casa': () => fachada('CASAS BAIANAS', '#14406b', 'moveis'), 'loja-roupas': () => fachada('CHEIN', '#8e2f35', 'roupas'), 'loja-casa-noite': () => fachada('CASAS BAIANAS', '#14406b', 'moveis', 'FECHADO'), 'loja-roupas-noite': () => fachada('CHEIN', '#8e2f35', 'roupas', 'FECHADO'), 'loja-pet': () => fachada('PEDIGREE', '#2f6b4f', 'pet'), 'loja-pet-noite': () => fachada('PEDIGREE', '#2f6b4f', 'pet', 'FECHADO'), 'loja-pet-breve': () => fachada('PEDIGREE', '#2f6b4f', 'pet', 'EM BREVE') })) this.textures.addCanvas(k, f());
      for (const [k, v] of [['cao', ''], ['caoc', 'coleira'], ['caob', 'bandana']] as const) for (const i of [0, 1, 2, 3] as const) this.textures.addCanvas(`${k}-${i}`, caramelo(i, v)); for (const [k, f] of Object.entries(PET_ART)) this.textures.addCanvas(`pet-${k}`, f());
      for (const [k, f] of Object.entries(DESENHO)) this.textures.addCanvas(`m-${k}`, f());
      for (const [k, f] of Object.entries(MOVEIS)) this.textures.addCanvas(k, f());
      for (const [k, f] of Object.entries(LEMBRANCA_ART)) this.textures.addCanvas(`lb-${k}`, f());
      this.textures.addCanvas('caixa', caixa());
      this.textures.addCanvas('peca', pecaNaMao());
      this.textures.addCanvas('rodo-balde', balde(true)); this.textures.addCanvas('balde', balde(false)); this.textures.addCanvas('rodo', rodo());
      this.scene.start('workshop');
    });
  }
}
