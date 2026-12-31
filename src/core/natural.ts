import { carro } from './carro';
import { estado } from './estado';
import type { Estacao, Teste } from '../missions/types';

// Testes que o jogador faz mexendo no carro, sem precisar do botão "Fazer o teste".
export interface Olhada { pronto: boolean; guia: string }
type Regra = { nome: RegExp; onde: Estacao[]; ver: (dt: number, m: Memoria) => Olhada };
interface Memoria { a: number; b: number; acelerou: boolean; girou: boolean }
const falta = (guia: string): Olhada => ({ pronto: false, guia }), feito: Olhada = { pronto: true, guia: '' };

const alertaESeta = (dt: number, m: Memoria): Olhada => {
  const c = carro.comandos; if (!carro.energia) return falta('Gire a chave para Contato.');
  if (c.alerta) m.a += dt; else if (c.seta !== 'off') m.b += dt;
  if (m.a < 1.6) return falta('Ligue o alerta e observe.');
  return m.b < 1.6 ? falta('Agora desligue o alerta e ligue uma seta.') : feito;
};
const REGRAS: Regra[] = [
  { nome: /^(Ligar e ouvir o motor|Ouvir e inspecionar o escapamento)/i, onde: ['motor'], ver: (dt, m) => {
    if (estado.trabalho!.chave !== 'running') return falta('Dê a partida para ouvir o motor.');
    const g = carro.vivo.giro; if (g > 0.55) m.acelerou = true; else if (g < 0.4) m.a += dt;
    if (m.a < 3) return falta('Ouvindo a lenta. Deixe o motor girar sem acelerar.');
    if (!m.acelerou) return falta('Agora segure o acelerador até o giro subir.');
    return g > 0.4 ? falta('Solte e ouça o giro cair.') : feito;
  } },
  { nome: /^Dar partida e observar o motor/i, onde: ['motor', 'painel'], ver: (_dt, m) => (m.girou ? feito : falta('Gire a chave para Partida e observe.')) },
  { nome: /^Ligar o alerta e observar as quatro/i, onde: ['frente'], ver: (dt, m) => {
    if (!carro.energia) return falta('Gire a chave para Contato.');
    if (carro.comandos.alerta) m.a += dt; return m.a < 2.8 ? falta('Ligue o alerta e olhe as setas.') : feito;
  } },
  { nome: /^(Testar alerta e setas|Comparar: alerta funciona)/i, onde: ['painel', 'frente'], ver: alertaESeta },
  { nome: /^Observar a luz do óleo/i, onde: ['painel'], ver: (dt, m) => {
    const c = estado.trabalho!.chave; if (c === 'contato') m.a += dt; if (c === 'running' && m.a >= 1) m.b += dt;
    return m.a < 1 ? falta('Comece com a chave em Contato e olhe a luz do óleo.') : c !== 'running' ? falta('Agora dê a partida, sem tirar o olho da luz.') : m.b < 4 ? falta('Observe a luz com o motor na lenta.') : feito;
  } },
];
const limpa = (): Memoria => ({ a: 0, b: 0, acelerou: false, girou: false });

class Natural {
  private m = limpa(); private de = '';
  private regra(x: Teste, est: Estacao): Regra | undefined { return REGRAS.find((r) => r.nome.test(x.nome) && r.onde.includes(est)); }
  pendente(est: Estacao): Teste | undefined { const t = estado.trabalho; return t?.fase === 'investigar' ? t.os.testes.find((x) => !t.feitos.includes(x.id) && this.regra(x, est)) : undefined; }
  /** Chamado a cada quadro com a tela aberta. */
  ver(est: Estacao, dt: number): (Olhada & { teste: Teste }) | null {
    const x = this.pendente(est); if (!x) return null;
    const k = `${estado.trabalho!.os.id}${x.id}`; if (k !== this.de) { this.de = k; this.m = limpa(); }
    return { ...this.regra(x, est)!.ver(dt, this.m), teste: x };
  }
  /** Tentou dar a partida. */
  girou(est: Estacao): void { this.ver(est, 0); this.m.girou = true; }
}
export const natural = new Natural();
