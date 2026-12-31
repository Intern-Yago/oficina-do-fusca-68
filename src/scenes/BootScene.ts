import Phaser from 'phaser';
import { fundo, caixa, pecaNaMao, MOVEIS } from '../art/oficina';
import { MECANICO, QUADRO, pessoa, type Direcao, type Visual } from '../art/personagens';
import { desenharFusca } from '../art/fusca';

const DIRS: Direcao[] = ['baixo', 'lado', 'cima'];

/** Monta a folha de sprites de uma pessoa: 3 direções x 4 passos, livre e carregando. */
export function texturaPessoa(cena: Phaser.Scene, chave: string, v: Visual): void {
  if (cena.textures.exists(chave)) cena.textures.remove(chave);
  const c = document.createElement('canvas');
  c.width = QUADRO.w * 4; c.height = QUADRO.h * 6;
  const g = c.getContext('2d')!;
  const t = cena.textures.addCanvas(chave, c)!;
  DIRS.forEach((d, i) => [false, true].forEach((carga, k) => ([0, 1, 2, 3] as const).forEach((f) => {
    const x = f * QUADRO.w, y = (i + k * 3) * QUADRO.h;
    g.drawImage(pessoa(v, d, f, carga), x, y);
    t.add(`${d}${carga ? '-carga' : ''}-${f}`, 0, x, y, QUADRO.w, QUADRO.h);
  })));
  t.refresh();
}
/** Quatro quadros de roda girando, mais um com o farol aceso. */
export function texturaFusca(cena: Phaser.Scene, cor: string): void {
  for (let i = 0; i < 4; i++) {
    const k = `fusca-${i}`;
    if (cena.textures.exists(k)) cena.textures.remove(k);
    cena.textures.addCanvas(k, desenharFusca({ cor, angulo: (i * Math.PI) / 16, farol: true }));
  }
  if (cena.textures.exists('fusca')) cena.textures.remove('fusca');
  cena.textures.addCanvas('fusca', desenharFusca({ cor }));
}

export class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }
  create(): void {
    void document.fonts.load('14px "Jersey 10"').catch(() => undefined).then(() => {
      this.textures.addCanvas('fundo', fundo());
      for (const [k, f] of Object.entries(MOVEIS)) this.textures.addCanvas(k, f());
      this.textures.addCanvas('caixa', caixa());
      this.textures.addCanvas('peca', pecaNaMao());
      texturaPessoa(this, 'mecanico', MECANICO); texturaPessoa(this, 'mecanico-sujo', { ...MECANICO, sujo: true });
      this.scene.start('workshop');
    });
  }
}
