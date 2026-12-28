import Phaser from 'phaser';

// Cena principal: oficina, mecânico, Fusca do cliente, bancada, PC da loja, porta de entregas.
// TODO(Claude): migrar o protótipo (index.html da raiz) para cá em sistemas:
// movimento/câmera, diálogo, missões/OS, diagnóstico, loja, entrega em caixa,
// carregar peça nas mãos, bancada de testes, instalação e entrega ao cliente.
// Regras completas em CLAUDE.md e docs/GDD.md.
export class WorkshopScene extends Phaser.Scene {
  constructor() { super('workshop'); }
  create(): void {
    this.add.text(24, 24, 'Oficina do Fusca 68 — base Phaser pronta. Ver CLAUDE.md.', {
      fontFamily: 'monospace', fontSize: '18px', color: '#f5e6c8',
    });
  }
}
