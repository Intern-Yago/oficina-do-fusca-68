import { avaliacaoDeCompra, ESPECIAIS, TROCA_PNEU, type EspecialId, type Etapa as Pergunta, type Roteiro } from '../data/especiais';
import { ROUPAS, type RoupaId, type Vaga } from '../data/roupas';
import { alivio, type Escolha, CHEGADA, EQUIPE, equipeDe, PANES, PROVAS_COPA, REAL, type Papel, type ProvaId } from '../data/corrida';
import { HTML_CORRIDA, ORDEM, rodarCorrida } from './corrida';
import { Celular } from './celular';
import { hCopaSite, type AbaCopa } from './copa';
import { passeioADois } from './adois';
import { fala as falaDe, JUNTOS, ROMANCE, type CenaPasseio, type FalaPasseio } from '../data/romance';
import { CORRERIAS, type CorreriaId } from '../data/correrias';
import { HISTORIA, LEMBRANCAS, LICAO, VIDAS, VO } from '../data/vidas';
import { acender, palco, placaDe, rodarTela, type Elenco } from './vitrine';
import { type Visual as Roupa } from '../art/personagens';
import { falaAceita, falaCalada, falaDecidida, falaDuvida, jeitoDe } from '../data/escolhas';
import { TEM_FUNDO, TEM_VIDA, desenharEstacao, desenharVivo } from '../art/estacoes';
import { fotoOficina } from '../art/lugares';
import { fotoPeca } from '../art/pecas';
import { agua, noVidro, TEM_VIDRO } from '../core/agua';
import { desenharVareta, FIM_VARETA, oleoDa } from '../art/vareta';
import { NOME_FERR, REPAROS, reparoDo, type Ferr, type IdReparo } from '../data/reparos';
import { ReparoVivo } from './reparoVivo';
import { cenaDoPasso, cenaDoTeste, cenaMolhado, type Cena } from '../core/cenas';
import { natural } from '../core/natural';
import { desenharTampa, naTampa } from '../art/tampa';
import { alvoPsi, estadoRoda, NOME_RODA, RODAS, rodasDoPasso, rodasDoTeste, TEXTO_RODA, type Qual } from '../data/rodas';
import { naRua, rodarVolta, temVolta } from './volta';
import { HTML_GUINCHO, rodarGuincho, type Viagem } from './guincho';
import type { OrdemServico } from '../missions/types';
import { FRAGEIS } from '../data/frageis';
const RACHA = '<svg class="racha" viewBox="0 0 56 40" aria-hidden="true" shape-rendering="crispEdges"><g fill="none" stroke="#1d1519" stroke-width="3"><path d="M27 17 18 9 13 1M27 17 39 11 45 3M27 17 15 23 5 22M27 17 31 28 28 39M27 17 42 22 53 29"/></g><g fill="none" stroke="#f2f1e6" stroke-width="1.2"><path d="M27 17 18 9 13 1M27 17 39 11 45 3M27 17 15 23 5 22M27 17 31 28 28 39M27 17 42 22 53 29M20 11 24 7M38 12 40 18M18 22 16 29"/></g><g fill="#d8eef0" stroke="#1d1519"><path d="M8 34 13 31 14 37ZM40 34 46 32 44 38ZM21 36 24 33 25 38Z"/></g></svg>';
import { achadoDe, brilhoDe, etapaDe, PEGAR } from '../data/naMao';
import { MesaViva } from './mesaViva';
import type { Modo } from '../core/multimetro';
import { NOME_FERRAMENTA, ondePega, provasDe, type Etapa } from '../data/provas';
import { desenharFusca } from '../art/fusca';
import { RELATO, vazio } from '../data/meuFusca';
import { ANTES_DE_SAIR, PASSEIOS, PLACAS, type Metal, type PasseioId } from '../data/passeios';
import { BRANCO, placa } from '../art/garagem';
import { fuscaDoDono } from '../art/plotagem';
import { GENIOS, GRAUS, PRESENTES, TETO_AFETO, VIZINHOS, type PresenteId } from '../data/afinidade';
import { PLOTAGENS, TETOS, type PlotId, type TetoId, type Visual } from '../data/plotagens';
import { icone, type Icone } from '../art/icones';
import { acompanha, volts } from '../core/carga';
import { clima } from '../core/clima';
import type { Rival } from '../data/prosas';
import { Partida, type Jogo } from './partida';
import { ABAS, alvoDe, CONQUISTAS, type Grupo } from '../data/conquistas';
import { caramelo, PET_ART } from '../art/cao';
import { LACOS, PETS, type Cuidado, type PetId } from '../data/pet';
import { GRAUS_FAMA } from '../core/fama';
import { taca } from '../art/taca';
import { retrato } from '../art/retrato';
import { VERSO_FOTO } from '../data/vidas';
import { ITEM_ART, mochila, type NaMochila } from '../art/mochila';
import { MENSAGENS } from '../data/golpes';
import { SECUNDARIAS, type SecId } from '../data/praca';
import { FEED, PESSOAS, type Comentario } from '../data/telefone';
import { COR_SITE, foto, logo, type Cenario, type SiteId } from '../art/sites';
import { shade } from '../art/pixel';
import { CORES, FRETE, LOJAS, MELHORIAS, type LojaId, type MelhoriaId, type Perfil, TAXA, PERFIL } from '../data/melhorias';
import { DESENHO } from '../art/melhorias';
import { mecanicoDe, pessoa, usaVestido } from '../art/personagens';
import { DADOS, PECAS, TOTAL_CAUSAS, item, type ItemLoja, type Peca } from '../data';
import { NOME_CHAVE, estado, nivel, reais, type Resultado, meta } from '../core/estado';
import { carro } from '../core/carro';
import { OBS_FAROL, OBS_LIMPADOR, OBS_SETA, type Seta } from '../core/comandos';
import { som } from '../core/som';
import type { Cliente, Estacao, EstadoChave, Leitura, Teste } from '../missions/types';

// Interface em DOM por cima do Phaser: texto nítido, rolagem, foco e leitor de
// tela de graça. Uma única <dialog> modal troca de tela; a conversa é à parte.

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const num = (v: number, l: Leitura) => !isFinite(v) ? 'OL' : v.toLocaleString('pt-BR', { minimumFractionDigits: l.decimals, maximumFractionDigits: l.decimals });
const estrelas = (n: number) => `<span class="estrelas" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map((i) => `<svg viewBox="0 0 12 12" class="${i <= n ? 'cheia' : ''}"><path d="M5 0h2v3h5v2h-2v2h1v3h1v2H9v-1H7V9H5v2H3v1H0v-2h1V7h1V5H0V3h5z"/></svg>`).join('')}</span>`;
/** Foto guardada em texto vira desenho, sem segurar a tela. */
const quadroDe = (url: string): HTMLCanvasElement => { const c = document.createElement('canvas'), i = new Image(); c.className = 'minha-foto'; i.onload = () => { c.width = i.width; c.height = i.height; c.getContext('2d')!.drawImage(i, 0, 0); }; i.src = url; return c; };
const tecla = (t: string) => `<kbd class="atalho" aria-hidden="true">${t}</kbd>`;
const ESTRELA = '<svg viewBox="0 0 12 12" class="meta" role="img" aria-label="Tempo para 3 estrelas"><path d="M5 0h2v3h5v2h-2v2h1v3h1v2H9v-1H7V9H5v2H3v1H0v-2h1V7h1V5H0V3h5z"/></svg>';
const $ = <T extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;

type Tela = 'celular' | 'adois' | 'aprendeu' | 'titulo' | 'servico' | 'corrida' | 'chegada' | 'historia' | 'estacao' | 'loja' | 'caderno' | 'quadro' | 'resultado' | 'menu' | 'controles' | 'volta' | 'reparo' | 'save' | 'web' | 'perfil' | 'meu' | 'conquistas' | 'partida' | 'placas' | 'guincho' | 'visual' | 'amigos' | 'bolsa' | 'cao' | 'bilhete' | 'polaroide';
/** Nome e o que tem em cada site do PC. */
const SITES: Record<SiteId, [string, string]> = { loja: ['Peças do Zé', 'Peças para o serviço'], ferramentas: ['Athena Soluções', 'Equipamento de oficina'], casa: ['Casas Baianas', 'Móveis e eletrônicos'], telefonia: ['Fala Fácil', 'Telefone e celular'], roupas: ['Chein', 'Roupas e visual'], pet: ['Pedigree', 'Coisas para o cachorro'], site: ['Site da oficina', 'Avaliações dos clientes'], foto: ['Foto68', 'Fotos e seguidores'], copa: ['Copa Besouro', 'Corridas de Fusca'] };
const ESTACOES_CARRO = DADOS.stations.filter((s) => s.id !== 'bancada');

const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const PISTA: Record<string, string> = { tapete: 'A rua ensina a olhar para os dois lados.', trotes: 'Nem toda ligação é cliente.', bone: 'Algo com asas gosta de chapéus.', ensopado: 'Sem guarda-chuva é mais divertido.', coberta: 'Alguém passa frio de madrugada.', chave: 'Nem todo mundo na noite pode dirigir.', coruja: 'A oficina não dorme.', tombo: 'Criança correndo não tem freio.', soneca: 'O sofá é macio.' };
class Interface {
  aoInteragir: () => void = () => undefined;
  /** A oficina tira o carro do box, chama `volta` e traz de volta. */
  aoTestarNaRua: (fim: () => void) => void = (fim) => fim();
  /** Cena curta na oficina depois de um serviço. Cada tipo aparece uma vez por OS, para não cansar. */
  aoCena: (c: Cena, fim: () => void) => void = (_c, fim) => fim();
  /** O mecânico está pingando de chuva: a parte elétrica não perdoa. */
  molhado = false;
  private perigo(peca: string, comChave: boolean): Cena | null { return this.molhado ? cenaMolhado(peca, comChave, estado.trabalho?.chave !== 'off') : null; }
  private vistas = new Set<string>();
  private encena(c: Cena | null): boolean {
    const k = `${estado.trabalho?.os.id}:${c}`;
    if (!c || this.vistas.has(k) || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    this.vistas.add(k);
    const { est, visor, peca, obs, roda, puxou } = this; this.fechar();
    this.aoCena(c, () => { Object.assign(this, { est, visor, peca, obs, roda, puxou, prova: null, recado: '' }); if (estado.trabalho) this.abrir('estacao'); });
    return true;
  }
  /** Quando a vareta foi puxada (ms), ou 0. */
  private puxou = 0; private leuOleo = false;
  /** Carro em movimento: nada de menu nem de andar. */
  travado = false;
  private pular: () => void = () => undefined;
  volta(fim: () => void, teste?: Teste): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { fim(); return; }
    this.abrir('volta');
    const txt = $('.legenda p', this.dlg), kmh = $('.kmh', this.dlg); let dito = '';
    this.pular = rodarVolta($('.volta canvas', this.dlg), estado.trabalho!.os, (t, v) => { if (t !== dito) txt.textContent = dito = t; kmh.textContent = `${Math.round(v)} km/h`; }, () => { this.fechar(); fim(); }, teste);
  }
  viagem(os: OrdemServico, fim: (v: Viagem) => void): void {
    this.abrir('guincho'); this.pular = rodarGuincho(this.dlg, os, (v) => { this.fechar(); fim(v); }, matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  // ---------- serviços especiais ----------
  private rot: { r: Roteiro; i: number; erros: number; ops: Escolha[]; fora: string[]; fez: string; ganho?: { dinheiro: number; fas: number } } | null = null;
  private mistura = (e: Pergunta): Escolha[] => (e.fixa ? e.ops : [...e.ops].sort(() => Math.random() - 0.5));
  private especial(id: EspecialId): void {
    if (id === 'revisao' || id === 'dois' || id === 'segunda') { this.fechar(); estado.iniciarEspecial(id); return; } const p = estado.podeRoteiro(id); if (!p.ok) { this.fechar(); this.aviso(p.texto); return; }
    let r: Roteiro; if (id === 'rafa') r = { id, quem: 'Rafa', etapas: TROCA_PNEU, fim: '"Agora eu sei a ordem, chefe. E sei o porquê, que é melhor."', pontos: ['Segurança, calço, afrouxar no chão, macaco no suporte, roda em cruz, aperto final no chão.', 'Nunca entre embaixo de um carro que está só no macaco.'], paga: 0 };
    else if (id === 'compra') { const a = avaliacaoDeCompra(); r = { id, quem: 'Diego', etapas: a.etapas, fim: ['"Comprei! Ele já tem até nome."', '"Mostrei a sua lista, e o preço baixou."', '"Obrigado. Eu ia comprar pela cor."'][a.pior], pontos: ['Comece pelo número do chassi e pelo documento.', 'Depois a estrutura: caixas de ar, assoalho e cabeçote. Motor se conserta, ferrugem estrutural custa caro.', 'Peça para ver o motor frio. Motor já quente na chegada esconde partida ruim.'], paga: 45 }; }
    else { const k = PANES[Math.floor(Math.random() * PANES.length)]; r = { id, quem: ['Fernanda', 'Marcos', 'Beatriz', 'Carlos'][Math.floor(Math.random() * 4)], etapas: [{ pergunta: 'Você chega ao acostamento. O que faz antes de abrir o capô?', ops: [{ t: 'Triângulo longe do carro, alerta ligado e todo mundo fora da pista', ok: true, diz: 'Primeiro ser visto. Depois consertar.' }, { t: 'Já vai direto ao motor', diz: 'De costas para o trânsito, sem sinalizar? Não.' }, { t: 'Empurra o carro sem olhar o defeito', diz: 'Só se ele estiver em lugar perigoso. Aqui há acostamento.' }] }, { pergunta: `"${k.sente}" O que você olha primeiro?`, ops: k.olhar }, { pergunta: `${k.olhar.find((x) => x.ok)!.diz} E agora, o que você faz?`, ops: k.fazer }], fim: '"Eu já estava chamando o guincho! Obrigado."', pontos: [k.ensina], paga: 60 }; }
    this.rot = { r, i: 0, erros: 0, ops: this.mistura(r.etapas[0]), fora: [], fez: '' }; this.fechar(); this.abrir('servico');
  }
  private hRoteiro(): string {
    const { r, i, ops, fora, fez, ganho, erros } = this.rot!, e = r.etapas[i], topo = `<header class="topo"><h2>${esc(ESPECIAIS[r.id].nome)}</h2>${ganho ? '' : '<button class="fecha" data-a="fechar">Desistir</button>'}</header>`, gente = r.quem, rosto = this.hRosto(this.rostoDe(gente));
    if (ganho) return `${topo}<div class="servico" data-rola><div class="quem">${rosto}<p><b>${gente}</b><br>${esc(r.fim)}</p></div><p>${erros ? `${erros} ${erros === 1 ? 'resposta errada' : 'respostas erradas'} no caminho.` : 'Sem nenhum erro!'} ${ganho.dinheiro ? `<b>${reais(ganho.dinheiro)}</b> no caixa e ` : ''}<b>${ganho.fas}</b> ${ganho.fas === 1 ? 'seguidor novo' : 'seguidores novos'}.</p><h3>Leve para o seu Fusca</h3><ul>${r.pontos.map((p) => `<li>${esc(p)}</li>`).join('')}</ul><button class="forte" autofocus data-a="fechar">Fechar</button></div>`;
    return `${topo}<div class="servico" data-rola><small>Passo ${i + 1} de ${r.etapas.length}</small><div class="quem">${rosto}<p>${esc(e.pergunta)}</p></div>${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''}${fez ? '<button class="forte" autofocus data-a="segue">Continuar</button>' : `<div class="respostas">${ops.map((o, k) => `<button data-a="responde:${k}" ${fora.includes(o.t) ? 'disabled' : ''}>${esc(o.t)}</button>`).join('')}</div>`}</div>`;
  }
  private responde(k: number): void { const q = this.rot!, o = q.ops[k]; if (!o || q.fez || q.fora.includes(o.t)) return; this.recado = o.diz; this.recadoBom = !!o.ok; if (o.ok) { q.fez = o.t; som.certo(); } else { q.erros++; q.fora.push(o.t); som.erro(); } this.pintar(); }
  private passoRoteiro(): void { const q = this.rot!; if (!q.fez) return; q.fez = ''; q.fora = []; this.recado = ''; if (++q.i >= q.r.etapas.length) { q.i--; q.ganho = estado.fimRoteiro(q.r.id, q.erros, q.r.paga); if (q.ganho.dinheiro) som.dinheiro(); } else q.ops = this.mistura(q.r.etapas[q.i]); this.pintar(); }
  private hEspeciais(): string {
    if (estado.trabalho) return ''; return `<details class="especiais"><summary>Serviços especiais <small>carros com história</small></summary><ul class="lista">${(Object.keys(ESPECIAIS) as EspecialId[]).map((id) => { const e = ESPECIAIS[id], p = estado.podeRoteiro(id), os = ['revisao', 'dois', 'segunda'].includes(id), ok = os ? estado.progresso.concluidas >= e.pede : p.ok; return `<li class="${ok ? '' : 'trancada'}"><div><b>${e.nome}</b><small>${ok ? e.texto : p.ok ? '' : esc(p.texto)}</small></div>${ok ? `<button data-a="especial:${id}">Aceitar</button>` : ''}</li>`; }).join('')}</ul></details>`;
  }
  private hCorrerias(): string {
    if (estado.trabalho) return ''; const r = estado.podeCorreria(); return `<details class="especiais"><summary>Correria e silêncio <small>para usar as pernas</small></summary>${r.ok ? '' : `<p>${esc(r.texto)}</p>`}<ul class="lista">${(Object.keys(CORRERIAS) as CorreriaId[]).map((id) => `<li class="${r.ok ? '' : 'trancada'}"><div><b>${CORRERIAS[id].nome}</b><small>${CORRERIAS[id].texto}</small></div>${r.ok ? `<button data-a="correria:${id}">${estado.progresso.correrias?.[id] ? 'De novo' : 'Aceitar'}</button>` : ''}</li>`).join('')}</ul></details>`;
  }
  private hRoupas(): string {
    if (this.batismo || this.depois) return ''; const grupo = (v: Vaga, t: string): string => `<fieldset><legend>${t}</legend><div class="cabide">${(Object.keys(ROUPAS) as RoupaId[]).filter((k) => ROUPAS[k].vaga === v).map((k) => { const r = ROUPAS[k], tem = estado.roupas.includes(k), usa = this.rasc!.veste?.[v] === k; return `<button data-a="roupa:${k}" aria-pressed="${usa}" style="--c:${r.cor}"><i></i><b>${r.nome}</b><small>${r.faz}</small><span>${tem ? (usa ? 'Vestindo' : 'É sua') : usa ? `Provando, ${reais(r.preco)}` : reais(r.preco)}</span></button>`; }).join('')}</div></fieldset>`;
    return `<h3>Guarda-roupa</h3><p>Toque para provar e toque de novo para tirar. Provar é de graça: você só paga quando confirmar.</p>${grupo('casaco', 'Por cima do macacão')}${grupo('cabeca', 'Na cabeça')}${grupo('pes', 'Nos pés')}`;
  }
  // ---------- Copa Besouro ----------
  private cheg: { prova: ProvaId; papel: Papel; lugar: number; desistiu: boolean; panes: string[]; erros: number; dinheiro: number; fas: number; subiu?: string; treino?: boolean } | null = null;
  /** `treino`: de graça, quantas vezes quiser, e nada vai para o estado (nem dinheiro, nem pontos, nem fama). */
  private correr(id: ProvaId, papel: Papel, treino = false): void {
    const r = treino ? { ok: true, texto: '' } : estado.largar(id, papel); if (!r.ok) { this.recado = r.texto; this.recadoBom = false; som.erro(); this.pintar(); return; }
    const equipe = estado.temEquipe, prova = PROVAS_COPA[id], nosso = papel === 'piloto' || equipe, farol = prova.escuro > 0.3; this.fechar(); this.abrir('corrida');
    this.pular = rodarCorrida(this.dlg, { prova, papel, carro: nosso ? fuscaDoDono({ farol }, estado.visual, { nome: estado.perfil.oficina, cor: estado.perfil.cor }, estado.visual.teto !== 'nada') : fuscaDoDono({ farol }, { cor: '#f4f2ea', cor2: '#2e7d6b', plot: 'chamas', teto: 'nada' }, { nome: 'EQUIPE', cor: '#2e7d6b' }), box: mecanicoDe(estado.perfil), piloto: papel === 'piloto' ? estado.perfil.nome : equipe ? 'Rafa' : 'Nando', ajudante: papel === 'piloto' && equipe && !treino ? 'Rafa' : undefined, alivio: alivio(estado.copa.vitorias), calmo: matchMedia('(prefers-reduced-motion: reduce)').matches }, (b) => { this.fechar(); this.cheg = { prova: id, papel, ...b, ...(treino ? { dinheiro: 0, fas: 0, treino } : estado.chegada(id, papel, b.lugar, b.desistiu)) }; if (this.cheg.dinheiro) som.dinheiro(); this.abrir('chegada'); });
  }
  private hChegada(): string {
    const c = this.cheg!, frase = CHEGADA[c.lugar === 1 ? 'p1' : c.lugar <= 3 ? 'podio' : c.lugar < 6 ? 'meio' : 'fim'], panes = PANES.filter((p) => c.panes.includes(p.id));
    return `<header class="topo"><h2>${c.treino ? 'Treino: ' : ''}${PROVAS_COPA[c.prova].nome}</h2></header><div class="menu" data-rola><p class="lugar">${c.desistiu ? 'Abandonou' : `${ORDEM[c.lugar - 1]} lugar`}</p><p>${c.treino ? (c.desistiu ? 'Treino é para isso mesmo. Tente de novo quando quiser.' : c.lugar === 1 ? 'Na prova de verdade, este ritmo vence. Pode se inscrever.' : c.erros ? `Foram ${c.erros} ${c.erros === 1 ? 'erro' : 'erros'} no box. Cada um custa tempo: leia o sintoma antes de escolher.` : 'O box foi perfeito. O tempo que falta está nas curvas: freie na reta e saia acelerando.') : c.desistiu ? 'Parar com o carro inteiro também é decisão de mecânico. Sem prêmio desta vez.' : frase[c.erros % frase.length]}</p>${c.treino ? '<p>Treino não paga nem conta para a Copa.</p>' : c.desistiu ? '' : `<p><b>${reais(c.dinheiro)}</b> no caixa e <b>${c.fas}</b> seguidores novos.</p>`}${c.prova === 'final' && c.lugar === 1 && !c.desistiu && !c.treino ? '<div class="cartao destaque ganhou-taca"><i data-taca></i><div><h3>A Copa Besouro é sua!</h3><p>O troféu vai para a oficina, ao lado da porta da garagem.</p></div></div>' : ''}${c.subiu ? `<div class="cartao destaque"><h3>${c.subiu}</h3><p>${EQUIPE.find((e) => e.nome === c.subiu)!.texto}</p></div>` : ''}${panes.length ? `<div><h3>O que a pista ensinou</h3><ul>${panes.map((p) => `<li>${esc(p.ensina)}</li>`).join('')}</ul></div>` : ''}<p><small>${REAL}</small></p>${c.treino ? `<button class="forte" autofocus data-a="treinocopa:${c.prova}:${c.papel}">Treinar de novo</button><button data-a="fechar">Voltar para a oficina</button>` : '<button class="forte" autofocus data-a="fechar">Voltar para a oficina</button>'}</div>`;
  }
  private abaCopa: AbaCopa = 'provas';
  private hCopa(): string { return hCopaSite(this.abaCopa, this.hLogo('copa'), this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''); }
  private hConviteCopa(): string { return `<section class="copa" aria-label="Copa Besouro"><h3>Copa Besouro</h3><p>${estado.copaInscrito ? 'Corridas, classificação e resultados ficam no site da Copa.' : 'Eles procuram mecânico para o box e piloto com Fusca próprio.'}</p><button class="comprar" data-a="ircopa">${estado.copaInscrito ? 'Abrir a Copa' : 'Ver a inscrição'}</button></section>`; }
  // ---------- celular ----------
  fone!: Celular;
  private abrirFone(): void {
    if (!estado.temCelular) { this.aviso('Você ainda não tem celular. Ele vende na Fala Fácil, pelo PC da oficina.'); return; } if (estado.correria) return; this.recado = ''; this.fone.inicio(); som.clique(); this.abrir('celular');
  }
  // ---------- passeio a dois ----------
  private par: { quem: string; cena: CenaPasseio; falas: FalaPasseio[]; i: number; bons: number; decidiu?: 'namorar' | 'amizade' } | null = null;
  passear(): void {
    const P = estado.progresso, m = P.marcado, r = P.romance; if (!m || !r) return; const j = m.junto !== undefined ? JUNTOS[m.junto] : null, p = j ? { cena: j.cena, falas: j.falas(m.quem) } : ROMANCE[m.quem][Math.min(2, r.cap)];
    this.par = { quem: m.quem, cena: p.cena, falas: [...p.falas], i: 0, bons: 0 }; this.abrir('adois');
  }
  private hADois(): string {
    const p = this.par!, f = p.falas[p.i], foto = !f.quem ? '' : f.quem === 'Você' ? '<i class="avatar" data-rosto="eu"></i>' : this.hRosto(this.rosto(f.quem));
    return `<canvas class="cena-t" aria-hidden="true"></canvas><button class="pular-hq" data-a="fotopar">Tirar foto</button><div class="fala-hq ${f.quem ? '' : 'narra'} ${f.ops ? 'escolhe' : ''}">${foto}<div>${f.quem ? `<b>${esc(f.quem)}</b>` : ''}<p>${esc(f.t)}</p></div><button class="forte" autofocus data-n data-a="par">Continuar</button>${f.ops ? `<div class="ops-par">${f.ops.map((o, i) => `<button data-a="par:${i}">${esc(o.t)}</button>`).join('')}</div>` : ''}<i style="--p:${Math.round(((p.i + 1) / p.falas.length) * 100)}%" aria-hidden="true"></i></div>`;
  }
  private andarPar(v: string): void {
    const p = this.par!, f = p.falas[p.i]; if (this.completarHq) { this.completarHq(); if (!v) return; } if (f.ops && !v) return;
    if (f.ops) { const o = f.ops[Number(v)]; if (o.bom) { p.bons++; som.brilho(); } if (o.faz) p.decidiu = o.faz; p.falas.splice(p.i + 1, 0, ...falaDe(p.quem, o.r)); }
    som.clique(); if (p.i + 1 < p.falas.length) { p.i++; this.trocarFala(); return; }
    const { quem, bons, decidiu } = p; this.par = null; estado.passeou(bons, decidiu); this.fechar(); this.aviso(decidiu === 'namorar' ? `Você e ${quem} estão namorando!` : decidiu ? `A amizade com ${quem} ficou ainda mais forte.` : `Que passeio bom! ${quem} gostou de sair com você.`);
  }
  manche = { x: 0, y: 0 };
  private raiz = $('#ui');
  private dlg!: HTMLDialogElement;
  private tela: Tela | null = null;
  private est: Estacao = 'frente';
  private peca = '';
  private visor: { titulo: string; texto: string; leitura?: Leitura; de?: number; pontas?: [string, string]; esperado?: string; ok: boolean; /** Tensão de carga: o número segue o giro do motor. */ vivo?: boolean } | null = null;
  /** Peça sendo testada na bancada: etapa na tela, se já foi feita e se passou. */
  private prova: { uid: number; i: number; feito: boolean; boa: boolean; mesa: MesaViva } | null = null;
  private modo: Modo = 'off';
  /** Borrifador na mão, nas telas com para-brisa. */
  private roda: Qual = 'DE';
  private borrifador = false; private molhou = false;
  private busca = ''; private categoria = ''; private sub = ''; private ordem = ''; private ficha = '';
  private carrinho: string[] = []; private verCarrinho = false;
  private abaCaderno: 'os' | 'notas' = 'os';
  private recado = ''; private recadoBom = false;
  private res: Resultado | null = null;
  private fala: { c: Cliente; falas: string[]; i: number; fim?: () => void; ops?: { t: string; f: () => void }[] } | null = null;
  /** Botão de correr do celular. */
  correndo = false;
  /** Agachado pelo botão do celular: liga e desliga. */
  agachado = false;
  aoCorreria: (id: CorreriaId) => void = () => undefined;
  botaoAgachar(mostra: boolean): void { const b = $('#b-agachar'); b.hidden = !mostra; b.setAttribute('aria-pressed', 'false'); this.agachado = false; if (!mostra) this.correria(null); }
  /** Faixa de tempo, distância ou silêncio das correrias. */
  correria(d: { t: string; k: number } | null): void { const e = $('#correria'); e.hidden = !d || this.ocupado(); if (!d) return; const b = $('b', e); if (b.textContent !== d.t) b.textContent = d.t; e.style.setProperty('--k', String(Math.max(0, d.k))); e.classList.toggle('pouco', d.k < 0.3); }
  /** O que levar da correria para o Fusca de verdade. */
  ligaram(nome: string, falas: string[], fim: () => void, corta: () => void, ops?: { t: string; f: () => void }[]): void { this.recado = ''; this.fone.receber(nome, falas, fim, corta, ops); }
  lembrar(titulo: string, texto: string): void { this.lembrete = [titulo, texto]; this.abrir('aprendeu'); }
  private lembrete: [string, string] = ['', ''];
  private avisoT = 0;
  private obs = '';

  constructor() {
    this.raiz.innerHTML = `
      <header id="hud" hidden>
        <button id="objetivo" data-a="caderno" aria-label="Objetivo atual. Abrir a ordem de serviço"><span id="obj-txt"></span></button>
        <div id="conta" aria-live="off"></div>
        <button id="b-fone" data-a="fone" aria-label="Abrir o celular" hidden></button>
        <button id="b-menu" data-a="menu" aria-label="Menu e pausa"><i></i><i></i><i></i></button>
      </header>
      <p id="licao" role="status" hidden></p><div id="correria" hidden><b></b><i></i></div>
      <div id="placa" hidden aria-hidden="true"></div>
      <div id="aviso" role="status" hidden></div>
      <div id="conquista" role="status" popover="manual"></div>
      <section id="conversa" hidden aria-live="polite"><canvas width="26" height="26"></canvas><div><b></b><p></p></div><button data-a="falar">Continuar</button></section>
      <div id="toque"><div id="manche" aria-hidden="true"><i></i></div><button id="b-correr">Correr</button><button id="b-agachar" aria-pressed="false" hidden>Agachar</button><button id="b-acao" data-a="agir">Agir</button></div>
      <dialog id="tela"></dialog>`;
    this.dlg = $('#tela') as HTMLDialogElement;
    const cel = icone('fone', estado.perfil); cel.setAttribute('aria-hidden', 'true'); $('#b-fone').append(cel);
    this.fone = new Celular({ dlg: this.dlg, raiz: this.raiz, pintar: () => this.pintar(), abrir: () => this.abrir('celular'), fechar: () => this.fechar(), aviso: (t) => this.aviso(t), rosto: (n) => this.hRosto(this.rosto(n)), logo: (k) => this.hLogo(k), recado: () => this.recado, entrar: (a) => { this.recado = ''; this.aPe = false; if (a === 'roupas') { this.depois = null; this.rasc = { ...estado.perfil }; } }, telas: { casa: () => this.hVende('casa'), ferramentas: () => this.hVende('ferramentas'), pet: () => this.hPet(), roupas: () => `<div class="site chein" style="--marca:${COR_SITE.roupas}" data-rola><div class="faixa"><h2>${this.hLogo('roupas')}<span>CHEIN</span></h2><p>Roupa de oficina e de passeio.</p></div>${this.hPerfil()}</div>`, foto: () => this.hFoto(), copa: () => this.hCopa(), conquistas: () => `<div class="conq-fone" data-rola>${this.hConquistas()}</div>` } });
    this.raiz.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]');
      if (b && !(b as HTMLButtonElement).disabled) { const [a, ...r] = b.dataset.a!.split(':'); this.acao(a, r.join(':')); }
    });
    this.dlg.addEventListener('cancel', (e) => { e.preventDefault(); this.voltar(); });
    this.dlg.addEventListener('keydown', (e) => {
      const i = e.target as HTMLInputElement; if (e.key !== 'Enter' || e.isComposing) return;
      const a = i.dataset.coment ? `comentar:${i.dataset.coment}` : i.id === 'legenda' ? 'postar:' : ['arroba', 'bio'].includes(i.id) ? 'salvarfoto:' : '';
      if (a) { e.preventDefault(); const [x, ...y] = a.split(':'); this.acao(x, y.join(':')); }
    });
    this.dlg.addEventListener('input', (e) => {
      const i = e.target as HTMLInputElement;
      if (i.id === 'busca') { this.busca = i.value; this.listaLoja(); }
      if (i.dataset.nota) { (estado.meuFusca().lista[i.dataset.nota] ??= vazio()).nota = i.value.slice(0, 1500); estado.mudou(); }
      if (i.dataset.feito) { const [q, c] = i.dataset.feito.split(':'), k = (estado.meuFusca().lista[q] ??= vazio()); k.feitos = i.checked ? [...new Set([...k.feitos, c])] : k.feitos.filter((x) => x !== c); estado.mudou(); }
      if (i.id === 'mais-defeito' && i.value) { estado.meuFusca().lista[i.value] ??= vazio(); this.meu = i.value; estado.mudou(); this.pintar(); }
      if (i.dataset.perfil) { this.rasc![i.dataset.perfil as 'nome' | 'oficina'] = i.value; this.provador(); }
      if (i.id === 'ordem') { this.ordem = i.value; this.listaLoja(); }
      if (i.dataset.check) { estado.progresso.checklist[i.dataset.check] = i.checked; estado.mudou(); }
    });
    window.addEventListener('keydown', (e) => this.tecla(e));
    window.addEventListener('keydown', (e) => { if (e.code === 'Tab' && this.tela) document.documentElement.classList.add('com-tab'); });
    window.addEventListener('pointerdown', () => document.documentElement.classList.remove('com-tab'), true);
    estado.addEventListener('mudou', () => this.hud());
    estado.addEventListener('placa', (e) => { const p = PLACAS[(e as CustomEvent<string>).detail]; som.certo(); this.aviso(`${p.metal === 'trofeu' ? 'Troféu' : 'Placa'} na parede da garagem: ${p.nome}!${p.premio ? ` Veio com ${reais(p.premio)}.` : ''}`); });
    estado.addEventListener('passeio', (e) => { const d = (e as CustomEvent<{ id: PasseioId; ganho: number; fas: number; venceu: boolean }>).detail; som.caixa(); this.aviso(`Seu Fusca voltou! ${d.venceu ? 'Primeiro lugar na exposição! ' : ''}${d.ganho ? `${reais(d.ganho)} e ` : ''}${d.fas} seguidores novos.`); if (this.tela === 'meu') this.pintar(); });
    estado.addEventListener('copa', () => this.aviso('Chegou um convite no Foto68: a Copa Besouro quer você no box!'));
    estado.addEventListener('fama', (e) => this.aviso(`A oficina agora é: ${(e as CustomEvent<string>).detail}. Os próximos serviços pagam mais.`));
    estado.addEventListener('marco', (e) => this.aviso(`${(e as CustomEvent<number>).detail.toLocaleString('pt-BR')} seguidores no Foto68! A oficina já publicou.`));
    estado.addEventListener('conquista', (e) => { this.fila.push(...(e as CustomEvent<string[]>).detail); this.festejar(); });
    // Acelerador: vale enquanto o botão ou a tecla V estiver pressionado.
    const solta = () => som.acelerar(false);
    this.dlg.addEventListener('pointerdown', (e) => { if ((e.target as HTMLElement).closest('.pedal:not(:disabled)')) som.acelerar(true); });
    this.dlg.addEventListener('contextmenu', (e) => { if ((e.target as HTMLElement).closest('.pedal')) e.preventDefault(); });
    for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, solta);
    window.addEventListener('keyup', (e) => { if (e.code === 'Space' && this.noCarro() && estado.trabalho?.chave === 'running') e.preventDefault(); if (['KeyV', 'Space', 'Enter'].includes(e.code)) solta(); });
    window.addEventListener('pointermove', (e) => { this.prova?.mesa.mover(e); this.mao?.mesa.mover(e); if (this.tela === 'reparo') this.rep?.mover(e); });
    for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, (e) => { this.prova?.mesa.soltar(); this.mao?.mesa.soltar(); if (this.tela === 'reparo') this.rep?.soltar(e); });
    const cor = $('#b-correr'), aga = $('#b-agachar'); aga.addEventListener('click', () => { this.agachado = !this.agachado; aga.setAttribute('aria-pressed', String(this.agachado)); });
    cor.addEventListener('pointerdown', (e) => { cor.setPointerCapture(e.pointerId); this.correndo = true; });
    for (const ev of ['pointerup', 'pointercancel']) cor.addEventListener(ev, () => { this.correndo = false; });
    this.montarManche();
    this.hud();
  }

  private toque(): void { this.licao(); $('#toque').hidden = this.ocupado(); this.manche = { x: 0, y: 0 }; this.correndo = false; }
  /** Menu de pausa aberto, ou uma tela que se abre por ele: o jogo inteiro espera. */
  get pausado(): boolean { return !this.travado && ['menu', 'controles', 'save', 'conquistas'].includes(this.tela ?? ''); }
  ocupado(): boolean { return this.travado || this.fone.fotografando || !!this.tela || !!this.fala; }

  // ---------- teclado e toque ----------
  private tecla(e: KeyboardEvent): void {
    if (this.fone.fotografando) { this.fone.tecla(e); return; }
    const a = e.target as HTMLElement;
    if (a.matches('input:not([type=checkbox]), select, textarea')) return; // regra 5: nunca roubar tecla de campo de texto
    if (e.code === 'KeyV' && !e.ctrlKey && !e.metaKey && !e.altKey && estado.trabalho?.chave === 'running') { som.acelerar(true); return; }
    if (a.matches('.pedal') && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); som.acelerar(true); return; }
    if (this.fala) {
      const bs = [...document.querySelectorAll<HTMLButtonElement>('#conversa .opcoes button')];
      if (bs.length) {
        const n = /^Digit[1-9]$/.test(e.code) ? Number(e.code[5]) - 1 : -1, i = bs.indexOf(document.activeElement as HTMLButtonElement), passo = ['ArrowDown', 'KeyS'].includes(e.code) ? 1 : ['ArrowUp', 'KeyW'].includes(e.code) ? -1 : 0;
        if (bs[n]) { e.preventDefault(); bs[n].click(); } else if (passo) { e.preventDefault(); bs[(i + passo + bs.length) % bs.length].focus(); } else if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) bs[Math.max(0, i)].click(); }
        return;
      }
      if (['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); if (!e.repeat) this.avancarFala(); }
      return;
    }
    if (this.tela) {
      if (e.code === 'KeyF' && this.tela === 'loja' && !e.ctrlKey && !e.metaKey) { const b = this.dlg.querySelector<HTMLElement>('#busca'); if (b) { e.preventDefault(); b.focus(); } }
      if (/^Digit[1-9]$/.test(e.code)) { const b = this.dlg.querySelectorAll<HTMLButtonElement>('[data-n]')[Number(e.code[5]) - 1]; if (b) { e.preventDefault(); b.click(); } }
      if (this.noCarro() && estado.trabalho && !e.ctrlKey && !e.metaKey && !e.altKey && this.atalho(e)) return;
      if ((e.code === 'KeyQ' && this.tela === 'caderno') || (e.code === 'KeyM' && this.tela === 'quadro') || (e.code === 'KeyB' && this.tela === 'bolsa')) this.voltar(); else if (e.code === 'KeyF' && this.tela === 'celular') this.fechar();
      return;
    }
    if (e.ctrlKey && !this.travado && !e.repeat && ['KeyE', 'Space'].includes(e.code)) { e.preventDefault(); this.aoInteragir(); return; } // agachado com Ctrl
    if (this.travado || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const m: Record<string, () => void> = { KeyE: () => this.aoInteragir(), Space: () => this.aoInteragir(), Enter: () => this.aoInteragir(), KeyQ: () => this.caderno(), KeyM: () => this.quadro(), KeyB: () => this.abrir('bolsa'), KeyF: () => this.abrirFone(), Escape: () => this.abrir('menu'), Tab: () => $('#objetivo').classList.toggle('aberto') };
    if (m[e.code]) { e.preventDefault(); m[e.code](); }
  }
  /** Atalhos dos comandos, com a cara no carro. As setas do teclado andam uma posição por vez, como a alavanca. */
  private atalho(e: KeyboardEvent): boolean {
    const c = carro.comandos, t = estado.trabalho!, vai = (a: string) => { e.preventDefault(); if (!e.repeat) this.dlg.querySelector<HTMLElement>(`[data-a="${a}"]`)?.click(); return true; };
    if (e.code === 'Space' && t.chave === 'running') { e.preventDefault(); som.acelerar(true); return true; }
    if (e.code === 'KeyC') return vai(`chave:${t.chave === 'off' ? 'contato' : t.chave === 'contato' ? 'running' : 'off'}`);
    if (!this.dlg.querySelector('[data-a^="cmd:"]')) return false;
    const seta = ['esq', 'off', 'dir'], i = seta.indexOf(c.seta), passo = (n: number, m: number) => Math.max(0, Math.min(m, n));
    switch (e.code) {
      case 'ArrowLeft': return vai(`cmd:seta:${seta[passo(i - 1, 2)]}`);
      case 'ArrowRight': return vai(`cmd:seta:${seta[passo(i + 1, 2)]}`);
      case 'ArrowUp': return vai(`cmd:farol:${passo(c.farol + 1, 2)}`);
      case 'ArrowDown': return vai(`cmd:farol:${passo(c.farol - 1, 2)}`);
      case 'KeyL': return vai(`cmd:limpador:${(c.limpador + 1) % 3}`);
      case 'KeyX': return vai(`cmd:alerta:${c.alerta ? 0 : 1}`);
      case 'KeyB': return vai('cmd:buzina:');
      case 'KeyG': return vai('borrifador:');
      case 'KeyT': return vai('tampa:');
    }
    return false;
  }
  private montarManche(): void {
    const b = $('#manche'), p = $('#manche i');
    const move = (e: PointerEvent) => {
      const r = b.getBoundingClientRect(), R = r.width / 2;
      let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
      const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
      this.manche = m < 0.18 ? { x: 0, y: 0 } : { x, y };
      p.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
    };
    const solta = () => { this.manche = { x: 0, y: 0 }; p.style.transform = ''; };
    b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); move(e); });
    b.addEventListener('pointermove', (e) => { if (b.hasPointerCapture(e.pointerId)) move(e); });
    b.addEventListener('pointerup', solta); b.addEventListener('pointercancel', solta);
  }

  // ---------- HUD ----------
  private hud(): void {
    const t = estado.trabalho;
    $('#obj-txt').textContent = estado.objetivo(); this.licao();
    $('#b-fone').hidden = !estado.temCelular;
    $('#conta').innerHTML = t ? `<span>Orçamento <b>${reais(t.os.orcamento - t.gasto)}</b></span>${estado.naGaragem && !t.os.meu ? '' : `<span class="${t.tempo > t.os.prazo ? 'estourou' : ''}" title="${t.tempo <= meta(t.os) ? 'Entregando até aqui, dá para ganhar 3 estrelas' : 'Prazo do cliente'}">${t.tempo <= meta(t.os) ? `${ESTRELA} ` : 'Prazo '}<b>${t.tempo}/${t.tempo <= meta(t.os) ? meta(t.os) : t.os.prazo} min</b></span>`}` : `<span>Nível <b>${nivel(estado.progresso.xp).n}</b></span><span>Caixa <b>${reais(estado.dinheiro)}</b></span>`;
  }
  placa(txt: string | null, x = 0, y = 0): void {
    const p = $('#placa');
    p.hidden = !txt;
    $('#b-acao').classList.toggle('pronto', !!txt);
    if (!txt) return;
    if (p.dataset.t !== txt) { p.dataset.t = txt; p.innerHTML = `<kbd>E</kbd>${esc(txt)}`; }
    p.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
  }
  private fila: string[] = []; private festa = false;
  /** Mostra uma conquista por vez. Muitas de uma vez (save antigo) viram um aviso só. */
  private festejar(): void {
    if (this.festa || !this.fila.length) return; this.festa = true;
    const muitas = this.fila.length > 3, n = this.fila.length, premio = this.fila.reduce((s, k) => s + CONQUISTAS[k].premio, 0), k = this.fila.shift()!, d = $('#conquista'); if (muitas) this.fila = [];
    d.innerHTML = `<b>${muitas ? `${n} conquistas liberadas` : `Conquista: ${esc(CONQUISTAS[k].nome)}`}</b><span>${muitas ? 'Pelo que você já fez até aqui.' : esc(CONQUISTAS[k].faz)} +${reais(muitas ? premio : CONQUISTAS[k].premio)}</span>`;
    if (typeof d.showPopover === 'function') { d.hidePopover?.(); d.showPopover(); } d.classList.add('mostra'); som.certo();
    setTimeout(() => { d.classList.remove('mostra'); if (typeof d.hidePopover === 'function') d.hidePopover(); this.festa = false; this.festejar(); }, 4200);
  }
  aviso(txt: string): void {
    const a = $('#aviso'); a.textContent = txt; a.hidden = false;
    clearTimeout(this.avisoT); this.avisoT = window.setTimeout(() => { a.hidden = true; }, 4500);
  }

  // ---------- conversa ----------
  /** Com `ops`, a última fala termina em escolhas em vez de fechar. */
  conversa(c: Cliente, falas: string[], fim?: () => void, ops?: { t: string; f: () => void }[]): void {
    this.fala = { c, falas, i: 0, fim, ops: ops?.length ? ops : undefined }; this.toque();
    this.mostrarFala();
  }
  /** Mais de um caminho certo: explica, e o cliente escolhe. Se ele travar, quem escolhe é o jogador. */
  combinar(): void {
    const k = estado.caminhos(), c = estado.trabalho?.os.cliente; if (!k || !c) return;
    const jeito = jeitoDe(), ps = k.opcoes.map((o) => o.preco), nomes = ['Um jeito', 'Outro', 'E tem mais um'];
    const falas = [`> ${c.nome}, ${k.achei.charAt(0).toLowerCase()}${k.achei.slice(1)}`, `> Tem ${k.opcoes.length === 2 ? 'dois jeitos' : 'três jeitos'} de fazer, todos certos. Vou explicar.`, ...k.opcoes.map((o, i) => `> ${nomes[i]}: ${o.explica.charAt(0).toLowerCase()}${o.explica.slice(1)} Fica em ${reais(o.preco)}.`)];
    const fecha = (o: (typeof k.opcoes)[number]) => { estado.combinar(o.causa); som.certo(); this.aviso(`Combinado: ${o.nome}. Veja a peça certa no caderno.`); };
    if (jeito === 'decidido') {
      const o = k.opcoes[Math.floor(Math.random() * k.opcoes.length)], preco = Math.min(...ps) === Math.max(...ps) ? 'igual' : o.preco === Math.min(...ps) ? 'menor' : o.preco === Math.max(...ps) ? 'maior' : 'igual';
      this.conversa(c, [...falas, falaDecidida(o.nome, preco), '> Combinado. Vou pedir a peça.'], () => fecha(o)); return;
    }
    this.conversa(c, [...falas, ...(jeito === 'duvida' ? [falaDuvida()] : [falaCalada(), '> Quer que eu escolha?', falaCalada()])], undefined,
      k.opcoes.map((o) => ({ t: `${o.nome} (${reais(o.preco)})`, f: () => this.conversa(c, [`> Eu faria assim: ${o.nome.charAt(0).toLowerCase()}${o.nome.slice(1)}.`, falaAceita()], () => fecha(o)) })));
  }
  /** Quem está falando agora, enquanto o texto aparece. A oficina mexe a boca do boneco. */
  falando: 'mecanico' | 'cliente' | null = null;
  private completar: (() => void) | null = null;
  private mostrarFala(): void {
    const f = this.fala!, s = $('#conversa');
    s.hidden = false;
    const minha = f.falas[f.i].startsWith('> '), c = f.c, g = ($('canvas', s) as HTMLCanvasElement).getContext('2d')!, texto = f.falas[f.i].replace(/^> /, '');
    s.classList.toggle('minha', minha); s.classList.remove('escolhe'); s.querySelector('.opcoes')?.remove();
    const v = minha ? mecanicoDe(estado.perfil) : { camisa: c.camisa, calca: c.calca, pele: c.pele, cabelo: c.cabelo, vestido: c.vestido ?? usaVestido(c.nome) }, rosto = { quieto: pessoa(v, 'baixo', 0), fala: pessoa({ ...v, fala: true }, 'baixo', 0), pisca: pessoa({ ...v, pisca: true }, 'baixo', 0) };
    const cara = (k: keyof typeof rosto, y = 0) => { g.clearRect(0, 0, 26, 26); g.drawImage(rosto[k], 0, y); };
    $('b', s).textContent = minha ? (estado.progresso.perfil ? estado.perfil.nome : 'Você') : c.nome;
    // O resto do texto já ocupa o lugar, invisível: a caixa não pula enquanto preenche.
    const p = $('p', s), dito = document.createElement('span'), resto = document.createElement('span'); resto.className = 'resto'; p.replaceChildren(dito, resto);
    const botao = $('button', s), pronto = f.i < f.falas.length - 1 ? 'Continuar' : 'Certo', tom = minha ? 330 : usaVestido(c.nome) ? 560 : 400 - (c.nome.length % 4) * 28;
    const fim = () => { dito.textContent = texto; resto.textContent = ''; this.completar = null; this.falando = null; botao.textContent = pronto; cara('quieto'); if (f.ops && f.i === f.falas.length - 1) this.oferecer(f.ops); };
    const segue = () => this.fala === f && !s.hidden && p.contains(dito);
    // Terminou de falar: pisca de vez em quando enquanto espera.
    const piscar = () => { if (!segue()) return; cara('pisca'); setTimeout(() => { if (segue()) { cara('quieto'); setTimeout(piscar, 1600 + Math.random() * 2200); } }, 130); };
    botao.textContent = 'Pular'; botao.focus();
    if (calmo.matches) { fim(); return; }
    this.falando = minha ? 'mecanico' : 'cliente'; this.completar = () => { fim(); setTimeout(piscar, 1200); };
    this.digitar(texto, dito, resto, tom, () => !!this.completar && segue(), (b) => cara(b ? 'fala' : 'quieto', b ? -1 : 0), () => this.completar?.());
  }
  /** Letra por letra, com a voz e a boca mexendo. Serve à conversa e à historinha. `tom` 0: narrador, sem voz. */
  private digitar(texto: string, dito: HTMLElement, resto: HTMLElement, tom: number, vivo: () => boolean, boca: (aberta: number) => void, fim: () => void): void {
    let n = 0, t0 = performance.now(), espera = 0, era = -1; dito.textContent = ''; resto.textContent = texto;
    const passo = (agora: number) => {
      if (!vivo()) return;
      const dt = agora - t0; t0 = agora; if ((espera -= dt) <= 0) {
        // Umas 42 letras por segundo, com respiro na pontuação.
        const antes = n; while (espera <= 0 && n < texto.length) { const l = texto[n++]; espera += /[.!?]/.test(l) && texto[n] === ' ' ? 260 : l === ',' ? 120 : 24; }
        dito.textContent = texto.slice(0, n); resto.textContent = texto.slice(n);
        if (tom && Math.floor(n / 3) !== Math.floor(antes / 3) && /\p{L}/u.test(texto[n - 1])) som.fala(tom);
      }
      const b = espera > 60 ? 0 : Math.floor(agora / 95) % 2; if (b !== era) { era = b; boca(b); }
      if (n >= texto.length) fim(); else requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  private oferecer(ops: { t: string; f: () => void }[]): void {
    const s = $('#conversa'), d = document.createElement('div'); d.className = 'opcoes'; s.classList.add('escolhe');
    ops.forEach((o, i) => { const b = document.createElement('button'); b.innerHTML = `<kbd>${i + 1}</kbd>`; b.append(o.t); b.onclick = () => { this.fala = null; this.falando = null; this.toque(); s.hidden = true; d.remove(); s.classList.remove('escolhe'); (document.activeElement as HTMLElement)?.blur(); som.clique(); o.f(); }; d.append(b); });
    s.append(d); (d.firstChild as HTMLElement).focus();
  }
  private avancarFala(): void {
    const f = this.fala; if (!f) return;
    if (this.completar) { this.completar(); return; }
    if (f.ops && f.i === f.falas.length - 1) return; // só sai escolhendo
    if (++f.i < f.falas.length) { this.mostrarFala(); return; }
    this.fala = null; this.falando = null; this.toque(); $('#conversa').hidden = true; (document.activeElement as HTMLElement)?.blur();
    f.fim?.();
  }

  // ---------- telas ----------
  titulo(): void { this.abrir('titulo'); }
  /** Entra direto na oficina, sem tela inicial. */
  /** Quem aparece na tela inicial e na historinha. O Fusca é o do dono, com a pintura e o teto dele. */
  private elenco(): Elenco {
    const roupa = (n: string): Roupa => { const r = this.rosto(n); return { camisa: r.camisa, calca: '#38405a', pele: r.pele, cabelo: r.cabelo, vestido: r.vestido ?? usaVestido(n) }; }, amigos = Object.entries(estado.progresso.afeto ?? {}).filter(([n, v]) => v >= 4 && n !== 'Tico').map(([n]) => n);
    return { carro: (farol) => fuscaDoDono({ farol }, this.tela === 'historia' ? { cor: BRANCO, cor2: BRANCO, plot: 'poli', teto: 'nada' } : estado.visual, { nome: estado.perfil.oficina, cor: estado.perfil.cor }, true), eu: mecanicoDe(estado.perfil), cor: estado.perfil.cor, passantes: ['Dona Marta', ...(amigos.length ? amigos : ['Seu Olavo', 'Dona Zuleide', 'Nelson'])].map(roupa), marta: { ...roupa('Dona Marta'), vestido: true }, ricardo: roupa('Ricardo'), verde: '#2e7d6b' };
  }
  /** Quadro e fala da historinha, e o que fazer no fim. */
  private hq: [number, number] = [0, 0]; private depoisHq: () => void = () => undefined;
  private hHistoria(): string {
    const [q, i] = this.hq, f = HISTORIA[q].falas[i], total = HISTORIA.reduce((s, h) => s + h.falas.length, 0), ja = HISTORIA.slice(0, q).reduce((s, h) => s + h.falas.length, 0) + i + 1, foto = !f.quem ? '' : f.quem === 'Você' ? '<i class="avatar" data-rosto="eu"></i>' : this.hRosto(this.rosto(f.quem));
    return `<canvas class="cena-t" aria-hidden="true"></canvas><button class="pular-hq" data-a="pularhq">Pular a historinha</button><div class="fala-hq ${f.quem ? '' : 'narra'}">${foto}<div>${f.quem ? `<b>${f.quem}</b>` : ''}<p>${esc(f.t)}</p></div><button class="forte" autofocus data-n data-a="hq">Continuar</button><i style="--p:${Math.round((ja / total) * 100)}%" aria-hidden="true"></i></div>`;
  }
  /** Faz a fala da historinha aparecer aos poucos, com a boca mexendo no retrato e na cena. */
  private falarHq(): void {
    const f = this.par ? this.par.falas[this.par.i] : HISTORIA[this.hq[0]].falas[this.hq[1]], outro = (n: string): Roupa => { const r = this.rosto(n); return { camisa: r.camisa, calca: '#38405a', pele: r.pele, cabelo: r.cabelo, vestido: r.vestido ?? usaVestido(n) }; }, p = $('.fala-hq p', this.dlg), botao = $('.fala-hq .forte', this.dlg), g = (this.dlg.querySelector('.fala-hq .avatar canvas') as HTMLCanvasElement | null)?.getContext('2d'), e = this.elenco(), v = f.quem === 'Você' ? e.eu : this.par ? outro(f.quem ?? '') : f.quem === 'Ricardo' ? e.ricardo : e.marta;
    const rosto = [pessoa(v, 'baixo', 0), pessoa({ ...v, fala: true }, 'baixo', 0)], cara = (b: number) => { palco.quem = b ? f.quem ?? '' : ''; if (g) { g.clearRect(0, 0, 26, 26); g.drawImage(rosto[b], 0, b ? -1 : 0); } };
    const dito = document.createElement('span'), resto = document.createElement('span'); resto.className = 'resto'; palco.quem = ''; this.completarHq = null;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; p.replaceChildren(dito, resto); botao.textContent = 'Pular';
    const fim = () => { dito.textContent = f.t; resto.textContent = ''; this.completarHq = null; cara(0); botao.textContent = 'Continuar'; }; this.completarHq = fim;
    this.digitar(f.t, dito, resto, !f.quem ? 0 : f.quem === 'Você' ? 330 : f.quem === 'Dona Marta' ? 560 : 288, () => this.completarHq === fim && p.isConnected && p.contains(dito), cara, fim);
  }
  private completarHq: (() => void) | null = null;
  private contarHistoria(fim: () => void): void { this.hq = [0, 0]; this.depoisHq = fim; this.abrir('historia'); }
  /** Lição do primeiro carro, abaixo do objetivo. */
  private licao(): void {
    const t = estado.trabalho, el = $('#licao'), k = t && estado.naGaragem && !this.tela && !this.fala ? (t.fase === 'investigar' && estado.podeDiagnosticar().ok ? 'diagnosticar' : t.fase) : '', l = LICAO[k]; el.hidden = !l; if (l) { const x = (matchMedia('(pointer: coarse)').matches && l.cel) || l.pc; if (el.textContent !== x) el.textContent = x; }
  }
  /** A garagem vira oficina: escolhe o nome e a cor da fachada. */
  batizar(fim: () => void): void { this.depois = fim; this.batismo = true; this.personalizar(); }
  private batismo = false;
  retomar(): void { $('#hud').hidden = false; this.toque(); }
  quadro(): void { this.troca = ''; this.abrir('quadro'); }
  caderno(): void { this.abaCaderno = estado.trabalho && !['chegando', 'relato'].includes(estado.trabalho.fase) ? 'os' : 'notas'; this.recado = ''; this.abrir('caderno'); }
  loja(): void { this.recado = ''; this.ficha = ''; this.verCarrinho = false; this.abrir('loja'); }
  resultado(r: Resultado): void { this.res = r; som.certo(); this.abrir('resultado'); }
  /** O jogador está com a cara no carro (e não na oficina ou na loja). */
  noCarro(): boolean { return this.tela === 'estacao' && this.est !== 'bancada'; }
  estacao(e: Estacao): void {
    this.est = e; this.obs = ''; this.visor = null; this.peca = ''; this.prova = null; this.mao = null; this.roda = 'DE'; if (!TEM_VIDRO.includes(e)) this.borrifador = false;
    const p = estado.passoAtual();
    if (p?.estacao === e) this.peca = p.peca;
    this.puxou = 0; this.abrir('estacao');
    // Abrir a tampa de um motor que roda mal: vem fumaça na cara.
    if (e === 'motor' && estado.trabalho?.fase === 'investigar' && ['falha', 'lenta', 'escape'].includes(carro.reacoes().motor)) this.encena('fumaca');
  }
  bancada(): void { this.recado = ''; this.estacao('bancada'); }

  private abrir(t: Tela): void {
    this.tela = t; this.dlg.className = t === 'reparo' ? 'estacao reparo' : t === 'web' ? 'loja web' : t; this.toque();
    $('#hud').hidden = t === 'titulo' || t === 'historia' || t === 'adois';
    this.placa(null); this.pintar(true);
    if (!this.dlg.open) this.dlg.showModal();
    ($('[autofocus]', this.dlg) ?? $('.abas [aria-current]', this.dlg) ?? $('button', this.dlg))?.focus();
  }
  private fechar(): void { if (this.tela === 'celular') this.fone.guardou(); this.jogo?.sair(); this.jogo = null; this.borrifador = this.molhou = false; if (this.tela === 'resultado') estado.lido(); som.acelerar(false); this.tela = null; this.toque(); this.dlg.close(); $('#hud').hidden = false; (document.activeElement as HTMLElement)?.blur(); const f = this.aoGuardar; this.aoGuardar = null; f?.(); }
  private voltar(): void { if (this.tela === 'titulo' || this.tela === 'adois') return; if (this.tela === 'celular') { this.fone.voltar(); return; } if (this.tela === 'historia') { this.acao('pularhq', ''); return; } if (this.tela === 'perfil' && this.batismo) return; if (this.tela === 'perfil' && !this.depois) { if (this.peloPC) this.pc(); else this.fechar(); return; } if (this.tela === 'volta' || this.tela === 'guincho' || this.tela === 'corrida') { this.pular(); return; } if (this.tela === 'loja' && this.ficha) { this.acao('ficha', ''); return; } if (this.tela === 'perfil' && this.depois) { this.depois = null; this.titulo(); return; } if (['controles', 'save', 'conquistas', 'amigos'].includes(this.tela ?? '')) this.abrir('menu'); else this.fechar(); }

  private pintar(novo = false): void {
    const foco = novo ? null : (document.activeElement as HTMLElement)?.dataset?.a;
    const rolagem = novo ? [] : [...this.dlg.querySelectorAll('[data-rola]')].map((x) => x.scrollTop);
    const html: Record<Tela, () => string> = { celular: () => this.fone.html(), cao: () => this.hCao(), bilhete: () => this.hBilhete(), polaroide: () => this.hRetrato(), adois: () => this.hADois(), aprendeu: () => `<header class="topo"><h2>${esc(this.lembrete[0])}</h2></header><div class="menu"><h3>Para o seu Fusca</h3><p>${esc(this.lembrete[1])}</p><button class="forte" autofocus data-n data-a="fechar">Entendi</button></div>`, servico: () => this.hRoteiro(), corrida: () => HTML_CORRIDA, chegada: () => this.hChegada(), historia: () => this.hHistoria(), titulo: () => this.hTitulo(), estacao: () => this.hEstacao(), loja: () => this.hLoja(), caderno: () => this.hCaderno(), quadro: () => this.hQuadro(), resultado: () => this.hResultado(), menu: () => this.hMenu(), controles: () => this.hControles(), save: () => this.hSave(), web: () => this.hWeb(), perfil: () => this.hPerfil(), meu: () => this.hMeu(), placas: () => this.hPlacas(), visual: () => this.hVisual(), amigos: () => this.hAmigos(), bolsa: () => this.hBolsa(), guincho: () => HTML_GUINCHO, conquistas: () => this.hConquistas(), partida: () => this.hPartida(), reparo: () => this.hReparo(), volta: () => '<div class="volta"><canvas width="320" height="180" role="img" aria-label="Fusca em volta de teste na rua"></canvas><div class="legenda"><b class="kmh"></b><p role="status"></p><button autofocus data-n data-a="pular">Pular a volta</button></div></div>' };
    this.dlg.innerHTML = html[this.tela!]();
    [...this.dlg.querySelectorAll('[data-rola]')].forEach((x, i) => { x.scrollTop = rolagem[i] ?? 0; });
    if (this.tela === 'titulo') acender($('.cena-t', this.dlg) as HTMLCanvasElement, this.elenco(), 'titulo', (s, W, H) => { const p = placaDe(W, H), l = $('.letreiro', this.dlg); Object.assign(l.style, { left: `${p.x * s}px`, top: `${p.y * s}px`, width: `${p.w * s}px`, height: `${p.h * s}px`, fontSize: `${Math.min(p.h, p.w * 0.25) * s}px` }); }, $('.acoes', this.dlg));
    if (this.tela === 'historia') { acender($('.cena-t', this.dlg) as HTMLCanvasElement, this.elenco(), HISTORIA[this.hq[0]].cena); this.ilustrar(); this.falarHq(); }
    if (this.tela === 'celular') { this.fone.pronto(); this.ilustrar(); if (this.fone.app === 'roupas') this.provador(); }
    if (this.tela === 'adois') { const e = this.elenco(), p = this.par!, r = this.rosto(p.quem); rodarTela($('.cena-t', this.dlg) as HTMLCanvasElement, passeioADois(p.cena, { eu: e.eu, par: { camisa: r.camisa, calca: '#38405a', pele: r.pele, cabelo: r.cabelo, vestido: r.vestido ?? usaVestido(p.quem) }, quem: p.quem, carro: e.carro(p.cena === 'lua'), juntos: !!estado.progresso.romance?.namoro })); this.ilustrar(); this.falarHq(); }
    if (this.tela === 'estacao') { this.desenho(); this.animar(); const aba = this.dlg.querySelector<HTMLElement>('.abas [aria-current]'), n = aba?.parentElement; if (aba && n) n.scrollLeft += aba.getBoundingClientRect().left - n.getBoundingClientRect().left - (n.clientWidth - aba.offsetWidth) / 2; }
    if (this.tela === 'loja') this.listaLoja();
    if (this.tela === 'web' || this.tela === 'loja') { this.ilustrar(); const b = this.dlg.querySelector<HTMLElement>('.guias-pc [aria-current]'); if (b) b.parentElement!.scrollLeft = b.offsetLeft - (b.parentElement!.clientWidth - b.offsetWidth) / 2; }
    if (this.tela === 'placas') this.dlg.querySelectorAll<HTMLElement>('[data-placa]').forEach((x) => x.append(placa(x.dataset.placa as Metal)));
    if (this.tela === 'meu') $('.meu-carro', this.dlg).append(this.meuCarro(estado.visual));
    if (this.tela === 'visual') $('.meu-carro', this.dlg).append(this.meuCarro(this.rv!));
    if (this.tela === 'amigos' || this.tela === 'servico' || this.tela === 'cao' || this.tela === 'bolsa' || this.tela === 'bilhete' || this.tela === 'polaroide' || this.tela === 'chegada') this.ilustrar();
    if (this.tela === 'menu') this.dlg.querySelectorAll<HTMLElement>('[data-ic]').forEach((x) => { const c = icone(x.dataset.ic as Icone, estado.perfil); c.setAttribute('aria-hidden', 'true'); x.prepend(c); });
    if (this.tela === 'partida') this.jogo!.montar($('.partida-c', this.dlg));
    if (this.tela === 'perfil') { this.ilustrar(); this.provador(); }
    if (this.tela === 'reparo') {
      this.rep!.montar($('.desenho', this.dlg));
      // Escolhe ao encostar: depois de um gesto, o celular às vezes engole o clique.
      $('.bandeja', this.dlg).onpointerdown = (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button:not(:disabled)'), f = b?.dataset.a?.split(':')[1]; if (f && f !== this.rep!.ferr) this.acao('ferr', f); };
    }
    if (foco) this.dlg.querySelector<HTMLElement>(`[data-a="${CSS.escape(foco)}"]`)?.focus();
  }
  private topo(t: string, extra = ''): string { return `<header class="topo"><h2>${t}</h2>${extra}<button class="fecha" data-a="fechar">Fechar</button></header>`; }

  private hTitulo(): string {
    const p = estado.progresso, m = estado.proximaCampanha(), n = nivel(p.xp), t = estado.trabalho;
    const grande = t ? ['fechar', 'Continuar', t.os.titulo] : this.novato ? ['comecar', 'Começar', 'Como tudo começou, em um minuto'] : ['entrar', 'Continuar', 'Entrar na oficina'];
    return `<canvas class="cena-t" aria-hidden="true"></canvas><div class="letreiro"><h1><span>Oficina do</span> <b>Fusca 68</b></h1></div>
      <div class="acoes">
        <button class="forte" autofocus data-a="${grande[0]}"><b>${grande[1]}</b><small>${esc(grande[2])}</small></button>
        <div class="linha">${t || this.novato || !m ? '' : `<button data-a="campanha:${m.id}">Próxima missão: ${esc(m.title)}</button>`}${t ? '' : `${this.novato ? '<button data-a="livre">Modo livre</button>' : ''}<button data-a="avulsa">Missão aleatória</button>`}<button data-a="quadro">Quadro</button><button data-a="meu">Meu Fusca</button>${this.novato ? '' : '<button data-a="historia">Historinha</button>'}<button data-a="controles">Controles</button><button data-a="som">Som: ${p.som ? 'ligado' : 'desligado'}</button></div>
        <p class="ficha">${this.novato ? `${DADOS.complaints.length} queixas e ${TOTAL_CAUSAS} causas reais para aprender` : `${esc(estado.perfil.oficina)} · Nível ${n.n}, ${n.nome} · campanha ${p.campanha.length}/${DADOS.campaign.length}`}</p>
      </div>`;
  }
  /** Troca só o texto da historinha, sem recomeçar o desenho. */
  private trocarFala(): void { const x = document.createElement('div'); x.innerHTML = this.par ? this.hADois() : this.hHistoria(); $('.fala-hq', this.dlg).replaceWith($('.fala-hq', x)); this.ilustrar(); ($('.ops-par button', this.dlg) ?? $('.fala-hq .forte', this.dlg)).focus(); this.falarHq(); }

  // ---------- inspeção do carro e bancada ----------
  private estadoDaRoda(): ReturnType<typeof estadoRoda> { const t = estado.trabalho; if (!t || estado.curado()) return 'boa'; const e = estadoRoda(this.causa(), this.roda); return ['murcha', 'baixa', 'dura'].includes(e) && estado.pneus().psi[this.roda] === alvoPsi(this.roda) ? 'boa' : e; }
  private pecasDaTela(): Peca[] { if (this.est === 'rodas' && this.roda !== 'DE') { const p = PECAS.pneu; return [this.roda === 'ES' ? { ...p, x: 50, y: 84 } : { ...p, x: this.roda[1] === 'D' ? 100 - p.x : p.x }]; } return Object.values(PECAS).filter((p) => p.estacao === this.est); }
  private desenho(): void {
    const cor = estado.trabalho?.os.cliente.corCarro ?? '#2e7d6b';
    const dois = TEM_FUNDO.includes(this.est) && estado.trabalho, camadas = dois ? [desenharEstacao(this.est, cor, 'fundo'), desenharEstacao(this.est, cor, 'carro')] : [desenharEstacao(this.est, cor, 'tudo', this.roda, this.estadoDaRoda())];
    camadas.forEach((c, i) => { c.setAttribute('aria-hidden', 'true'); if (i) c.className = 'movel'; if (i === camadas.length - 1 && this.est !== 'bancada') c.classList.add('treme'); });
    if (this.prova) this.prova.mesa.montar($('.desenho', this.dlg)); else $('.desenho', this.dlg).prepend(...camadas);
    if (this.mao) this.mao.mesa.montar($('.desenho', this.dlg));
    const v = this.visor?.leitura, lcd = this.dlg.querySelector('.lcd b');
    if (v && lcd) {
      const de = this.visor!.de ?? 0, t0 = performance.now(), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!isFinite(v.value)) { lcd.textContent = 'OL'; }
      const passo = (t: number) => {
        const k = calmo ? 1 : Math.min(1, (t - t0) / 700), s = 1 - (1 - k) ** 3;
        lcd.textContent = num(de + (v.value - de) * s, v);
        if (k < 1 && lcd.isConnected) requestAnimationFrame(passo);
      };
      if (isFinite(v.value) && isFinite(de)) requestAnimationFrame(passo); else lcd.textContent = num(v.value, v);
    }
    if (this.visor) this.visor.de = this.visor.leitura?.value; // não reanima ao repintar
  }
  private hEstacao(): string {
    const t = estado.trabalho, banc = this.est === 'bancada', passo = estado.passoAtual(), sel = this.peca ? PECAS[this.peca] : null, s = DADOS.stations.find((x) => x.id === this.est)!;
    const abas = banc ? '' : `<nav class="abas" aria-label="Partes do Fusca">${ESTACOES_CARRO.map((x) => `<button data-a="ir:${x.id}" ${x.id === this.est ? 'aria-current="true"' : ''} class="${passo?.estacao === x.id ? 'agora' : ''}">${x.short}</button>`).join('')}</nav>`;
    const pinos = t && !this.prova && !this.mao ? this.pecasDaTela().map((p) => {
      const feito = t.os.testes.some((x) => x.peca === p.id && t.feitos.includes(x.id));
      return `<button class="pino ${p.id === this.peca ? 'sel' : ''} ${feito ? 'feito' : ''} ${passo?.peca === p.id ? 'agora' : ''}" style="left:${p.x}%;top:${p.y}%" data-a="peca:${p.id}" aria-label="${esc(p.nome)}"><span>${esc(p.nome)}</span></button>`;
    }).join('') : '';
    const v = this.visor;
    const visor = v ? `<div class="visor ${v.ok ? '' : 'mau'}">${v.leitura ? `<div class="lcd"><b>${num(v.de ?? 0, v.leitura)}</b><i>${esc(v.leitura.unit)}</i></div>` : ''}<div><strong>${esc(v.titulo)}</strong>${v.esperado ? `<small>${esc(v.esperado)}</small>` : ''}${v.vivo ? '<small><b>Acelere e veja o número mudar.</b> No dínamo original a lenta carrega pouco: o que decide é a leitura acelerado.</small>' : ''}</div></div>` : '';
    // Na bateria e no terra as pontas encostam nos bornes desenhados.
    const [pv, pp] = !sel ? [[0, 0], [0, 0]] : ['bateria', 'terminais'].includes(sel.id) ? [[29, 21], [51, 21]] : sel.id === 'terra' ? [[51, 21], [78, 67]] : [[sel.x - 2.5, sel.y], [sel.x + 2.5, sel.y]];
    const pontas = v?.pontas && sel && !this.mao ? `<i class="ponta verm" style="left:${pv[0]}%;top:${pv[1]}%"></i><i class="ponta preta" style="left:${pp[0]}%;top:${pp[1]}%"></i>` : '';
    const console = t && !banc ? this.hConsole() : '';
    return `${this.topo(banc ? 'Bancada de testes' : esc(s.label), abas)}
      <div class="inspecao ${console ? 'com-console' : ''} ${v ? 'com-visor' : ''}"><div class="quadro-desenho"><div class="desenho">${pinos}${pontas}</div>${visor}${console}</div>
      <aside data-rola>${t?.fase === 'testeFinal' && !banc ? `<div class="cartao destaque"><h3>Teste final</h3><p>${esc(t.os.testeFinal)}</p>${this.recado ? `<p class="recado" role="alert">${esc(this.recado)}</p>` : ''}<button class="forte" data-a="final">Fazer o teste final</button></div>` : ''}
        ${banc ? this.hPecasBancada() : ''}${this.prova ? '' : t ? this.hPneus() + this.hPeca(sel) : '<div class="cartao"><p>Sem carro no box. A bancada fica pronta para a próxima OS.</p></div>'}</aside></div>`;
  }
  private hChave(): string {
    const c = estado.trabalho!.chave;
    return `<fieldset class="chave"><legend>Chave${tecla('C')}</legend>${(['off', 'contato', 'running'] as EstadoChave[]).map((k) => `<button data-a="chave:${k}" aria-pressed="${k === c}">${k === 'running' ? 'Partida' : NOME_CHAVE[k]}</button>`).join('')}</fieldset>`;
  }
  private hPedal(): string {
    return `<div class="acelera"><button class="pedal" ${estado.trabalho!.chave === 'running' ? '' : 'disabled'}>Segure para acelerar${tecla('Espaço')}</button><div class="giro"><i></i></div><small>${estado.trabalho!.chave === 'running' ? '<b class="rpm">850</b> rpm' : 'Dê a partida para acelerar'}</small></div>`;
  }
  // ---------- comandos do painel ----------
  /** Faixa embaixo do desenho: chave e acelerador sempre; alavancas onde elas aparecem funcionando. */
  private hConsole(): string {
    const tudo = ['painel', 'frente', 'pintura'].includes(this.est);
    return `<section class="console" aria-label="Comandos do carro"><div>${this.hChave()}${this.hPedal()}<p class="obs" role="status">${esc(this.obs || (tudo ? 'Mexa num comando e veja o que o carro faz.' : ''))}</p></div>${tudo ? `<div>${this.hComandos()}</div>` : ''}${this.est === 'rodas' ? `<div><fieldset class="chave" style="--n:5"><legend>Qual roda</legend>${(Object.keys(NOME_RODA) as Qual[]).map((q) => `<button data-a="roda:${q}" aria-pressed="${q === this.roda}" aria-label="${NOME_RODA[q][1]}">${NOME_RODA[q][0]}</button>`).join('')}</fieldset></div>` : ''}</section>`;
  }
  private comando(qual: string, v: string): void {
    const r = carro.reacoes(), energia = carro.energia, sem = 'sem contato não chega energia. Gire a chave.';
    if (qual !== 'buzina') som.chave();
    if (qual === 'seta') {
      carro.mexer({ seta: v as Seta });
      const lado = this.est === 'frente' ? ` De frente, ela aparece à sua ${v === 'esq' ? 'direita' : 'esquerda'}.` : '';
      this.obs = v === 'off' ? '' : `Seta ${v === 'esq' ? 'esquerda' : 'direita'}: ${energia ? OBS_SETA[r[v as 'esq' | 'dir']] + lado : sem}`;
    }
    if (qual === 'alerta') { const liga = v === '1'; carro.mexer({ alerta: liga }); this.obs = liga ? `Pisca-alerta: ${r.alerta === 'morta' ? OBS_SETA.morta : r.dianteiraQueimada ? 'três piscam, a dianteira esquerda fica apagada.' : 'as quatro piscam juntas.'}` : ''; }
    if (qual === 'limpador') { carro.mexer({ limpador: Number(v) as 0 | 1 | 2 }); this.obs = v === '0' ? '' : `Limpador: ${energia ? OBS_LIMPADOR[r.limpador] : sem}`; }
    if (qual === 'farol') { carro.mexer({ farol: Number(v) as 0 | 1 | 2 }); this.obs = v === '0' ? '' : v === '1' ? 'Lanternas acesas.' : `Farol: ${energia ? OBS_FAROL[r.farol] : 'só a lanterna acende. Para o farol, gire a chave.'}`; }
    if (qual === 'buzina') { const toca = carro.buzinar(); this.obs = `Buzina: ${toca ? 'tocou alto e claro.' : energia ? 'nenhum som.' : sem}`; }
    this.pintar();
  }
  private hComandos(): string {
    const c = carro.comandos, seta = (d: string) => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${d}"/></svg>`;
    const g = (nome: string, id: string, atual: string, ops: [string, string, string?][]) => `<fieldset class="chave" style="--n:${ops.length}"><legend>${nome}${tecla({ seta: '← →', limpador: 'L', farol: '↑ ↓' }[id]!)}</legend>${ops.map(([v, l, diz]) => `<button data-a="cmd:${id}:${v}" aria-pressed="${v === atual}" ${diz ? `aria-label="${diz}" title="${diz}"` : ''}>${l}</button>`).join('')}</fieldset>`;
    return g('Seta', 'seta', c.seta, [['esq', seta('M7 1v3h5v4H7v3L1 6z'), 'Esquerda'], ['off', '0', 'Desligada'], ['dir', seta('M5 1v3H0v4h5v3l6-5z'), 'Direita']])
      + g('Limpador', 'limpador', String(c.limpador), [['0', '0', 'Desligado'], ['1', 'Lento'], ['2', 'Rápido']])
      + g('Luzes', 'farol', String(c.farol), [['0', '0', 'Apagadas'], ['1', 'Lanterna'], ['2', 'Farol']])
      + `<button class="solto alerta" data-a="cmd:alerta:${c.alerta ? 0 : 1}" aria-pressed="${c.alerta}">${seta('M6 0l6 11H0zM6 4L3.4 9h5.2z')}Alerta${tecla('X')}</button><button class="solto" data-a="cmd:buzina:">Buzina${tecla('B')}</button>${TEM_VIDRO.includes(this.est) ? `<button class="solto spray" data-a="borrifador:" aria-pressed="${this.borrifador}">Borrifador${tecla('G')}</button>` : ''}${this.est === 'frente' ? `<button class="solto spray" data-a="tampa:" aria-pressed="${carro.tampa}">Tampa${tecla('T')}</button>` : ''}`;
  }
  /** Repinta só o que se mexe: luzes, palhetas, polias, conta-giros e o balanço do carro. */
  // ---------- borrifador ----------
  private armarBorrifador(area: HTMLElement): void {
    if (!this.borrifador) return;
    const f = document.createElement('i'); f.className = 'borrifador'; f.innerHTML = '<svg viewBox="0 0 22 30" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1d1519" d="M1 1h15v3h4v7h-5v3h3v15H5V14h3V9H4V7H1z"/><path fill="#c2272d" d="M3 3h11v3h4v3h-5v3H10V8H6V5H3z"/><path fill="#7fc4dc" d="M7 16h9v11H7z"/><path fill="#d8eef0" d="M8 17h2v9H8z"/></svg>';
    area.classList.add('borrifa'); area.append(f);
    const ponto = (e: PointerEvent): [number, number] => { const r = area.getBoundingClientRect(); f.style.left = `${e.clientX - r.left}px`; f.style.top = `${e.clientY - r.top}px`; f.style.opacity = '1'; return [((e.clientX - r.left) * 320) / r.width, ((e.clientY - r.top) * 320) / r.width]; };
    area.onpointermove = (e) => { ponto(e); };
    area.onpointerdown = (e) => {
      e.preventDefault(); const [x, y] = ponto(e); som.borrifo(); f.classList.remove('aperta'); void f.offsetWidth; f.classList.add('aperta');
      if (this.est === 'frente' && carro.tampa) { this.dizer('A tampa aberta cobre o para-brisa. Feche antes.'); return; }
      if (!noVidro(this.est, x, y)) { this.dizer('A água caiu fora. Mire no para-brisa.'); return; }
      agua.borrifar(this.est, x, y); this.molhou = true;
      this.dizer(carro.comandos.limpador && carro.energia ? 'Vidro molhado. Olhe o que a palheta deixa para trás.' : 'Vidro molhado. Agora ligue o limpador, com a chave em contato.');
    };
  }
  private dizer(t: string): void { this.obs = t; const o = this.dlg.querySelector('.console .obs'); if (o) o.textContent = t; }
  /** Depois de algumas passadas dá para julgar as palhetas, como no carro de verdade. */
  private leuVidro(): void {
    this.molhou = false; const falha = carro.reacoes().limpador === 'falha', t = estado.trabalho;
    this.dizer(falha ? 'Ficaram faixas de água. Pode ser borracha, braço sem força, folga ou gordura no vidro.' : 'Limpou por igual, sem deixar faixa: palhetas e braços bons.');
    const x = t?.fase === 'investigar' ? t.os.testes.find((q) => /borrifar/i.test(q.nome) && !t.feitos.includes(q.id)) : undefined;
    if (x) this.anotar(x);
  }
  /** O jogador fez o teste mexendo no carro: vale igual ao botão. */
  private anotar(x: Teste): void {
    if (!estado.testar(x.id).ok) return;
    this.mao = null; this.peca = x.peca; this.recado = ''; this.visor = this.visorTeste(x, 0); x.chave ? som.pista() : som.ferramenta(); this.pintar();
  }
  private causa(): string { return estado.trabalho?.os.hipoteses.find((h) => h.certa)?.id ?? ''; }
  private puxarVareta(): void {
    if (estado.trabalho!.chave === 'running') { this.puxou = 0; this.obs = 'Desligue o motor e espere o óleo descer antes de puxar a vareta.'; return; }
    this.puxou = performance.now(); this.leuOleo = false; this.obs = 'Puxe, limpe no pano, mergulhe até o fim e puxe de novo para ler.'; som.chave();
  }
  private leuVareta(): void {
    this.leuOleo = true; const t = estado.trabalho!; this.dizer(oleoDa(estado.curado() ? '' : this.causa()).diz);
    const x = t.fase === 'investigar' ? t.os.testes.find((q) => q.peca === 'varetaOleo' && /^(Medir o óleo|Medir o nível|Conferir nível, cor)/i.test(q.nome) && !t.feitos.includes(q.id)) : undefined;
    if (x) this.anotar(x);
  }
  private animar(): void {
    if (!estado.trabalho || this.est === 'bancada') return;
    const area = $('.desenho', this.dlg), agulha = this.dlg.querySelector<HTMLElement>('.giro i'), rpm = this.dlg.querySelector('.rpm'), vive = TEM_VIDA.includes(this.est);
    this.armarBorrifador(area);
    let camada: HTMLCanvasElement | null = null, desenho = '';
    const tampa = this.est === 'frente' ? document.createElement('canvas') : null; let ultima = -1;
    if (tampa) {
      tampa.width = 320; tampa.height = 180; tampa.className = 'movel treme'; tampa.setAttribute('aria-hidden', 'true'); [...area.querySelectorAll('canvas')].at(-1)!.after(tampa);
      area.onclick = (e) => { const r = area.getBoundingClientRect(); if (!this.borrifador && !this.mao && !(e.target as HTMLElement).closest('.pino') && naTampa(((e.clientX - r.left) * 320) / r.width, ((e.clientY - r.top) * 320) / r.width)) this.acao('tampa', ''); };
    }
    const vareta = this.est === 'motor' && this.puxou ? document.createElement('canvas') : null;
    if (vareta) { vareta.width = 320; vareta.height = 180; vareta.className = 'movel vareta'; vareta.setAttribute('aria-hidden', 'true'); area.append(vareta); }
    let relogio = performance.now(), guia = '', lido = relogio + 900; const lcd = this.dlg.querySelector('.lcd b');
    const quadro = () => {
      if (!area.isConnected || this.tela !== 'estacao') return;
      const agoraV = performance.now(), vis = this.visor;
      if (lcd && vis?.vivo && vis.leitura && agoraV > lido) { lido = agoraV + 150; lcd.textContent = num(volts(vis.leitura.value, estado.trabalho?.chave === 'running' ? som.giro() : 0, agoraV / 1000), { ...vis.leitura, decimals: 1 }); }
      if (agulha) agulha.style.left = `${Math.min(100, som.giro() / 45)}%`;
      if (rpm) rpm.textContent = String(Math.round(som.giro() / 50) * 50);
      if (vis?.vivo && vis.leitura && this.mao?.mesa.feito && lcd) this.mao.mesa.mostrar(lcd.textContent ?? '');
      if (vive) {
        const v = { ...carro.vivo, palheta: Math.round(carro.vivo.palheta * 60) / 60 }, k = JSON.stringify([v, carro.comandos, agua.versao]);
        if (k !== desenho) {
          desenho = k; const n = desenharVivo(this.est, v, carro.comandos); n.className = 'movel treme'; n.setAttribute('aria-hidden', 'true');
          if (camada) camada.replaceWith(n); else if (tampa) tampa.before(n); else [...area.querySelectorAll('canvas')].at(-1)!.after(n);
          camada = n;
        }
      }
      if (tampa && ultima !== carro.tampaK) { ultima = carro.tampaK; const s = ultima * ultima * (3 - 2 * ultima); desenharTampa(tampa, estado.trabalho!.os.cliente.corCarro, s); }
      const agora = performance.now(), dt = Math.min(0.1, (agora - relogio) / 1000); relogio = agora;
      if (vareta) {
        const s = calmo.matches ? FIM_VARETA : Math.min(FIM_VARETA, (agora - this.puxou) / 1000);
        desenharVareta(vareta, oleoDa(estado.curado() ? '' : this.causa()), s);
        if (s >= FIM_VARETA && !this.leuOleo) { this.leuVareta(); if (!area.isConnected) return; }
      }
      const n = natural.ver(this.est, dt);
      if (n?.pronto) { this.anotar(n.teste); if (!area.isConnected) return; }
      else if (n && n.guia !== guia) { guia = n.guia; const el = this.dlg.querySelector('.guia-teste'); if (el) el.textContent = guia; }
      if (this.molhou && agua.passadas >= 4) this.leuVidro();
      const b = carro.balanco(), px = area.clientWidth / 320, perto = TEM_FUNDO.includes(this.est) ? 1 : 0.6;
      for (const c of area.querySelectorAll<HTMLElement>('.treme')) c.style.transform = b.x || b.y ? `translate(${(b.x * px * perto).toFixed(2)}px, ${(b.y * px * perto).toFixed(2)}px)` : '';
      requestAnimationFrame(quadro);
    };
    quadro();
  }
  // ---------- teste no carro com a mão ----------
  private mao: { id: string; mesa: MesaViva } | null = null;
  private passoDaMao(x: Teste): Etapa { return etapaDe(x, PECAS[x.peca]); }
  private pegarFerramenta(x: Teste): void {
    const e = this.passoDaMao(x);
    if (e.f === 'multimetro') this.modo = 'off';
    const mesa: MesaViva = new MesaViva('', e, 'off', {
      guia: (g, mau) => { const el = this.dlg.querySelector('.guia'); if (el) { el.textContent = g; el.classList.toggle('mau', !!mau); } }, giro: () => som.chave(),
      // A ferramenta chegou no lugar: o teste vale agora
      pronto: () => { setTimeout(() => this.concluirMao(x), e.f === 'multimetro' ? 350 : 500); return true; },
    }, undefined, { sob: () => [...this.dlg.querySelectorAll<HTMLCanvasElement>('.desenho canvas:not(.na-mao)')], achado: achadoDe(x), brilho: brilhoDe(x) });
    this.mao = { id: x.id, mesa }; this.visor = null; this.recado = ''; this.puxou = 0; this.borrifador = false; som.ferramenta(); this.pintar();
  }
  private concluirMao(x: Teste): void { if (this.tela === 'estacao' && this.mao?.id === x.id && !estado.trabalho?.feitos.includes(x.id)) this.acao('testar', x.id); }
  private hTeste(x: Teste): string {
    const feito = estado.trabalho!.feitos.includes(x.id), e = this.passoDaMao(x);
    if (!feito && this.mao?.id === x.id) return `<div class="teste"><h4>${esc(x.nome)}</h4><p>${esc(e.faz)}</p><p class="guia" role="status">${esc(this.mao.mesa.guia())}</p><button data-n data-a="mostrar:">Mostrar como se faz</button><button data-a="largar:">Guardar a ferramenta</button></div>`;
    return `<div class="teste ${feito ? 'feito' : ''}"><h4>${esc(x.nome)}</h4>${feito
      ? `<dl class="laudo"><dt>Como se faz</dt><dd>${esc(rodasDoTeste(x).length ? 'Meça a pressão das quatro rodas e do estepe, com os pneus frios.' : naRua(x) ? 'Saia para uma volta em lugar seguro e repita a situação em que o defeito aparece.' : e.faz)}</dd><dt>O que apareceu</dt><dd>${esc(x.resultado)}</dd><dt>O que isso ensina</dt><dd>${esc(x.licao)}</dd></dl>`
      : `<small>${esc(x.ferramenta)}${estado.naGaragem ? '' : ` · ${x.minutos} min`}</small>${x === natural.pendente(this.est) ? '<p class="guia-teste" role="status">Faça no carro.</p>' : ''}${rodasDoTeste(x).length ? '<p class="guia-teste">Meça as quatro rodas e o estepe com o calibrador.</p>' : naRua(x) ? `<button class="forte" data-n data-a="naRua:${x.id}">Sair para a volta de teste</button>` : `<p>${esc(e.faz)}</p><button class="forte" data-n data-a="ferramenta:${x.id}">${e.f === 'mao' ? 'Fazer com a mão' : e.f === 'pe' ? 'Pisar no pedal' : `Pegar ${PEGAR[e.f]}`}</button>`}`}</div>`;
  }
  /** Calibrador: mede ou calibra a roda que está na tela e mostra o que falta. */
  private hPneus(): string {
    const t = estado.trabalho!, p = estado.pneus(), passo = estado.passoAtual(), doPasso = passo ? rodasDoPasso(passo) : [], falta = passo ? estado.faltaCalibrar(passo) : [];
    if (this.est !== 'rodas' || !(doPasso.length || t.fase === 'investigar')) return '';
    const calibra = falta.includes(this.roda), alvo = alvoPsi(this.roda);
    const linhas = RODAS.map((q) => { const m = p.medidos.includes(q), ok = doPasso.length ? doPasso.includes(q) && !falta.includes(q) : m; return `<li class="${ok ? 'ok' : ''} ${q === this.roda ? 'vez' : ''}"><div><b>${NOME_RODA[q][1]}</b><small>${m ? `${p.psi[q]} psi` : 'não medido'} · alvo ${alvoPsi(q)} psi</small></div>${q === this.roda ? '' : `<button data-a="roda:${q}">Ver</button>`}</li>`; }).join('');
    const botao = calibra ? `<button class="forte" data-n data-a="calibrar">Calibrar este pneu em ${alvo} psi</button>` : `<button class="${doPasso.length ? '' : 'forte'}" data-n data-a="medir">Medir este pneu</button>`;
    return `<div class="cartao pneus"><h3>Calibrador: ${NOME_RODA[this.roda][1].toLowerCase()}</h3>${botao}<ul class="lista">${linhas}</ul><small>Alvo típico do Fusca, com pneu frio. No seu, confirme no manual ou na plaqueta.</small></div>`;
  }
  /** Os testes que faltam nesta tela, com o jeito de fazer cada um. */
  private hTestesDaqui(): string {
    const t = estado.trabalho!, vivo = natural.pendente(this.est), xs = t.os.testes.filter((x) => !t.feitos.includes(x.id) && (x.estacao === this.est || x === vivo));
    if (!xs.length) return '<p>Nenhum teste pendente aqui. Clique numa peça para examinar.</p>';
    return `<h3>Testes nesta parte</h3><ul class="lista">${xs.map((x) => `<li><div><b>${esc(x.nome)}</b><small${x === vivo ? ' class="guia-teste"' : ''}>${x === vivo ? 'Faça no carro.' : esc(x.ferramenta)}</small></div>${x.estacao === this.est ? `<button data-a="peca:${x.peca}">Ver</button>` : ''}</li>`).join('')}</ul>`;
  }
  private hPeca(p: Peca | null): string {
    const t = estado.trabalho!, passo = estado.passoAtual();
    const recado = this.recado && this.est !== 'bancada' ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="alert">${esc(this.recado)}</p>` : '';
    if (!p) return `<div class="cartao">${t.fase === 'investigar' ? '' : '<p>'}${t.fase === 'investigar' ? this.hTestesDaqui() : passo ? `Próximo passo: ${esc(passo.nome)}${passo.estacao !== this.est ? ` (${DADOS.stations.find((s) => s.id === passo.estacao)!.short})` : ''}.` : t.aCombinar ? `Antes do reparo, combine o serviço com ${esc(t.os.cliente.nome)}.` : 'Tudo no lugar.'}${t.fase === 'investigar' ? '' : '</p>'}${recado}<button data-a="caderno">Abrir o caderno</button></div>`;
    const testes = t.os.testes.filter((x) => x.peca === p.id);
    let corpo: string;
    if (passo && passo.peca === p.id) {
      corpo = `<div class="teste"><h4>${esc(passo.nome)}</h4><p>${esc(passo.detalhe)}</p>${passo.pecas.length ? `<small>Usa: ${passo.pecas.map((d) => esc(d.nome)).join(', ')}</small>` : ''}${rodasDoPasso(passo).length ? '<p class="guia-teste">Passe em cada roda com o calibrador.</p>' : '<button class="forte" data-n data-a="passo">Fazer o serviço</button>'}</div>`;
    } else if (t.fase === 'investigar') corpo = testes.map((x) => this.hTeste(x)).join('') || '<p>Olhada rápida: nada fora do normal aqui.</p>';
    else corpo = `${passo ? `<p>Agora não é a vez desta peça. Próximo: ${esc(passo.nome)}.</p>` : ''}${testes.filter((x) => t.feitos.includes(x.id)).map((x) => this.hTeste(x)).join('')}`;
    const pronto = t.fase === 'investigar' && estado.podeDiagnosticar().ok ? '<button class="forte" data-a="caderno">Fechar o diagnóstico</button>' : '';
    return `<div class="cartao"><h3>${esc(p.nome)}</h3>${recado}${corpo}${pronto}</div>`;
  }
  // ---------- reparo feito com a mão ----------
  private rep: ReparoVivo | null = null; private treino = false;
  private reparar(id: IdReparo, treino: boolean): void {
    this.treino = treino; this.recado = '';
    this.rep = new ReparoVivo(id, {
      guia: (t, mau) => { const g = this.dlg.querySelector('.guia'); if (g) { g.textContent = t; g.classList.toggle('mau', !!mau); } },
      passou: () => { this.rep!.fim ? som.certo() : som.ferramenta(); this.pintar(); if (this.rep!.fim) $('.forte', this.dlg).focus(); },
      errou: () => { som.erro(); if (!this.treino) estado.estragou(); },
      tique: () => som.chave(),
    });
    this.abrir('reparo');
  }
  private hReparo(): string {
    const r = this.rep!, d = REPAROS[r.id], g = r.g, fs = [...new Set<Ferr>(['mao', ...d.gestos.map((x) => x.f), ...(d.gestos.some((x) => x.t === 'calco') ? ['regua' as const] : []), ...(d.extras ?? ['lamina' as const, 'alicate' as const])])], ult = d.gestos[r.i - 1];
    return `${this.topo(esc(d.nome))}<div class="inspecao com-console"><div class="quadro-desenho"><div class="desenho"></div>
      <div class="console bandeja"><fieldset><legend>Ferramentas</legend>${fs.map((f) => `<button data-n data-a="ferr:${f}" aria-pressed="${r.ferr === f}" ${g ? '' : 'disabled'}>${NOME_FERR[f]}</button>`).join('')}</fieldset></div></div>
      <aside data-rola><div class="cartao destaque prova"><h3>${g ? `Passo ${r.i + 1} de ${d.gestos.length}` : 'Serviço pronto'}</h3>
      ${g ? `<p><b>${esc(g.faz)}</b></p><p class="guia" role="status">${esc(r.guia())}</p><p class="licao">${esc(g.porque)}</p><button data-a="demo">Mostrar como se faz</button>` : `<p class="recado bom" role="status">${esc(d.fim)}</p><button class="forte" data-n data-a="${this.treino ? 'quadro' : 'instalou'}">${this.treino ? 'Voltar ao quadro' : 'Concluir o serviço'}</button>`}</div>
      ${ult && g ? `<div class="cartao"><small>Feito: ${esc(ult.faz)}</small></div>` : ''}</aside></div>`;
  }
  // ---------- teste das peças na bancada ----------
  private novaMesa(uid: number, i: number): MesaViva {
    const p = estado.trabalho!.pecas.find((x) => x.uid === uid)!, e: Etapa = provasDe(p.itemId)[i];
    const mesa: MesaViva = new MesaViva(p.itemId, e, this.modo, {
      guia: (t, mau) => { const g = this.dlg.querySelector('.guia'); if (g) { g.textContent = t; g.classList.toggle('mau', !!mau); } },
      giro: () => { this.modo = mesa.modo; som.chave(); },
      pronto: () => this.testou(),
    }, { peca: !!p.defeito && p.local !== 'testada', aqui: !!p.defeito && p.local !== 'testada' && i === ondePega(provasDe(p.itemId)) });
    return mesa;
  }
  /** A ferramenta chegou no lugar: agora sim o teste vale. */
  private testou(): boolean {
    const pr = this.prova!, p = estado.trabalho!.pecas.find((x) => x.uid === pr.uid)!, e = provasDe(p.itemId)[pr.i];
    pr.boa = p.local === 'testada' || estado.provar(pr.uid); pr.feito = true; this.leituraDaProva();
    if (!pr.boa) som.erro(); else if (e.fx === 'buzina') som.buzina(); else if (e.f === 'bateria' || e.f === 'multimetro') som.pista(); else som.ferramenta();
    this.pintar(); if (pr.boa && (e.fx === 'buzina' || (e.fx && e.f === 'bateria' && e.fx !== 'luz'))) $('.desenho', this.dlg).classList.add('sacode');
    $('.prova .forte', this.dlg)?.focus();
    return pr.boa;
  }
  private hPecasBancada(): string {
    const ps = estado.trabalho?.pecas ?? [], na = ps.filter((p) => p.local === 'bancada'), ok = ps.filter((p) => p.local === 'testada');
    if (this.prova) return this.hProva();
    // A peça devolvida já saiu da bancada, mas o motivo tem que ficar na tela.
    if (!na.length && !ok.length) return this.recado ? `<div class="cartao destaque"><h3>Aviso da bancada</h3><p class="recado ${this.recadoBom ? 'bom' : ''}" role="alert">${esc(this.recado)}</p></div>` : '';
    const linha = (p: (typeof ps)[number], corpo: string) => `<div class="teste entrega">${this.foto(p.itemId)}<h4>${esc(item(p.itemId)!.name)}</h4>${corpo}</div>`;
    return `<div class="cartao destaque"><h3>Entrega</h3>${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="alert">${esc(this.recado)}</p>` : ''}
      ${na.map((p) => p.aberta ? linha(p, `<p class="recado" role="alert"><b>Quebrou na queda.</b> ${esc(FRAGEIS[p.itemId])}</p><button class="forte" data-n data-a="descartar:${p.uid}">Jogar fora</button>`).replace('class="teste entrega"', 'class="teste entrega quebrada"').replace('</span>', RACHA + '</span>') : linha(p, `<button class="forte" data-n data-a="prova:${p.uid}">${p.etapa ? 'Continuar o teste' : 'Abrir a caixa e testar'}</button>`)).join('')}
      ${ok.map((p) => linha(p, `<p class="conferida">Testada, pode ir para o carro</p><button data-a="prova:${p.uid}">Ver de novo como se testa</button>`)).join('')}
      ${ok.length && !na.length ? '<button class="forte" data-a="pegar">Levar para o carro</button>' : ''}</div>`;
  }
  private hProva(): string {
    const pr = this.prova!, p = estado.trabalho!.pecas.find((x) => x.uid === pr.uid)!, es = provasDe(p.itemId), e = es[pr.i], rever = p.local === 'testada', fim = pr.i >= es.length - 1;
    const botao = !pr.feito ? '<button data-n data-a="provar">Mostrar como se faz</button>'
      : !pr.boa ? '<button class="forte" autofocus data-n data-a="guardar">Devolver na garantia</button>'
      : !fim ? '<button class="forte" autofocus data-n data-a="proxima">Próximo teste</button>'
      : rever ? '<button class="forte" autofocus data-n data-a="prova:">Voltar à bancada</button>' : '<button class="forte" autofocus data-n data-a="guardar">Peça aprovada</button>';
    return `<div class="cartao destaque prova"><h3>${esc(item(p.itemId)!.name)}</h3><small>Teste ${pr.i + 1} de ${es.length} · ${NOME_FERRAMENTA[e.f]}</small>
      <p>${esc(e.faz)}</p>
      ${pr.feito ? '' : `<p class="guia" role="status">${esc(pr.mesa.guia())}</p>`}
      ${pr.feito ? `<p class="recado ${pr.boa ? 'bom' : ''}" role="status"><b>${pr.boa ? 'Peça boa.' : 'Peça ruim.'}</b> ${esc(pr.boa ? e.bom : e.ruim)}</p><p class="licao"><b>${pr.boa ? 'Se estivesse ruim:' : 'O certo seria:'}</b> ${esc(pr.boa ? e.ruim : e.bom)}</p>` : ''}
      ${botao}${rever && fim && pr.feito ? '' : '<button data-a="prova:">Parar por agora</button>'}</div>`;
  }
  private leituraDaProva(): void {
    const pr = this.prova!, p = estado.trabalho!.pecas.find((x) => x.uid === pr.uid)!, e = provasDe(p.itemId)[pr.i];
    this.visor = !e.v ? null : { titulo: pr.boa ? 'Leitura de peça boa' : 'Leitura de peça ruim', texto: '', esperado: `Boa: ${num(e.v.bom, { value: 0, unit: '', decimals: e.v.casas })}${isFinite(e.v.bom) ? ` ${e.v.un}` : ' (sem passagem)'} · Ruim: ${num(e.v.ruim, { value: 0, unit: '', decimals: e.v.casas })}${isFinite(e.v.ruim) ? ` ${e.v.un}` : ' (sem passagem)'}`, leitura: { value: pr.boa ? e.v.bom : e.v.ruim, unit: e.v.un, decimals: e.v.casas }, de: 0, ok: pr.boa };
  }

  // ---------- loja ----------
  private foto(id: string): string { return `<span class="foto"><img src="${fotoPeca(id)}" alt="" width="56" height="40"></span>`; }
  private hLoja(): string {
    const t = estado.trabalho, orc = t?.os.orcamento ?? 0, resta = orc - (t?.gasto ?? 0), f = this.ficha ? item(this.ficha) : undefined;
    const total = this.carrinho.reduce((n, id) => n + item(id)!.price, 0), falta = t?.fase === 'reparo' ? estado.faltando() : [], semPeca = t?.fase === 'reparo' && !estado.pecasDaOS().length;
    const vindo = t?.pecas.some((p) => p.local === 'caminho');
    return `${this.hNavegador('loja', 'pecasdoze.exemplo/loja, loja fictícia do jogo')}
      <div class="site" data-rola>
        <div class="faixa"><h2>${this.hLogo('loja')}<span>PEÇAS DO ZÉ <b>autopeças</b></span></h2><p>Confira aplicação, voltagem e medida na ficha antes de fechar. Peça errada volta com taxa de 20%. Defeito de fábrica é raro, e a troca é grátis se você achar na bancada.</p>
          <div class="bolso">${t ? `<span>Orçamento da OS: ${reais(orc)}</span><span>Já gasto: ${reais(t.gasto)}</span><span class="${resta < 0 ? 'mau' : 'bom'}">Restam: ${reais(resta)}</span>` : '<span>Só olhando, sem OS aberta</span>'}<button data-a="carrinho" aria-expanded="${this.verCarrinho}"><svg viewBox="0 0 16 14" aria-hidden="true"><path d="M0 0h3l1 2h12l-2 7H5L2.5 2H0zM5 10h9v1.5H5zM5 12h2.5v2H5zM11 12h2.5v2H11z"/></svg>Carrinho (${this.carrinho.length})${total ? ` · ${reais(total)}` : ''}</button></div></div>
        ${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''}
        ${falta.length ? `<p class="tira">A OS pede: <b>${falta.map((d) => esc(d.nome)).join(', ')}</b>. Tem peça parecida que não serve: confira a ficha.</p>` : semPeca ? '<p class="tira ok">Este serviço se resolve com o que já tem na oficina. Não precisa comprar nada.</p>' : ''}
        ${vindo ? '<p class="tira">Pedido a caminho. O motoboy deixa a caixa na porta da oficina.</p>' : ''}
        ${this.verCarrinho ? this.hCarrinho(total, resta) : ''}
        ${f ? this.hFicha(f) : this.hCatalogo()}
        <p class="rodape-loja">Peças do Zé é uma loja fictícia do jogo. Os preços são de brincadeira, mas conferir a ficha é de verdade.</p></div>`;
  }
  private hLogo(k: SiteId): string { return `<i class="logo" data-logo="${k}"></i>`; }
  private hNavegador(k: SiteId | 'inicio', endereco: string): string {
    return `<header class="navegador"><span class="bolas" aria-hidden="true"><i></i><i></i><i></i></span><span class="endereco"><svg viewBox="0 0 10 12" aria-hidden="true"><path d="M2 5V3a3 3 0 0 1 6 0v2h1v7H1V5zm1.5 0h3V3a1.5 1.5 0 0 0-3 0z"/></svg>${endereco}</span><button class="levanta" data-a="fechar">Levantar do PC <kbd>Esc</kbd></button></header>${this.hGuias(k)}`;
  }
  private hRosto(r: { camisa: string; pele: string; cabelo: string; vestido?: boolean }): string { return `<i class="avatar" data-rosto="${esc(JSON.stringify(r))}"></i>`; }
  rosto(nome: string): { camisa: string; pele: string; cabelo: string; vestido?: boolean } { return VIZINHOS[nome] ?? this.rostoDe(nome); }
  aoPresente: (id: PresenteId) => void = () => undefined;
  private rostoDe(nome: string): { camisa: string; pele: string; cabelo: string; vestido?: boolean } {
    const e = DADOS.clientStyles[nome], n = [...nome].reduce((x, c) => x * 7 + c.charCodeAt(0), 1), de = (l: string[]) => l[n % l.length];
    return PESSOAS[nome] ?? { camisa: e?.shirt ?? de(DADOS.shirts), pele: e?.skin ?? de(DADOS.skins), cabelo: e?.hair ?? de(DADOS.hairs), vestido: usaVestido(nome) };
  }
  /** Põe logos, retratos e fotos nos lugares marcados do HTML. */
  private ilustrar(): void {
    const por = (sel: string, f: (x: HTMLElement) => HTMLCanvasElement) => this.dlg.querySelectorAll<HTMLElement>(sel).forEach((x) => { const c = f(x); c.setAttribute('aria-hidden', 'true'); x.append(c); });
    por('[data-logo]', (x) => logo(x.dataset.logo as SiteId, estado.perfil.cor));
    por('[data-pet]', (x) => PET_ART[x.dataset.pet as PetId]()); por('[data-cao]', () => caramelo(1, estado.temPet('bandana') ? 'bandana' : 'coleira'));
    por('[data-item]', (x) => ITEM_ART[x.dataset.item as NaMochila]()); por('[data-mochila]', mochila); por('[data-taca]', () => taca()); por('[data-retrato]', () => retrato(estado.perfil));
    por('[data-des]', (x) => DESENHO[x.dataset.des as MelhoriaId]());
    por('[data-foto]', (x) => foto(x.dataset.cor!, x.dataset.foto as Cenario));
    por('[data-minha]', (x) => { const P = estado.progresso, m = x.dataset.minha === 'nova' ? { cor: P.foto!.cor, itens: estado.itens } : P.posts![Number(x.dataset.minha)]; if ('img' in m && m.img) return quadroDe(m.img); if ('cena' in m && m.cena) return foto(m.cor, m.cena); return fotoOficina({ itens: m.itens ?? [], carro: m.cor || undefined, foco: 'foco' in m ? m.foco : undefined, festa: 'auto' in m && !!m.auto && !m.foco }, estado.perfil); });
    por('[data-fusca]', (x) => desenharFusca({ cor: x.dataset.fusca! }));
    por('[data-rosto]', (x) => { const c = document.createElement('canvas'); c.width = c.height = 26; const v = x.dataset.rosto === 'eu' ? mecanicoDe(estado.perfil) : { calca: '#38405a', ...JSON.parse(x.dataset.rosto!) }; c.getContext('2d')!.drawImage(pessoa(v, 'baixo', 0), 0, 0); return c; });
  }
  private hGuias(atual: string): string {
    return `<nav class="guias-pc" aria-label="Sites abertos"><button data-a="web:inicio" ${atual === 'inicio' ? 'aria-current="page"' : ''}>Início</button>${atual === 'inicio' ? '' : `<button data-a="${this.abre(atual as SiteId)}" aria-current="page">${this.hLogo(atual as SiteId)}${SITES[atual as SiteId][0]}</button>`}</nav>`;
  }
  private abre(k: SiteId): string { return k === 'loja' ? 'zé' : k === 'roupas' ? 'perfil' : `web:${k}`; }
  /** Página inicial do PC: um atalho para cada site, em grupos. */
  private hInicio(): string {
    const g: [string, SiteId[]][] = [['Para o carro', ['loja', 'ferramentas']], ['Para a oficina e para você', ['casa', 'telefonia', 'roupas', ...(estado.cao === 'casa' ? ['pet' as const] : [])]], ['Sua oficina na internet', ['site', 'foto', ...(estado.copaInscrito ? ['copa' as const] : [])]]], novo = estado.progresso.msgs?.some((m) => !m.fim);
    return `<div class="site inicio-pc" data-rola><h2>${esc(clima.nome)}</h2>${g.map(([t, l]) => `<section><h3>${t}</h3><div>${l.map((k) => `<button data-a="${this.abre(k)}" ${k === 'loja' ? 'autofocus' : ''}>${this.hLogo(k)}<span><b>${SITES[k][0]}</b><small>${k === 'foto' && novo ? 'Mensagem nova' : SITES[k][1]}</small></span></button>`).join('')}</div></section>`).join('')}</div>`;
  }
  // ---------- cachorro ----------
  pc(): void { this.aPe = false; this.pagina = 'inicio'; this.recado = ''; som.clique(); this.abrir('web'); }
  verCao(): void { this.recado = ''; this.abrir('cao'); }
  private hLaco(): string {
    const g = estado.grauCao, n = estado.lacoCao, prox = LACOS[g + 1]; return `<section class="laco"><i data-cao></i><div><b>${esc(estado.nomeCao)}: ${LACOS[g].nome}</b><span class="barra-c" style="--p:${prox ? ((n - LACOS[g].de) / (prox.de - LACOS[g].de)) * 100 : 100}%"></span><small>${prox ? `Faltam ${prox.de - n} de amizade para ${prox.nome}. ${prox.faz}` : 'Amizade completa. Ele faz tudo o que sabe.'}</small></div></section>`;
  }
  private hCao(): string {
    const c = estado.progresso.cao!, feito = (q: Cuidado) => c.fez?.[q] === estado.progresso.concluidas, b = (q: Cuidado, t: string, qtd?: number) => `<button data-a="cao:${q}" ${qtd === 0 || (q !== 'carinho' && feito(q)) ? 'aria-disabled="true"' : ''}>${t}${qtd === undefined ? '' : ` <small>${qtd ? `${qtd} ${qtd === 1 ? 'porção' : 'porções'}` : 'acabou'}</small>`}</button>`;
    return `${this.topo(esc(estado.nomeCao))}<div class="folha" data-rola>${this.hLaco()}${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''}
      <div class="cuidados">${b('carinho', 'Fazer carinho')}${b('comida', 'Dar ração', c.racao ?? 0)}${b('petisco', 'Dar petisco', c.petisco ?? 0)}${estado.temPet('bola') ? b('bola', 'Jogar a bolinha') : ''}${estado.podeFarejar ? '<button class="forte" data-a="cao:farejar">Farejar o carro</button>' : ''}${estado.grauCao >= 1 ? `<button data-a="cao:fica">${c.fica ? 'Vem comigo' : 'Fica no canto'}</button>` : ''}</div>
      ${estado.temPet('plaquinha') ? `<div class="plaquinha"><label>Nome na plaquinha <input id="nome-cao" maxlength="12" value="${esc(estado.nomeCao)}" autocomplete="off"></label><button data-a="cao:nome">Gravar</button></div>` : ''}
      <h3>O que ele aprende</h3><ul class="saberes">${LACOS.map((l, i) => `<li class="${i <= estado.grauCao ? 'tem' : ''}"><b>${l.nome}</b> ${l.faz}</li>`).join('')}</ul><p><small>Cada cuidado aumenta a amizade uma vez por carro entregue. Ração, bolinha e cama: Pedigree, na praça, no PC e no celular.</small></p></div>`;
  }
  private hPet(): string {
    const frete = this.aPe ? 0 : FRETE, c = estado.progresso.cao; return `<div class="site" style="--marca:${COR_SITE.pet}" data-rola><div class="faixa"><h2>${this.hLogo('pet')}<span>PEDIGREE <b>tudo para cachorro</b></span></h2><p>${this.aPe ? 'Comprando aqui, você não paga entrega.' : `Entrega: ${reais(FRETE)}.`}</p><div class="bolso"><span class="bom">Caixa da oficina: ${reais(estado.dinheiro)}</span></div></div>${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''}${this.hLaco()}
      <ul class="melhorias">${(Object.keys(PETS) as PetId[]).map((k) => { const i = PETS[k], v = i.preco + frete, tem = estado.temPet(k), q = k === 'racao' || k === 'petisco' ? c?.[k] ?? 0 : 0; return `<li><div class="foto-m" data-pet="${k}"></div><div><h3>${i.nome}</h3><p>${i.faz}</p>${i.porcoes ? `<small>Você tem ${q} ${q === 1 ? 'porção' : 'porções'}</small>` : ''}</div><div class="paga"><b>${reais(v)}</b>${tem ? '<span class="conferida">É dele</span>' : `<button class="comprar" data-a="pet:${k}" ${estado.dinheiro < v ? 'aria-disabled="true"' : ''}>${estado.dinheiro < v ? `Faltam ${reais(v - estado.dinheiro)}` : 'Comprar'}</button>`}</div></li>`; }).join('')}</ul></div>`;
  }
  private pagina: LojaId | 'site' | 'foto' | 'copa' | 'pet' | 'inicio' = 'casa';
  /** Entrou a pé na loja: sem navegador e sem frete. */
  private aPe = false;
  verPlacas(): void { this.abrir('placas'); }
  private hPlacas(): string {
    const p = estado.placar(), tem = estado.progresso.placas ?? [];
    return `${this.topo('Placas da garagem')}<div class="folha" data-rola><p><b>${tem.length} de ${Object.keys(PLACAS).length}</b> na parede. O bairro reconhece quem socorre e quem entrega bem.</p><ul class="placas">${Object.entries(PLACAS).map(([k, x]) => `<li class="${tem.includes(k) ? 'tem' : ''}"><i data-placa="${x.metal}"></i><div><b>${esc(x.nome)}</b><small>${esc(x.faz)} ${tem.includes(k) ? 'Conquistada.' : `${Math.min(x.ate, x.de(p))} de ${x.ate}`}</small></div></li>`).join('')}</ul></div>`;
  }
  private hPasseio(): string {
    const P = estado.progresso, x = P.passeio, min = (s: number) => (s < 60 ? 'menos de 1 min' : `${Math.ceil(s / 60)} min`);
    if (x) return `<div class="cartao"><h3>${PASSEIOS[x.id].nome}</h3><p>Seu Fusca está fora com o pessoal do clube. Volta em ${min(x.resta)} de jogo.</p></div>`;
    return `<details class="passeios"><summary>Levar para passear ou expor <small>Rende seguidores e dinheiro</small></summary><p><b>Antes de sair com o seu de verdade, confira:</b></p><ul>${ANTES_DE_SAIR.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      ${(Object.keys(PASSEIOS) as PasseioId[]).map((id) => { const p = PASSEIOS[id], falta = (P.seguidores ?? 0) < p.pede; return `<div class="passeio"><div><b>${p.nome}</b><small>${esc(p.texto)}</small><small>Fora por ${min(p.tempo)}. ${p.de.charAt(0).toUpperCase()}${p.de.slice(1)}: ${reais(p.custo)}.${falta ? ` Convite com ${p.pede} seguidores. Você tem ${P.seguidores ?? 0}.` : ''}</small></div><button data-a="passear:${id}" ${falta || estado.dinheiro < p.custo ? 'disabled' : ''}>Mandar</button></div>`; }).join('')}</details>`;
  }
  garagem(): void { this.meu = ''; this.abrir('meu'); }
  visitar(l: 'casa' | 'roupas' | 'pet'): void { som.campainha(); if (l === 'roupas') { this.peloPC = false; this.depois = null; this.personalizar(); return; } this.pagina = l; this.recado = ''; this.aPe = true; this.abrir('web'); }
  private editando = false;
  private hFoto(): string {
    const P = estado.progresso, tem = estado.itens.includes('celular'), eu = '<i class="avatar" data-rosto="eu"></i>', curti = P.curti ?? [], meus = P.posts ?? [];
    const coracao = '<svg viewBox="0 0 16 14" aria-hidden="true"><path d="M8 14 1.4 7.2A4.2 4.2 0 0 1 8 2.1a4.2 4.2 0 0 1 6.6 5.1z"/></svg>';
    const post = (id: string, avatar: string, nome: string, arroba: string, quando: string, cor: string, cena: Cenario, texto: string, n: number, cs: Comentario[], meu?: number) => { const c = curti.includes(id), fiz = (P.comentei?.[id] ?? []).map((t) => ({ de: estado.arroba, texto: t, eu: true }));
      return `<article class="post"><header>${avatar}<div><b>${esc(nome)}</b><small>@${esc(arroba)} · ${quando}</small></div></header><div class="foto-post" ${meu === undefined ? `data-foto="${cena}" data-cor="${cor}"` : `data-minha="${meu}"`} role="img" aria-label="${meu === undefined ? 'Foto de um Fusca' : 'Foto da sua oficina'}"></div>
        <div class="acoes-post"><button data-a="curtir:${id}" aria-pressed="${c}" ${tem ? '' : 'disabled'}>${coracao}${(n + (c ? 1 : 0)).toLocaleString('pt-BR')} curtidas</button><small>${cs.length + fiz.length} ${cs.length + fiz.length === 1 ? 'comentário' : 'comentários'}</small></div>
        <p><b>${esc(arroba)}</b> ${esc(texto)}</p><ul>${[...cs, ...fiz].map((k) => `<li>${'eu' in k ? eu : this.hRosto(this.rostoDe(k.de))}<span><b>${esc(k.de)}</b> ${esc(k.texto)}</span></li>`).join('')}</ul>
        ${tem ? `<div class="comentar"><input data-coment="${id}" maxlength="140" placeholder="${meu !== undefined ? 'Responda quem comentou' : 'Escreva um comentário'}" aria-label="Comentário" autocomplete="off"><button data-a="comentar:${id}">Enviar</button></div>` : ''}</article>`; };
    const perfil = !tem ? `<section class="perfil-foto vazio"><div class="capa"></div>${eu}<h3>Você ainda não tem perfil</h3><p>Pelo PC da oficina só dá para olhar as fotos dos outros. Com um celular você cria o seu perfil, publica, curte e comenta.</p><button class="comprar" data-a="web:telefonia">Ver celular na Fala Fácil</button></section>`
      : `<section class="perfil-foto"><div class="capa"></div>${eu}${this.editando ? `<label>Nome no Foto68<input id="arroba" maxlength="24" value="${esc(estado.arroba)}" autocomplete="off"></label><label>Frase do perfil<input id="bio" maxlength="90" value="${esc(P.bio ?? '')}" autocomplete="off"></label><button class="comprar" data-a="salvarfoto">Salvar perfil</button><button data-a="editarfoto">Cancelar</button>`
        : `<h3>@${esc(estado.arroba)}</h3><small>${esc(estado.perfil.oficina)}</small><p>${esc(P.bio || 'Oficina especializada em Fusca.')}</p><dl><div><dt>Posts</dt><dd>${meus.length}</dd></div><div><dt>Seguidores</dt><dd>${P.seguidores ?? 0}</dd></div><div><dt>Seguindo</dt><dd>${Object.keys(PESSOAS).length}</dd></div></dl><button data-a="editarfoto">Editar perfil</button>`}</section>`;
    const novo = tem ? `<section class="post publicar-post">${P.foto ? `<header>${eu}<div><b>Nova publicação</b><small>${esc(P.foto.titulo)}</small></div></header><div class="foto-post" data-minha="nova"></div><div class="comentar"><input id="legenda" maxlength="140" placeholder="Escreva a legenda" aria-label="Legenda" autocomplete="off"><button class="comprar" data-a="postar">Publicar</button></div>` : '<p>Entregue um serviço de 3 estrelas para ter foto nova. Quem segue você também liga para a oficina.</p>'}</section>` : '';
    const aberta = tem ? P.msgs?.find((m) => !m.fim) : undefined, msg = aberta && MENSAGENS[aberta.id];
    const caixa = msg && this.tela !== 'celular' ? `<section class="post mensagem"><header>${this.hRosto(this.rostoDe(msg.de))}<div><b>Mensagem nova</b><small>@${esc(msg.de)}</small></div></header><p>${esc(msg.texto)}</p><p class="link-falso">${esc(msg.link)}</p><div class="comentar"><button data-a="golpe:clicar">Abrir o link</button><button data-a="golpe:ignorar">Ignorar e bloquear</button></div></section>` : '';
    return `<div class="site foto68" style="--marca:${COR_SITE.foto}" data-rola><div class="faixa"><h2>${this.hLogo('foto')}<span>Foto<b>68</b></span></h2><p>A rede de quem gosta de Fusca</p></div>
      ${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''}
      <div class="rede">${perfil}<div class="mural">${caixa}${novo}${this.hConviteCopa()}${meus.map((x, i) => post(x.id ?? `m${i}`, eu, estado.perfil.oficina, estado.arroba, x.auto ? 'publicado sozinho' : 'seu post', x.cor, 'oficina', x.texto ?? x.titulo, x.curtidas, x.comentarios ?? [], i)).join('')}${FEED.map((x) => post(x.id, this.hRosto(PESSOAS[x.de]), PESSOAS[x.de].nome, x.de, x.quando, x.cor, x.cena, x.texto, x.curtidas, x.comentarios)).join('')}</div></div></div>`;
  }
  private hWeb(): string {
    const P = estado.progresso, pg = this.pagina, of = estado.perfil.oficina, end = pg === 'site' ? 'suaoficina.exemplo' : pg === 'foto' ? 'foto68.exemplo' : pg === 'copa' ? 'copabesouro.exemplo' : pg === 'pet' ? 'pedigree.exemplo' : pg === 'inicio' ? 'Página inicial' : LOJAS[pg].endereco;
    const topo = this.aPe ? this.topo(pg === 'pet' ? 'Pedigree' : 'Casas Baianas') : this.hNavegador(pg, end);
    if (pg === 'copa') return `${topo}${this.hCopa()}`;
    if (pg === 'site') {
      const l = P.avaliacoes ?? [], media = l.length ? l.reduce((s, a) => s + a.estrelas, 0) / l.length : 0, est = (n: number) => `<span class="notas" role="img" aria-label="${n} de 5 estrelas">${ESTRELA.repeat(n)}</span>`;
      if (estado.siteFora) return `${topo}<div class="site" data-rola><div class="fora-do-ar"><h2>Este site está fora do ar</h2><p>Alguém invadiu a conta pelo link que você abriu. O pessoal da hospedagem já está arrumando.</p><p><b>Volta depois de ${estado.siteFora} ${estado.siteFora === 1 ? 'serviço entregue' : 'serviços entregues'}.</b> Até lá, a sua nota não traz clientes.</p></div></div>`;
      const sem = 5 - Math.round(media);
      return `${topo}<div class="site da-oficina" style="--marca:${shade(estado.perfil.cor, -0.22)}" data-rola><div class="faixa"><h2>${this.hLogo('site')}<span>${esc(of)}</span></h2><p>Mecânica e elétrica de Fusca, com diagnóstico explicado.</p></div>
        <section class="placar"><div><strong>${l.length ? media.toFixed(1).replace('.', ',') : '–'}</strong><span class="notas" aria-hidden="true">${ESTRELA.repeat(l.length ? Math.round(media) : 0)}<span class="apagada">${ESTRELA.repeat(l.length ? sem : 5)}</span></span><small>${l.length ? `${l.length} ${l.length === 1 ? 'avaliação' : 'avaliações'}` : 'Ainda sem avaliações'}</small></div>
          <ol>${[5, 4, 3, 2, 1].map((k) => { const q = l.filter((a) => a.estrelas === k).length; return `<li><span>${k}</span><i style="--p:${l.length ? (q / l.length) * 100 : 0}%"></i><span>${q}</span></li>`; }).join('')}</ol>
          <div class="dono"><i class="avatar" data-rosto="eu"></i><b>${esc(estado.perfil.nome)}</b><small>Mecânico responsável</small></div></section>${this.hFama()}
        <ul class="avaliacoes">${l.length ? l.map((a) => `<li class="${a.estrelas < 4 ? 'queixa' : ''}">${this.hRosto({ ...this.rostoDe(a.nome), ...a.rosto })}<div><b>${esc(a.nome)}</b>${est(a.estrelas)}<p>${esc(a.texto)}</p><small>Serviço: ${esc(a.servico)}</small></div><i class="carro-av" data-fusca="${a.cor ?? DADOS.clientStyles[a.nome]?.carColor ?? DADOS.carColors[a.nome.length % DADOS.carColors.length][0]}"></i></li>`).join('') : '<li class="nada"><p>Entregue o primeiro carro e volte aqui para ver o que o cliente achou.</p></li>'}</ul></div>`;
    }
    if (pg === 'inicio') return topo + this.hInicio();
    if (pg === 'pet') return topo + this.hPet();
    if (pg === 'foto') return topo + this.hFoto();
    return topo + this.hVende(pg);
  }
  /** Miolo de uma loja da oficina: o mesmo no PC, a pé e no celular. */
  private hVende(pg: LojaId): string {
    const loja = LOJAS[pg], frete = this.aPe ? 0 : FRETE;
    return `<div class="site" style="--marca:${COR_SITE[pg]}" data-rola><div class="faixa"><h2>${this.hLogo(pg)}<span>${esc(loja.nome)} <b>${loja.sub}</b></span></h2><p>${loja.texto} ${this.aPe ? 'Comprando aqui, você não paga entrega.' : `Entrega: ${reais(FRETE)}.`}</p><div class="bolso"><span class="bom">Caixa da oficina: ${reais(estado.dinheiro)}</span></div></div>
      ${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''}
      ${loja.links ? `<div class="loja-real"><p>Esta loja existe de verdade. Os produtos e preços daqui são só do jogo.</p>${loja.links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('')}</div>` : ''}<ul class="melhorias">${(Object.keys(MELHORIAS) as MelhoriaId[]).filter((k) => MELHORIAS[k].loja === pg).map((k) => { const m = MELHORIAS[k], tem = estado.itens.includes(k); return `<li><div class="foto-m" data-des="${k}"></div><div><h3>${esc(m.nome)}</h3><p>${esc(m.faz)}</p><small>${m.util ? 'Ajuda no serviço' : 'Só decoração'}</small></div><div class="paga"><b>${reais(m.preco + frete)}</b>${tem ? '<span class="conferida">Na oficina</span>' : `<button class="comprar" data-a="melhoria:${k}" ${estado.dinheiro < m.preco + frete ? 'aria-disabled="true"' : ''}>${estado.dinheiro < m.preco + frete ? `Faltam ${reais(m.preco + frete - estado.dinheiro)}` : 'Comprar'}</button>`}</div></li>`; }).join('')}</ul></div>`;
  }
  // ---------- conquistas e secundárias ----------
  private hConquistas(): string {
    const p = estado.placar(), tem = estado.progresso.conquistas ?? [], ids = Object.keys(CONQUISTAS), aba = ABAS.find((a) => a.id === this.abaC) ?? ABAS[0], das = (a: typeof aba) => ids.filter((k) => a.grupos.includes(CONQUISTAS[k].grupo));
    const ab = (Object.keys(SECUNDARIAS) as SecId[]).filter((k) => estado.sec(k).passo), secreta = aba.id === 'secretas';
    const topo = { gerais: `<b>${tem.filter((k) => CONQUISTAS[k]).length} de ${ids.length}</b> conquistas no total, com ${p.concluidas} ${p.concluidas === 1 ? 'carro entregue' : 'carros entregues'}.`, principais: `<b>${p.campanha} de ${p.totalCampanha}</b> missões da campanha.`, secundarias: `<b>${p.ajudas}</b> ajudas na praça e <b>${p.resgates}</b> chamados atendidos. Quem tem pedido fica com o balão amarelo, e a noite e a chuva trazem outros.`, secretas: 'Estas só contam o que são depois de feitas. Fica a pista.' }[aba.id];
    return `${this.topo('Conquistas')}<nav class="abas abas-c" aria-label="Tipos de conquista">${ABAS.map((a) => `<button data-a="abac:${a.id}" ${a === aba ? 'aria-current="page"' : ''}>${a.nome} <small>${das(a).filter((k) => tem.includes(k)).length}/${das(a).length}</small></button>`).join('')}</nav><div class="folha" data-rola><p>${topo}</p>
      ${aba.id === 'secundarias' && ab.length ? `<div class="cartao destaque"><h3>Abertas agora</h3><ul>${ab.map((k) => `<li><b>${esc(SECUNDARIAS[k].nome)}</b> (${esc(SECUNDARIAS[k].quem)}): ${esc(SECUNDARIAS[k].passos[estado.sec(k).passo - 1])}</li>`).join('')}</ul></div>` : ''}
      ${aba.grupos.map((g) => `${aba.grupos.length > 1 ? `<h3>${g}</h3>` : ''}<ul class="medalhas">${das(aba).filter((k) => CONQUISTAS[k].grupo === g).sort((a, b) => Number(tem.includes(b)) - Number(tem.includes(a))).map((k) => { const c = CONQUISTAS[k], ok = tem.includes(k), a = alvoDe(c, p), v = Math.min(a, c.de(p)), some = secreta && !ok; return `<li class="${ok ? 'tem' : ''}"><i class="medalha"></i><div><b>${some ? '???' : esc(c.nome)}</b><small>${esc(some ? PISTA[k] ?? 'Continue explorando.' : c.faz)}</small>${ok || some ? '' : `<span class="barra-c" style="--p:${(v / a) * 100}%"></span>`}</div><span>${ok ? 'Feita' : some ? '' : `${v}/${a}`}<small>${reais(c.premio)}</small></span></li>`; }).join('')}</ul>`).join('')}</div>`;
  }
  private abaC = 'gerais';
  // ---------- mesa da praça ----------
  private jogo: Partida | null = null;
  partida(j: Jogo, fim: (ganhou: boolean) => void, r?: Rival): void { this.jogo = new Partida(j, fim, r); this.abrir('partida'); }
  /** De onde vem a fama e quanto ela já rende na mão de obra. */
  private hFama(): string {
    const g = estado.grauFama, n = estado.pontosFama, G = GRAUS_FAMA[g], prox = GRAUS_FAMA[g + 1], mais = Math.round((G.vezes - 1) * 100);
    return `<section class="fama-of"><h3>Fama da oficina: ${G.nome.toLowerCase()}</h3><p>${mais ? `A sua mão de obra vale <b>${mais}% a mais</b>.` : 'Quanto mais famosa a oficina, mais ela pode cobrar pela mão de obra.'} ${prox ? `Faltam ${prox.pede - n} pontos para "${prox.nome}".` : 'Não dá para ficar mais famosa que isso.'}</p><ul>${estado.partesFama.map((p) => `<li><b>${p.nome}</b><i style="--p:${(p.pontos / p.max) * 100}%"></i><span>${p.pontos} de ${p.max}</span><small>${p.como}</small></li>`).join('')}</ul></section>`;
  }
  private hPartida(): string { return `${this.topo(this.jogo!.jogo === 'dama' ? 'Dama com o Seu Nonô' : `Truco com ${this.jogo!.r.artigo.toLowerCase()} ${this.jogo!.r.nome}`)}<div class="folha partida-c" data-rola></div>`; }
  // ---------- meu fusca ----------
  private meu = '';
  private hMeu(): string {
    const m = estado.meuFusca(), ids = Object.keys(m.lista), nome = (id: string) => RELATO.find(([k]) => k === id)?.[1] ?? DADOS.complaints.find((q) => q.id === id)!.title, ok = ids.filter((k) => m.lista[k].resolvido).length;
    const outras = DADOS.complaints.filter((q) => !q.boss && !m.lista[q.id]);
    return `${this.topo('Meu Fusca')}<div class="folha meu-folha" data-rola>
      <div class="cartao destaque meu-topo"><div class="meu-carro" aria-hidden="true"></div><div><p>Aqui é o carro de verdade. Treine o defeito no jogo, repita os testes no seu Fusca e anote o que achou.</p><p><b>${ok} de ${ids.length} resolvidos</b></p><button data-a="visual">Pintura e plotagem</button></div></div>
      ${this.hPasseio()}
      ${estado.trabalho ? '<p class="recado">Tem um carro no box. Termine a OS para treinar com o seu.</p>' : ''}
      ${ids.map((id) => { const q = DADOS.complaints.find((x) => x.id === id)!, k = m.lista[id]; return `<details ${this.meu === id ? 'open' : ''} class="${k.resolvido ? 'pronto' : ''}"><summary>${esc(nome(id))} <small>${k.resolvido ? 'Resolvido no carro' : `${k.feitos.length} de ${q.causes.length} testes no carro`}</small></summary>
        <p>${esc(q.intro)}</p><p class="recado">${esc(q.safety)}</p><h3>Testes no carro de verdade</h3><ol class="roteiro">${q.causes.map((c) => `<li><label><input type="checkbox" data-feito="${id}:${c.id}" ${k.feitos.includes(c.id) ? 'checked' : ''}><span><b>${esc(c.key.label)}</b><small>Ferramenta: ${esc(c.key.tool)}. ${esc(c.key.expected ?? '')}</small><small>Se for isto: ${esc(c.label)}.</small></span></label></li>`).join('')}</ol>
        <label class="nota-meu">Minhas anotações<textarea data-nota="${id}" rows="3" maxlength="1500" placeholder="O que medi, o que troquei, onde comprei">${esc(k.nota)}</textarea></label>
        <div class="linha"><button class="forte" data-a="treinarmeu:${id}" ${estado.trabalho ? 'disabled' : ''}>Treinar no jogo${k.treinos ? ` (${k.treinos})` : ''}</button><button data-a="resolvi:${id}">${k.resolvido ? 'Voltou a dar defeito' : 'Resolvi no meu carro'}</button></div></details>`; }).join('')}
      <label class="nota-meu">Meu Fusca tem outro defeito<select id="mais-defeito"><option value="">Escolha para adicionar</option>${outras.map((q) => `<option value="${q.id}">${esc(q.title)}</option>`).join('')}</select></label></div>`;
  }
  // ---------- pintura e plotagem do Fusca, amizades e bolsa ----------
  private rv: Visual | null = null;
  private meuCarro(v: Visual): HTMLCanvasElement { return fuscaDoDono({}, v, { nome: estado.perfil.oficina, cor: estado.perfil.cor }, true); }
  private hVisual(): string {
    const V = this.rv!, tem = estado.temVisual, custo = estado.custoVisual(V), at = estado.visual, igual = (['cor', 'plot', 'teto'] as const).every((k) => V[k] === at[k]) && (!PLOTAGENS[V.plot].duas || V.cor2 === at.cor2);
    const cores = (k: 'cor' | 'cor2', nome: string) => `<fieldset><legend>${nome}</legend>${[[BRANCO, 'Branco'], ['#c2272d', 'Vermelho'], ['#ffc629', 'Amarelo'], ['#2b2a30', 'Preto'], ['#f2a7bd', 'Rosa'], ['#5b9bb5', 'Azul-claro'], ...DADOS.carColors.filter(([c]) => ![BRANCO, '#ffc629'].includes(c))].map(([c, n]) => `<button class="cor" style="--c:${c}" data-a="vis:${k}:${c}" aria-label="${esc(String(n))}" aria-pressed="${V[k] === c}"></button>`).join('')}</fieldset>`;
    const op = (k: 'plot' | 'teto', id: string, nome: string, preco: number, ja: boolean) => `<button data-a="vis:${k}:${id}" aria-pressed="${V[k] === id}"><b>${esc(nome)}</b><small>${ja || !preco ? (preco ? 'Já é sua' : 'De graça') : reais(preco)}</small></button>`;
    return `<header class="topo"><h2>Pintura e plotagem</h2><button class="fecha" data-a="meu">Voltar</button></header><div class="perfil-corpo visual" data-rola>
      <div class="vitrine-carro"><div class="meu-carro" aria-hidden="true"></div><p><b>${esc(PLOTAGENS[V.plot].nome)}</b> ${esc(PLOTAGENS[V.plot].faz)}</p><p class="custo" role="status">${igual ? 'É assim que ele está hoje.' : custo ? `Fica em ${reais(custo)}. O caixa tem ${reais(estado.dinheiro)}.` : 'Sem custo: você já tem tudo isso.'}</p>${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="status">${esc(this.recado)}</p>` : ''}<button class="forte" data-a="pintar" ${igual ? 'disabled' : ''}>Mandar fazer</button></div>
      <div class="escolhas"><fieldset class="opcoes-v"><legend>Plotagem</legend>${(Object.keys(PLOTAGENS) as PlotId[]).map((k) => op('plot', k, PLOTAGENS[k].nome, PLOTAGENS[k].preco, tem.includes(k))).join('')}</fieldset>${cores('cor', 'Cor da pintura')}${PLOTAGENS[V.plot].duas ? cores('cor2', 'Cor de baixo') : ''}<fieldset class="opcoes-v"><legend>No teto</legend>${(Object.keys(TETOS) as TetoId[]).map((k) => op('teto', k, TETOS[k].nome, TETOS[k].preco, tem.includes(`t:${k}`))).join('')}</fieldset></div></div>`;
  }
  private hAmigos(): string {
    const P = estado.progresso, afeto = P.afeto ?? {}, lidos = (k: string) => (VIDAS[k] ?? []).slice(0, estado.capitulo(k)), nomes = [...new Set([VO, ...Object.keys(P.vidas ?? {}), ...Object.keys(afeto)])].sort((a, b) => Number(b === VO) - Number(a === VO) || lidos(b).length - lidos(a).length || (afeto[b] ?? 0) - (afeto[a] ?? 0)), parede = P.lembrancas ?? [];
    const ficha = (k: string): string => {
      const v = estado.afeto(k), g = estado.grau(k), q = GENIOS[k], h = [...lidos(k).map((c) => c.lembra), ...estado.contadas(k)], vo = k === VO;
      return `<li>${this.hRosto(this.rosto(k))}<div><b>${esc(k)}</b><small>${vo ? 'A vó da rua. Te viu crescer, e o carinho dela não acaba' : `${GRAUS[g].nome}${q ? `. ${q.rotulo}${P.amoleceu?.includes(k) ? ', mas tem bom coração' : ''}` : ''}`}</small>${h.length ? `<ul class="vividos">${h.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}${vo ? '' : `<i class="afeto ${v < 0 ? 'mau' : ''}" role="img" aria-label="${GRAUS[g].nome}" style="--p:${v < 0 ? 12 : Math.round((v / TETO_AFETO) * 100)}%"></i>`}</div></li>`;
    };
    return `<header class="topo"><h2>Amizades</h2><button class="fecha" data-a="menu">Voltar</button></header><div class="menu" data-rola><p>O que você viveu com cada um. Quem gosta de você aparece na oficina para conversar, espera mais e deixa presente na porta.</p>${parede.length ? `<div class="parede"><h3>Na parede da oficina</h3><ul>${parede.map((k) => `<li>${esc(LEMBRANCAS[k])}</li>`).join('')}</ul></div>` : ''}<ul class="amigos">${nomes.map(ficha).join('')}</ul></div>`;
  }
  /** O que está escolhido na mochila. */
  private naMao = ''; private papel = { de: '', linhas: [] as string[], item: '' as PresenteId | '', ganho: '' };
  /** Bilhete de verdade, aberto na tela, em vez de fala no rodapé. */
  bilhete(de: string, linhas: string[], ganho: string, item?: PresenteId): void { this.papel = { de, linhas, ganho, item: item ?? '' }; this.abrir('bilhete'); }
  private hBilhete(): string { const p = this.papel; return `<div class="papel-b" data-rola><h2>Para você</h2>${p.linhas.map((l) => `<p>${esc(l)}</p>`).join('')}<p class="assina">${esc(p.de)}${this.hRosto(this.rosto(p.de))}</p></div><div class="veio-b">${p.item ? `<i data-item="${p.item}"></i>` : ''}<p>${esc(p.ganho)}</p><button class="forte" autofocus data-n data-a="fechar">Guardar</button></div>`; }
  /** A foto da Dona Marta, grande. Com `depois`, ela ainda está contando a história; da parede, dá para virar. */
  verFoto(depois?: () => void): void { this.verso = false; this.aoGuardar = depois ?? null; som.papel(); this.abrir('polaroide'); }
  private verso = false; private aoGuardar: (() => void) | null = null;
  private hRetrato(): string {
    const v = VERSO_FOTO, b = this.aoGuardar ? '<button class="forte" autofocus data-n data-a="fechar">Continuar</button>' : `<button data-a="virar">${this.verso ? 'Ver a foto' : 'Virar a foto'}</button><button class="forte" autofocus data-n data-a="fechar">Pôr na parede</button>`;
    return `<div class="foto-g ${this.verso ? 'verso' : ''}" data-rola>${this.verso ? `${v.mae.map((l) => `<p>${esc(l)}</p>`).join('')}<p class="assina">${esc(v.assinaMae)}</p><div class="da-marta"><p>${esc(v.marta)}</p><p class="assina">${esc(v.assinaMarta)}</p></div>` : '<div data-retrato role="img" aria-label="Você com seis anos, dormindo no banco de trás do Fusca verde da Dona Marta"></div><p>Seis anos, voltando da escola</p>'}</div><div class="pe-foto">${b}</div>`;
  }
  private hBolsa(): string {
    const P = estado.progresso, b = P.bolsa ?? {}, t: { id: NaMochila; n: number; nome: string; faz: string; usar?: string }[] = (Object.keys(b) as PresenteId[]).filter((k) => b[k]).map((k) => ({ id: k, n: b[k]!, nome: PRESENTES[k].nome, faz: PRESENTES[k].faz, usar: PRESENTES[k].usar }));
    if (P.cupom) t.push({ id: 'cupom', n: 1, nome: `Cupom de ${P.cupom}%`, faz: 'Vale uma compra na Peças do Zé. Ligue no carrinho, antes de fechar o pedido.' });
    if (estado.temChave) t.push({ id: 'chave', n: 1, nome: 'Chave do Marcão', faz: 'Ele vem buscar na oficina na manhã seguinte.' });
    if (P.cao?.petisco) t.push({ id: 'petiscoCao', n: P.cao.petisco, nome: 'Petiscos', faz: `Chegue perto de ${estado.nomeCao} para dar um.` });
    if (estado.temPet('bola')) t.push({ id: 'bolinha', n: 1, nome: 'Bolinha', faz: `Chegue perto de ${estado.nomeCao} para brincar.` });
    const s = t.find((i) => i.id === this.naMao) ?? t[0], vagas = Math.max(12, Math.ceil(t.length / 4) * 4);
    return `<button class="fecha fecha-moc" data-a="fechar">Fechar</button><div class="tampa-moc" data-mochila></div><div class="corpo-moc" data-rola><h2>Mochila</h2><div class="vagas-moc">${Array.from({ length: vagas }, (_, i) => { const x = t[i]; return x ? `<button data-a="item:${x.id}" data-item="${x.id}" aria-pressed="${x === s}" aria-label="${esc(x.nome)}, ${x.n}">${x.n > 1 ? `<b>${x.n}</b>` : ''}</button>` : '<span></span>'; }).join('')}</div><section class="bolso-moc">${this.recado ? `<p class="recado" role="alert">${esc(this.recado)}</p>` : ''}${s ? `<i data-item="${s.id}"></i><div><h3>${esc(s.nome)}</h3><p>${esc(s.faz)}</p></div>${s.usar ? `<button class="forte" data-n data-a="presente:${s.id}">${s.usar}</button>` : ''}` : '<p>Vazia por enquanto. Quem gosta de você às vezes deixa uma cesta na porta da oficina.</p>'}</section></div>`;
  }
  // ---------- personalizar ----------
  private rasc: Perfil | null = null; private depois: (() => void) | null = null;
  /** Jogo novo: antes da primeira missão, escolhe nome, roupa e cor. */
  private get novato(): boolean { return !estado.progresso.perfil && !estado.progresso.concluidas && !estado.trabalho; }
  private apresentar(depois: () => void): void { if (estado.progresso.perfil || estado.progresso.concluidas || estado.trabalho) depois(); else { this.depois = depois; this.personalizar(); } }
  /** Entrou na loja de roupas pelo PC: ao sair, volta para o navegador. */
  private peloPC = false;
  private personalizar(): void { this.rasc = { ...estado.perfil }; this.recado = ''; this.abrir('perfil'); }
  private hPerfil(): string {
    const r = this.rasc!, cores = (k: keyof typeof CORES, nome: string) => `<fieldset><legend>${nome}</legend>${CORES[k].map(([c, n]) => `<button class="cor ${c ? '' : 'sem'}" ${c ? `style="--c:${c}"` : ''} data-a="cor:${k}:${c}" aria-label="${n}" title="${n}" aria-pressed="${r[k] === c}">${c ? '' : 'Sem'}</button>`).join('')}</fieldset>`;
    return `<header class="topo"><h2>${this.batismo ? 'A garagem vira oficina!' : this.depois ? 'Quem abre a oficina?' : `<span class="marca-chein">${this.hLogo('roupas')}Chein</span>`}</h2>${this.batismo ? '' : `<button class="fecha" data-a="${this.depois ? 'titulo' : this.peloPC ? 'web:inicio' : 'fechar'}">${this.depois || this.peloPC ? 'Voltar' : 'Sair da loja'}</button>`}</header><div class="perfil-corpo" data-rola>
      <div class="provador"><canvas class="letreiro-p" width="200" height="34" aria-hidden="true"></canvas><canvas class="boneco" width="26" height="46" aria-hidden="true"></canvas></div>
      <div class="escolhas">${this.batismo ? '<p>Já deixamos uma sugestão. Troque se quiser, ou só aceite.</p>' : ''}<label>Seu nome${this.batismo || this.depois ? '' : ` (mudar: ${reais(TAXA.nome)})`} <input data-perfil="nome" maxlength="14" value="${esc(r.nome)}" autocomplete="off"></label><label>Nome da oficina${this.batismo || this.depois ? '' : ` (mudar: ${reais(TAXA.oficina)})`} <input data-perfil="oficina" maxlength="18" value="${esc(r.oficina)}" autocomplete="off"></label>
      ${this.batismo ? '<details><summary>Mudar cores e aparência</summary><div class="escolhas">' : ''}${cores('cor', this.batismo || this.depois ? 'Cor da oficina' : `Pintura da oficina (mudar: ${reais(TAXA.cor)})`)}${this.batismo || this.depois ? '' : '<p>As cores abaixo são de graça.</p>'}${cores('bone', 'Boné')}${cores('macacao', 'Macacão')}${cores('camisa', 'Camisa')}${cores('pele', 'Pele')}${cores('cabelo', 'Cabelo')}${this.batismo ? '</div></details>' : ''}
      ${this.hRoupas()}<div class="caixa-chein">${this.recado ? `<p class="recado ${this.recadoBom ? 'bom' : ''}" role="alert">${esc(this.recado)}</p>` : ''}<p class="custo" role="status"></p><button class="forte" data-a="vestir">${this.batismo ? 'Aceitar e abrir a oficina' : this.depois ? 'Abrir a oficina' : 'Confirmar'}</button></div></div></div>`;
  }
  private provador(): void {
    const r = this.rasc!, b = ($('.boneco', this.dlg) as HTMLCanvasElement).getContext('2d')!, l = ($('.letreiro-p', this.dlg) as HTMLCanvasElement).getContext('2d')!, custo = this.batismo ? 0 : estado.custoDe(r);
    b.clearRect(0, 0, 26, 46); b.drawImage(pessoa(mecanicoDe(r), 'baixo', 0), 0, 0);
    l.fillStyle = r.cor; l.fillRect(0, 0, 200, 34); l.fillStyle = '#ffc629'; l.fillRect(0, 0, 200, 2); l.font = '20px "Jersey 10", monospace'; l.textAlign = 'center'; l.textBaseline = 'middle'; l.fillText(r.oficina.toUpperCase(), 100, 18);
    const novas = estado.provando(r), total = custo + novas.reduce((s, k) => s + ROUPAS[k].preco, 0), falta = total - estado.dinheiro, itens = [...novas.map((k) => `${ROUPAS[k].nome} ${reais(ROUPAS[k].preco)}`), ...(custo ? ([['nome', 'Seu nome'], ['oficina', 'Nome da oficina'], ['cor', 'Pintura da oficina']] as const).filter(([k]) => r[k] !== estado.perfil[k]).map(([k, n]) => `${n} ${reais(TAXA[k])}`) : [])];
    $('.custo', this.dlg).textContent = this.batismo ? `Hoje é de graça. Depois, mudar o seu nome custa ${reais(TAXA.nome)} e o da oficina, ${reais(TAXA.oficina)}.` : total ? `${itens.join(' + ')}. O caixa tem ${reais(estado.dinheiro)}${falta > 0 ? `, faltam ${reais(falta)}` : ''}.` : !estado.progresso.perfil ? 'Esta primeira escolha é de graça. Mudar os nomes depois custa dinheiro da oficina.' : 'Nada para pagar.';
    if (!this.depois) $('.caixa-chein .forte', this.dlg).textContent = total ? `Confirmar compra: ${reais(total)}` : 'Confirmar';
  }
  private comCupom = false;
  private hCarrinho(cheio: number, resta: number): string {
    const cup = estado.progresso.cupom ?? 0, total = this.comCupom && cup ? this.carrinho.reduce((s, id) => s + Math.round(item(id)!.price * (1 - cup / 100)), 0) : cheio, t = estado.trabalho, onde: Record<string, string> = { caminho: 'a caminho', porta: 'na porta', cao: 'com o cachorro', maosFechada: 'nas suas mãos', bancada: 'na bancada, falta conferir', testada: 'na bancada, conferida', maos: 'nas suas mãos', instalada: 'instalada' };
    return `<section class="carrinho" aria-label="Carrinho de compras"><h3>Seu carrinho</h3>${this.carrinho.length
      ? `<ul>${this.carrinho.map((id, i) => { const x = item(id)!; return `<li>${this.foto(id)}<span>${esc(x.name)}</span><b>${reais(x.price)}</b><button data-a="tirar:${i}" aria-label="Tirar ${esc(x.name)} do carrinho">Tirar</button></li>`; }).join('')}</ul>${cup ? `<button data-a="cupom" aria-pressed="${this.comCupom}">${this.comCupom ? 'Tirar' : 'Usar'} cupom de ${cup}%</button>` : ''}<p>Total: ${this.comCupom && cup ? `<s>${reais(cheio)}</s> ` : ''}<b>${reais(total)}</b>${t && total > resta ? ' <strong class="passou">Passa do que resta no orçamento da OS.</strong>' : ''}</p><button class="fechar-pedido" data-a="pedido">Fechar pedido</button>`
      : '<p>Vazio por enquanto. Procure a peça, leia a ficha e só então adicione.</p>'}${t?.pecas.length ? `<h3>Já compradas</h3><ul>${t.pecas.map((p) => `<li>${this.foto(p.itemId)}<span>${esc(item(p.itemId)!.name)}<small>${onde[p.local]}</small></span></li>`).join('')}</ul>` : ''}</section>`;
  }
  private hCatalogo(): string {
    const cats = [...new Set(DADOS.catalog.map((i) => i.category))], subs = [...new Set(DADOS.catalog.filter((i) => !this.categoria || i.category === this.categoria).map((i) => i.sub))];
    const pilulas = (a: string, atual: string, l: string[]) => ['', ...l].map((x) => `<button data-a="${a}:${esc(x)}" aria-pressed="${x === atual}">${esc(x || 'todas')}</button>`).join('');
    return `<div class="procura"><label class="so-leitor" for="busca">Buscar peça</label><input id="busca" type="search" autocomplete="off" placeholder="Buscar: buzina, alternador, roda 5x205…" value="${esc(this.busca)}">
      <div class="pilulas" role="group" aria-label="Categoria">${pilulas('cat', this.categoria, cats)}</div>
      <div class="pilulas menores" role="group" aria-label="Tipo de peça">${pilulas('sub', this.sub, subs)}</div>
      <label class="ordenar">Ordenar<select id="ordem">${[['', 'relevância'], ['asc', 'menor preço'], ['desc', 'maior preço']].map(([v, l]) => `<option value="${v}" ${v === this.ordem ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      <section class="vitrine" aria-label="Catálogo de peças"></section>`;
  }
  private hFicha(i: ItemLoja): string {
    const d = (t: string, x: string) => `<div><dt>${t}</dt><dd>${esc(x)}</dd></div>`;
    return `<article class="produto" aria-label="Ficha: ${esc(i.name)}"><button data-a="ficha:">Voltar ao catálogo</button><div class="cabeca">${this.foto(i.id)}<div><small>${esc(i.category)} · ${esc(i.sub)}</small><h3>${esc(i.name)}</h3><b class="preco">${reais(i.price)}</b></div></div>
      <p>${esc(i.desc)}</p><h4>Especificações</h4><ul>${i.specs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><h4>Compatibilidade: confira antes de comprar</h4><dl>${d('Aplicação', i.compat.aplicacao)}${d('Motor', i.compat.motor)}${d('Voltagem', i.compat.voltagem)}${d('Detalhe', i.compat.detalhe)}</dl>
      <p class="lembrete">Seu carro: Fusca 1968, motor 1300 a ar, 12 V, rodas 5x205. A ficha acima combina com ele?</p><button class="comprar" data-a="por:${i.id}">Adicionar ao carrinho · ${reais(i.price)}</button></article>`;
  }
  private listaLoja(): void {
    const v = this.dlg.querySelector('.vitrine'); if (!v) return;
    const n = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = n(this.busca).split(/\s+/).filter(Boolean);
    const l = DADOS.catalog.filter((i) => (!this.categoria || i.category === this.categoria) && (!this.sub || i.sub === this.sub) && q.every((w) => n([i.name, i.category, i.sub, i.desc, ...i.specs, ...Object.values(i.compat)].join(' ')).includes(w)));
    if (this.ordem) l.sort((a, b) => (this.ordem === 'asc' ? a.price - b.price : b.price - a.price));
    v.innerHTML = l.map((i) => `<article>${this.foto(i.id)}<small>${esc(i.category)} · ${esc(i.sub)}</small><h3>${esc(i.name)}</h3><b class="preco">${reais(i.price)}</b><div><button class="ver" data-a="ficha:${i.id}" aria-label="Ver ficha de ${esc(i.name)}">Ver ficha</button><button class="por" data-a="por:${i.id}" aria-label="Adicionar ${esc(i.name)} ao carrinho">+ Carrinho</button></div></article>`).join('') || '<p class="vazio">Nada encontrado. Tente outra palavra ou limpe os filtros. Peça de Fusca tem nome próprio: platinado, dínamo, bucha do varão.</p>';
  }

  // ---------- caderno / ordem de serviço ----------
  private hCaderno(): string {
    const t = estado.trabalho, os = this.abaCaderno === 'os' && t;
    const abas = `<nav class="abas"><button data-a="aba:os" ${os ? 'aria-current="true"' : ''} ${t ? '' : 'disabled'}>Ordem de serviço</button><button data-a="aba:notas" ${os ? '' : 'aria-current="true"'}>Aprendizados</button></nav>`;
    return `${this.topo('Caderno', abas)}<div class="folha" data-rola>${os ? this.hOS() : this.hNotas()}</div>`;
  }
  private hOS(): string {
    const t = estado.trabalho!, o = t.os, nomeE = (e: Estacao) => DADOS.stations.find((s) => s.id === e)!.short;
    const investiga = t.fase === 'investigar', pode = investiga && estado.podeDiagnosticar();
    const cab = `<table class="cab"><tr><th>Cliente</th><td>${esc(o.cliente.nome)}</td><th>Serviço</th><td>${esc(o.titulo)}</td></tr><tr><th>Queixa</th><td colspan="3">${esc(o.sintoma)}</td></tr></table>`;
    if (['chegando', 'relato'].includes(t.fase)) return `${cab}<p>Ouça o cliente antes de abrir o carro.</p>`;
    const testes = `<h3>Testes <small>${t.feitos.length} feitos, mínimo ${o.minTestes}</small></h3><ul class="lista">${o.testes.map((x) => { const f = t.feitos.includes(x.id); return `<li class="${f ? 'ok' : ''}"><div><b>${esc(x.nome)}</b>${f ? `<p>${esc(x.resultado)}</p>` : `<small>${nomeE(x.estacao)} · ${esc(x.ferramenta)}</small>`}</div>${investiga && !f ? `<button data-a="ver:${x.id}">Ir</button>` : ''}</li>`; }).join('')}</ul>`;
    const diag = investiga
      ? `<h3>Qual é a causa?</h3>${this.recado ? `<p class="recado" role="alert">${esc(this.recado)}</p>` : ''}${pode && !pode.ok ? `<p>${esc(pode.texto)}</p>` : `<div class="hipoteses">${o.hipoteses.map((h) => { const d = t.descartadas.includes(h.id); return `<button data-n data-a="diag:${h.id}" ${d ? 'disabled' : ''}>${esc(h.nome)}${d ? '<em>Descartada</em>' : ''}</button>`; }).join('')}</div>`}<button class="discreto" data-a="dica">Pedir uma dica (−3 pontos)</button>`
      : `<h3>Diagnóstico</h3>${this.recado ? `<p class="recado bom">${esc(this.recado)}</p>` : ''}<p class="causa">${esc(o.hipoteses.find((h) => h.certa)!.nome)}</p>${t.aCombinar ? `<h3>Reparo</h3><p>Há mais de um jeito certo de resolver. Explique para ${esc(o.cliente.nome)} antes de comprar a peça.</p><button class="forte" data-n data-a="combinar">Conversar com ${esc(o.cliente.nome)}</button>` : `<h3>Reparo</h3><ol class="lista">${o.passos.map((p, i) => `<li class="${i < t.passo ? 'ok' : i === t.passo && t.fase === 'reparo' ? 'vez' : ''}"><div><b>${esc(p.nome)}</b><small>${nomeE(p.estacao)}${p.pecas.length ? ` · peça: ${p.pecas.map((d) => esc(d.nome)).join(', ')}` : ''}</small></div>${i === t.passo && t.fase === 'reparo' ? `<button data-a="ir:${p.estacao}">Ir</button>` : ''}</li>`).join('')}</ol>`}`;
    return `${cab}${investiga ? testes + diag : diag + testes}<p class="seguranca"><b>Segurança</b> ${esc(o.seguranca)}</p>`;
  }
  private hNotas(): string {
    const P = estado.progresso, ps = (P.provadas ?? []).filter((id) => item(id));
    if (!P.caderno.length && !ps.length) return '<p>Cada serviço entregue vira uma página aqui, com o que conferir no seu Fusca de verdade.</p>';
    // Serviços do mesmo assunto viram uma página só, e o que se repete em todos fica num cartão à parte.
    const paginas = new Map<string, { area: string; titulo: string; pontos: Set<string>; fazer: Set<string>; seguranca: Set<string> }>(), vezes = new Map<string, number>();
    for (const n of P.caderno) {
      const k = n.titulo.indexOf(': '), area = k > 0 ? n.titulo.slice(0, k) : 'Oficina', bruto = (k > 0 ? n.titulo.slice(k + 2) : n.titulo).replace(/^Primeiros cuidados: /, ''), titulo = bruto[0].toUpperCase() + bruto.slice(1);
      const g = paginas.get(n.titulo) ?? { area, titulo, pontos: new Set<string>(), fazer: new Set<string>(), seguranca: new Set<string>() };
      n.pontos.forEach((x) => g.pontos.add(x)); n.checklist.forEach((x) => g.fazer.add(x)); g.seguranca.add(n.seguranca); paginas.set(n.titulo, g);
    }
    for (const g of paginas.values()) for (const x of g.fazer) vezes.set(x, (vezes.get(x) ?? 0) + 1);
    const geral = [...vezes].filter(([, n]) => n > 1).map(([x]) => x), marca = (x: string) => `<label class="check"><input type="checkbox" data-check="${esc(x)}" ${P.checklist[x] ? 'checked' : ''}><span>${esc(x)}</span></label>`;
    const areas = [...new Set([...paginas.values()].map((g) => g.area))];
    const sempre = geral.length ? `<section class="cartao sempre"><h3>Antes de qualquer serviço no seu Fusca</h3>${geral.map(marca).join('')}</section>` : '';
    const notas = areas.map((a) => `<section class="area"><h3>${esc(a)}</h3>${[...paginas.values()].filter((g) => g.area === a).map((g) => {
      const f = [...g.fazer].filter((x) => !geral.includes(x));
      return `<details class="pagina"><summary>${esc(g.titulo)}</summary><div><h4>O que lembrar</h4><ul>${[...g.pontos].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${f.length ? `<h4>Para fazer no seu Fusca</h4>${f.map(marca).join('')}` : ''}<p class="seguranca"><b>Segurança</b> ${[...g.seguranca].map(esc).join(' ')}</p></div></details>`;
    }).join('')}</section>`).join('');
    const testes = ps.length ? `<section class="area"><h3>Como testar cada peça</h3>${ps.map((id) => `<details class="pagina"><summary>${esc(item(id)!.name)}</summary><div><ol class="provas">${provasDe(id).map((e) => `<li><p><b>${NOME_FERRAMENTA[e.f]}.</b> ${esc(e.faz)}</p><p class="bom"><b>Boa</b> ${esc(e.bom)}</p><p class="ruim"><b>Ruim</b> ${esc(e.ruim)}</p></li>`).join('')}</ol></div></details>`).join('')}</section>` : '';
    return `<p>${P.caderno.length} ${P.caderno.length === 1 ? 'serviço anotado' : 'serviços anotados'} e ${ps.length} ${ps.length === 1 ? 'peça testada' : 'peças testadas'} na bancada. Toque num título para abrir.</p>${sempre}${notas}${testes}`;
  }

  // ---------- quadro, resultado, menu ----------
  /** Missão escolhida para rejogar com outro cliente no box: espera a confirmação. */
  private troca = '';
  private hQuadro(): string {
    const p = estado.progresso, t = estado.trabalho, prox = estado.proximaCampanha(), atos = [...new Set(DADOS.campaign.map((m) => m.act))], pode = !!t && !['chegando', 'saindo'].includes(t.fase);
    return `${this.topo('Quadro de missões')}<div class="folha" data-rola>
      ${t ? `<div class="cartao destaque"><h3>${esc(t.os.titulo)}</h3><p>Cliente: ${esc(t.os.cliente.nome)}. ${esc(t.os.sintoma)}</p><p>Termine esta OS para chamar outro cliente, ou rejogue um serviço já feito na lista.</p>${pode ? (this.troca === 'atual' ? '<p><b>Recomeçar do zero? O que já foi feito neste carro se perde.</b></p><button class="forte" data-a="recomecar:sim">Sim, recomeçar</button><button data-a="trocar:">Não</button>' : '<button data-a="trocar:atual">Recomeçar este serviço</button>') : ''}</div>` : `<div class="cartao destaque">${prox ? `<h3>${esc(prox.title)}</h3><p>${esc(prox.clientName)}. ${esc(prox.concept)}.</p><button class="forte" autofocus data-a="campanha:${prox.id}">Chamar cliente</button>` : '<h3>Campanha completa</h3><p>Os 48 serviços foram entregues.</p>'}<button data-a="avulsa">Missão aleatória</button></div>`}
      ${estado.buscar ? `<div class="cartao destaque"><h3>Socorro: ${esc(estado.buscar.cliente.nome)}</h3><p>${esc(estado.buscar.sintoma)} Está na rua. Entre no guincho, na garagem.</p></div>` : ''}${estado.espera.length ? `<div class="cartao destaque"><h3>Na garagem: ${estado.espera.length} de ${estado.vagas} ${estado.vagas === 1 ? 'vaga' : 'vagas'}</h3>${estado.espera.map((o) => `<p><b>${esc(o.cliente.nome)}</b>, ${estado.emPe(o.id) ? 'em pé' : 'no sofá'}${['', ', impaciente', ', bravo com a demora'][estado.humor(o)]}. ${esc(o.sintoma)}</p>${t ? '' : `<button data-a="fila:${o.id}">Chamar para o box</button>`}`).join('')}</div>` : ''}
      ${this.hEspeciais()}${this.hCorrerias()}<button class="atalho-meu" data-a="meu"><b>Meu Fusca</b><small>Os defeitos do seu carro de verdade, com treino e anotações</small></button>
      <details class="treinos"><summary>Treino livre <small>sem cliente, sem nota</small></summary><ul class="lista">${(Object.keys(REPAROS) as IdReparo[]).map((id) => `<li><div><b>${esc(REPAROS[id].treino)}</b><small>${REPAROS[id].gestos.length} passos com a mão</small></div><button data-a="treinar:${id}">Treinar</button></li>`).join('')}</ul></details>
      ${atos.map((a) => { const ms = DADOS.campaign.filter((m) => m.act === a), f = ms.filter((m) => p.campanha.includes(m.id)).length; return `<details ${ms.includes(prox!) ? 'open' : ''}><summary>${esc(a)} <small>${f}/${ms.length}</small></summary><ul class="lista">${ms.map((m) => { const lib = estado.liberada(m), ok = p.campanha.includes(m.id); return `<li class="${ok ? 'ok' : lib ? 'vez' : 'trancada'}"><div><b>${esc(m.title)}</b><small>${this.troca === m.id ? `Dispensar ${esc(t?.os.cliente.nome ?? '')} e perder o serviço em andamento?` : esc(m.concept)}</small></div>${ok ? estrelas(p.estrelas[m.id] ?? 1) : ''}${lib && !t ? `<button data-a="campanha:${m.id}">${ok ? 'Rejogar' : 'Chamar'}</button>` : ok && pode ? (this.troca === m.id ? `<button class="forte" data-a="campanha:${m.id}">Sim</button><button data-a="trocar:">Não</button>` : `<button data-a="trocar:${m.id}">Rejogar</button>`) : lib ? '' : '<small>Trancada</small>'}</li>`; }).join('')}</ul></details>`; }).join('')}</div>`;
  }
  private hResultado(): string {
    const r = this.res!, o = r.os, n = nivel(estado.progresso.xp), camp = DADOS.campaign.find((m) => m.id === o.campanhaId);
    const prox = estado.proximaCampanha(), falta = r.semRelogio && r.nota >= 90 ? `Nota ${r.nota}: 3 estrelas. No primeiro carro o tempo não conta. Do próximo em diante, ele aparece no alto da tela.` : r.estrelas === 3 ? `Nota ${r.nota} e serviço em ${r.tempo} min (meta: ${r.meta} min): 3 estrelas.` : r.nota >= 90 ? `A nota foi ótima, ${r.nota}. Ficou em 2 estrelas pelo tempo: levou ${r.tempo} min e a terceira pedia até ${r.meta} min. Vá direto aos testes ligados ao sintoma e corra entre os lugares.` : r.estrelas === 2 ? `Foram 2 estrelas porque a nota ficou em ${r.nota}. Com 90 ou mais, dentro do tempo, são 3.` : `Foi 1 estrela porque a nota ficou em ${r.nota}. Com 70 são 2 e com 90 são 3.`;
    return `<div class="folha resultado" data-rola><div class="carimbo">Entregue</div><p class="concluida">Missão concluída</p><h2>${esc(o.titulo)}</h2>${estrelas(r.estrelas)}
      <section class="analise"><h3>Como saiu a nota</h3><p>${falta}</p><table><tr><td>Serviço completo</td><td>100</td></tr>${r.descontos.map((d) => `<tr><td>${esc(d.motivo)}<small>${esc(d.dica)}</small></td><td>−${d.pontos}</td></tr>`).join('')}<tr class="soma"><td>${r.descontos.length ? 'Nota final' : 'Nenhum ponto perdido'}</td><td>${r.nota}</td></tr></table></section>
      <p>${esc(o.sucesso)}</p>
      <dl class="contas"><dt>XP</dt><dd>+${r.xp}</dd><dt>Peças</dt><dd>${reais(r.gasto)}</dd><dt>Sobrou da OS</dt><dd>${reais(r.lucro)}</dd>${r.nome ? `<dt>${r.nome > 0 ? 'Fama no Foto68' : 'Avaliações ruins no site'}</dt><dd>${r.nome > 0 ? '+' : '−'}${reais(Math.abs(r.nome))}</dd>` : ''}<dt>Guardado na oficina</dt><dd>${reais(r.guardou ?? 0)}</dd>${r.semRelogio ? '' : `<dt>Tempo</dt><dd>${r.tempo} de ${o.prazo} min</dd>`}</dl>
      ${r.sujo && !o.meu ? `<p class="recado">O chão estava ${r.sujo === 2 ? 'imundo' : 'sujo'} e isso tirou ${r.sujo === 2 ? 'duas estrelas' : 'uma estrela'} da avaliação no site. O rodo fica ao lado do quadro.</p>` : ''}${r.espera ? `<p class="recado">${esc(o.cliente.nome)} esperou demais${r.espera === 'emPe' ? ', e uma parte em pé' : ''}. Isso tirou uma estrela da avaliação no site.</p>` : ''}${o.campanhaId && !prox ? '<p class="recado bom"><b>Você zerou a campanha!</b> A oficina continua aberta: missões aleatórias, chamados por telefone e a vizinhança da praça não acabam.</p>' : ''}${r.subiuNivel ? `<p class="recado bom">Você subiu para o nível ${n.n}: ${n.nome}.</p>` : ''}${camp?.boss ? `<p class="recado bom">${esc(camp.boss.title)}. ${esc(camp.boss.rewardText)}</p>` : ''}
      <h3>O que fica deste serviço</h3><ul>${o.caderno.pontos.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
      <footer class="rodape">${prox ? '<button class="forte" autofocus data-n data-a="avancar">Próxima missão</button>' : ''}<button data-n data-a="livre">Modo livre</button><button data-n data-a="avulsa">Missão aleatória</button><button data-n data-a="refazer">Reiniciar missão</button><button data-n data-a="titulo">Menu inicial</button></footer>`;
  }
  private hMenu(): string {
    const t = estado.trabalho, liga = estado.progresso.som, n = nivel(estado.progresso.xp), ficha = (a: string, ic: Icone, nome: string, sub: string) => `<button class="ficha-m" data-a="${a}" data-ic="${ic}"><span><b>${nome}</b><small>${sub}</small></span></button>`;
    const prontos = Object.values(estado.meuFusca().lista), med = estado.progresso.conquistas?.length ?? 0;
    return `${this.topo('Pausa')}<div class="menu" data-rola>
      <p class="agora"><b>${esc(clima.nome)}</b><span>Nível ${n.n}</span><span>Caixa ${reais(estado.dinheiro)}</span></p>
      <button class="forte volta-jogo" autofocus data-a="fechar"><b>Voltar ao jogo</b><small>${esc(estado.objetivo())}</small></button>
      <div class="fichas-m">${ficha('caderno', 'caderno', 'Caderno', 'O que você já aprendeu')}${ficha('quadro', 'quadro', 'Missões', `${estado.progresso.campanha.length} de ${DADOS.campaign.length} da campanha`)}${ficha('meu', 'fusca', 'Meu Fusca', `${prontos.filter((k) => k.resolvido).length} de ${prontos.length} resolvidos`)}${ficha('conquistas', 'trofeu', 'Conquistas', `${med} de ${Object.keys(CONQUISTAS).length}`)}${ficha('amigos', 'coracao', 'Amizades', 'Quem gosta de você')}${ficha('bolsa', 'bolsa', 'Mochila', `${Object.values(estado.progresso.bolsa ?? {}).reduce((a, b) => a + b, 0) || 'Nenhum'} ${Object.values(estado.progresso.bolsa ?? {}).reduce((a, b) => a + b, 0) > 1 ? 'presentes' : 'presente'}`)}</div>
      <div class="atalhos-m"><button data-a="controles" data-ic="teclas"><span>Controles</span></button><button data-a="som" data-ic="${liga ? 'som' : 'mudo'}" aria-pressed="${liga}"><span>Som ${liga ? 'ligado' : 'desligado'}</span></button><button data-a="titulo" data-ic="casa"><span>Tela inicial</span></button></div>
      <div class="perigo-m">${t && !['chegando', 'saindo'].includes(t.fase) ? '<button class="discreto" data-a="desistir">Dispensar este cliente</button>' : ''}<button class="discreto" data-a="save">Recomeçar o jogo</button></div></div>`;
  }
  private hSave(): string {
    const p = estado.progresso, a = estado.anterior(), resumo = (x: typeof p) => `nível ${nivel(x.xp).n}, ${x.xp} XP, ${x.campanha.length} de ${DADOS.campaign.length} missões da campanha`;
    return `<header class="topo"><h2>Recomeçar o jogo</h2><button class="fecha" autofocus data-a="menu">Voltar</button></header><div class="menu">
      ${this.recado ? `<p class="recado" role="alert">${esc(this.recado)}</p>` : ''}
      <p>Seu jogo agora: ${resumo(p)}.</p><p>Recomeçar zera XP, estrelas, campanha e caderno${estado.trabalho ? ', e encerra a OS aberta' : ''}. Uma cópia fica guardada aqui, para você poder voltar atrás.</p>
      ${this.troca === 'zerar' ? '<p><b>Tem certeza?</b></p><button data-a="zerar">Sim, começar do zero</button><button class="forte" data-a="trocar:">Não, manter meu jogo</button>' : '<button data-a="trocar:zerar">Começar do zero</button>'}
      ${a ? `<p>Jogo guardado: ${resumo(a)}.</p><button data-a="restaurar">Voltar para o jogo guardado</button>` : ''}</div>`;
  }
  private hControles(): string {
    const grupos: [string, [string[], string][]][] = [
      ['Na oficina', [[['W', 'A', 'S', 'D'], 'Andar (ou as setas)'], [['Shift'], 'Correr. Gasta fôlego'], [['C'], 'Agachar e andar sem barulho. Ctrl também serve'], [['E'], 'Usar o que está perto'], [['Q'], 'Caderno'], [['M'], 'Quadro de missões'], [['B'], 'Mochila'], [['F'], 'Abrir o celular'], [['Tab'], 'Ver o objetivo inteiro'], [['Esc'], 'Pausar ou voltar']]],
      ['Olhando o Fusca', [[['C'], 'Girar a chave'], [['Espaço'], 'Acelerar (segure)'], [['←', '→'], 'Seta'], [['↑', '↓'], 'Lanterna e farol'], [['L'], 'Limpador'], [['X'], 'Pisca-alerta'], [['B'], 'Buzina'], [['G'], 'Borrifador'], [['T'], 'Tampa da frente']]],
      ['Conversas e escolhas', [[['Espaço'], 'Continuar'], [['1', '9'], 'Escolher uma opção']]],
      ['Mouse ou toque', [[[], 'Clique no chão para andar até lá.'], [[], 'Clique numa peça para examinar.'], [[], 'Na bancada, arraste a ferramenta até a peça.'], [[], 'No celular, use o direcional e o botão de ação.']]],
    ];
    return `<header class="topo"><h2>Controles</h2><button class="fecha" autofocus data-a="menu">Voltar</button></header><div class="controles-corpo" data-rola>${grupos.map(([nome, l]) => `<section><h3>${nome}</h3><ul>${l.map(([ks, v]) => `<li>${ks.length ? `<span class="tecs">${ks.map((k) => `<kbd>${k}</kbd>`).join(ks[0] === '1' ? ' a ' : '')}</span>` : ''}<span>${v}</span></li>`).join('')}</ul></section>`).join('')}
      <details class="creditos"><summary>Créditos dos sons</summary><p>Som do motor: gravação de um Fusca 1984 por Dušan Oblak, Museu Técnico da Eslovênia, projeto Work With Sounds (CC BY 4.0), cortada e nivelada para o jogo. Os outros sons gravados são de domínio público (CC0).</p></details></div>`;
  }

  // ---------- ações ----------
  private acao(a: string, v: string): void {
    if (this.travado && !this.tela) return;
    const T = estado.trabalho;
    this.recadoBom = false;
    switch (a) {
      case 'tampa': carro.tampa = !carro.tampa; som.tampa(carro.tampa); this.dizer(carro.tampa ? 'Tampa aberta: estepe na frente, tanque com o bocal atrás e o fluido de freio ao lado. O motor fica lá na traseira.' : 'Tampa fechada.'); $('[data-a="tampa:"]', this.dlg)?.setAttribute('aria-pressed', String(carro.tampa)); return;
      case 'roda': { this.mao = null; const de = Object.keys(NOME_RODA).indexOf(this.roda), para = Object.keys(NOME_RODA).indexOf(v); if (de === para) return; this.roda = v as Qual; this.peca = ''; this.visor = null; som.clique(); this.obs = `${NOME_RODA[this.roda][1]}: ${TEXTO_RODA[this.estadoDaRoda()]}`; this.pintar(); $('.desenho', this.dlg).classList.add(para > de ? 'vem-dir' : 'vem-esq'); return; }
      case 'medir': {
        const psi = estado.medirPneu(this.roda), alvo = alvoPsi(this.roda); som.ar(0.35); this.recado = '';
        const x = T!.fase === 'investigar' ? T!.os.testes.find((k) => rodasDoTeste(k).length && !T!.feitos.includes(k.id) && !estado.faltaMedir(k).length) : undefined;
        this.obs = `${NOME_RODA[this.roda][1]}: ${psi} psi. ${psi < alvo - 1 ? 'Abaixo do alvo.' : psi > alvo + 1 ? 'Acima do alvo.' : 'No alvo.'}`;
        this.visor = { titulo: NOME_RODA[this.roda][1], texto: '', leitura: { value: psi, unit: 'psi', decimals: 0 }, de: 0, esperado: `Alvo com pneu frio: ${alvo} psi`, ok: Math.abs(psi - alvo) <= 1 };
        if (x && estado.testar(x.id).ok) { this.peca = 'pneu'; x.chave ? som.pista() : som.ferramenta(); }
        this.pintar(); return;
      }
      case 'calibrar': {
        const de = estado.pneus().psi[this.roda], r = estado.calibrarPneu(this.roda), alvo = alvoPsi(this.roda);
        if (!r.ok) { this.recado = r.texto; som.erro(); this.pintar(); return; }
        som.ar(0.8); this.recado = ''; this.obs = r.texto; this.peca = 'pneu';
        if (!estado.faltaCalibrar(estado.passoAtual()!).length) { this.acao('passo', ''); return; }
        this.visor = { titulo: NOME_RODA[this.roda][1], texto: '', leitura: { value: alvo, unit: 'psi', decimals: 0 }, de, esperado: `Alvo com pneu frio: ${alvo} psi`, ok: true };
        this.pintar(); return;
      }
      case 'borrifador': som.clique(); this.borrifador = !this.borrifador; this.obs = this.borrifador ? 'Borrifador na mão. Clique no para-brisa para molhar.' : ''; this.pintar(); return;
      case 'pular': this.pular(); return;
      case 'agir': this.aoInteragir(); return;
      case 'falar': this.avancarFala(); return;
      case 'virar': this.verso = !this.verso; if (this.verso) estado.fato('versoFoto'); som.papel(); this.pintar(); return;
      case 'fechar': som.clique(); this.fechar(); return;
      case 'zé': this.loja(); return;
      case 'conquistas': this.abrir('conquistas'); return;
      case 'abac': this.abaC = v; som.clique(); this.pintar(); return;
      case 'golpe': { const r = estado.responder(v === 'clicar'); this.recado = r.texto; this.recadoBom = r.ok; r.ok ? som.certo() : som.erro(); this.pintar(); return; }
      case 'meu': this.meu = ''; this.abrir('meu'); return;
      case 'fone': if (!v) this.abrirFone(); else this.fone.acao(v); return;
      case 'ircopa': this.recado = ''; som.clique(); if (this.tela === 'celular') this.fone.acao('copa'); else this.acao('web', 'copa'); return;
      case 'inscrever': { const r = estado.inscreverCopa(); this.recado = r.texto; this.recadoBom = true; som.certo(); this.pintar(); return; }
      case 'abacopa': this.abaCopa = v as AbaCopa; this.recado = ''; som.clique(); this.pintar(); return;
      case 'par': this.andarPar(v); return;
      case 'fotopar': { const c = $('.cena-t', this.dlg) as HTMLCanvasElement, k = Math.max(1, Math.round(1200 / c.width)), t = document.createElement('canvas'); t.width = c.width * k; t.height = c.height * k; const g = t.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, t.width, t.height); this.completarHq = null; this.fone.revelar(t, () => this.abrir('adois')); return; }
      case 'correria': this.fechar(); this.aoCorreria(v as CorreriaId); return;
      case 'especial': this.especial(v as EspecialId); return;
      case 'responde': this.responde(Number(v)); return;
      case 'segue': this.passoRoteiro(); return;
      case 'roupa': { const k = v as RoupaId, g = ROUPAS[k].vaga, tira = this.rasc!.veste?.[g] === k; this.rasc!.veste = { ...this.rasc!.veste, [g]: tira ? undefined : k }; this.recado = ''; som.clique(); this.pintar(); $(`[data-a="roupa:${k}"]`, this.dlg)?.focus({ preventScroll: true }); return; }
      case 'treinocopa': { const [id, papel] = v.split(':'); this.correr(id as ProvaId, papel as Papel, true); return; }
      case 'correr': { const [id, papel] = v.split(':'); this.correr(id as ProvaId, papel as Papel); return; }
      case 'passear': { const r = estado.passear(v as PasseioId); r.ok ? (som.caixa(), this.fechar()) : som.erro(); this.aviso(r.texto); return; }
      case 'visual': this.rv = { ...estado.visual }; this.recado = ''; som.clique(); this.abrir('visual'); return;
      case 'amigos': case 'bolsa': this.recado = ''; som.clique(); this.abrir(a); return;
      case 'vis': { const [k, x] = v.split(':'), V = this.rv!; if (k === 'plot') { V.plot = x as PlotId; V.cor = PLOTAGENS[V.plot].cor ?? V.cor; } else if (k === 'teto') V.teto = x as TetoId; else V[k as 'cor' | 'cor2'] = x; this.recado = ''; som.clique(); this.pintar(); return; }
      case 'pintar': { const r = estado.pintar(this.rv!); this.recado = r.texto; this.recadoBom = r.ok; r.ok ? som.dinheiro() : som.erro(); this.pintar(); return; }
      case 'item': this.naMao = v; this.recado = ''; som.clique(); this.pintar(); return;
      case 'presente': { const r = estado.usarPresente(v as PresenteId); this.recadoBom = r.ok; if (r.ok) { som.certo(); this.aoPresente(v as PresenteId); this.fechar(); this.aviso(r.texto); } else { this.recado = r.texto; som.erro(); this.pintar(); } return; }
      case 'cupom': this.comCupom = !this.comCupom; som.clique(); this.pintar(); return;
      case 'resolvi': { const k = estado.meuFusca().lista[v]; k.resolvido = !k.resolvido; this.meu = v; estado.mudou(); k.resolvido ? som.certo() : som.clique(); this.pintar(); return; }
      case 'treinarmeu': if (T) return; this.fechar(); estado.treinarMeuFusca(v); return;
      case 'editarfoto': this.editando = !this.editando; this.recado = ''; som.clique(); this.pintar(); if (this.editando) $('#arroba', this.dlg).focus(); return;
      case 'salvarfoto': { const r = estado.mudarFoto68(($('#arroba', this.dlg) as HTMLInputElement).value, ($('#bio', this.dlg) as HTMLInputElement).value); this.recado = r.texto; this.recadoBom = r.ok; if (r.ok) this.editando = false; r.ok ? som.certo() : som.erro(); this.pintar(); return; }
      case 'curtir': this.recado = ''; estado.curtir(v); som.clique(); this.pintar(); return;
      case 'comentar': { const i = this.dlg.querySelector<HTMLInputElement>(`[data-coment="${CSS.escape(v)}"]`)!; if (estado.comentarPost(v, i.value)) { this.recado = ''; som.clique(); this.pintar(); } else i.focus(); return; }
      case 'postar': { const r = estado.publicar(this.dlg.querySelector<HTMLInputElement>('#legenda')?.value); this.recado = r.texto; this.recadoBom = r.ok; r.ok ? som.certo() : som.erro(); this.pintar(); return; }
      case 'web': this.aPe = false; this.editando = false; this.pagina = v as Interface['pagina']; this.recado = ''; som.clique(); this.abrir('web'); $('.guias-pc [aria-current]', this.dlg).focus(); return;
      case 'melhoria': { const r = estado.comprarMelhoria(v as MelhoriaId, this.aPe ? 0 : FRETE); this.recado = r.texto; this.recadoBom = r.ok; r.ok ? som.dinheiro() : som.erro(); this.pintar(); return; }
      case 'pet': { const r = estado.comprarPet(v as PetId, this.aPe ? 0 : FRETE); this.recado = r.texto; this.recadoBom = r.ok; r.ok ? som.dinheiro() : som.erro(); this.pintar(); return; }
      case 'cao': {
        const diz = (t: string, ok: boolean) => { this.recado = t; this.recadoBom = ok; ok ? som.certo() : som.erro(); this.pintar(); };
        if (v === 'fica') { const c = estado.progresso.cao!; c.fica = !c.fica; estado.mudou(); som.clique(); this.fechar(); this.aviso(c.fica ? `${estado.nomeCao} foi para o canto.` : `${estado.nomeCao} vem com você.`); return; }
        if (v === 'farejar') { diz(estado.farejar(), true); return; } const r = v === 'nome' ? estado.batizarCao(($('#nome-cao', this.dlg) as HTMLInputElement).value) : estado.cuidar(v as Cuidado); diz(r.texto, r.ok); return;
      }
      case 'perfil': this.peloPC = true; this.depois = null; som.clique(); this.personalizar(); return;
      case 'cor': { const [k, c] = v.split(':'); this.rasc![k as keyof typeof CORES] = c ?? ''; som.clique(); this.pintar(); return; }
      case 'vestir': { const r = estado.vestir(this.batismo ? { ...this.rasc!, nome: this.rasc!.nome.trim() || PERFIL.nome, oficina: this.rasc!.oficina.trim() || PERFIL.oficina } : this.rasc!, this.batismo), d = this.depois; if (!r.ok) { this.recado = r.texto; this.recadoBom = false; som.erro(); this.pintar(); return; } som.certo(); if (this.tela === 'celular') { this.rasc = { ...estado.perfil }; this.recado = r.texto; this.recadoBom = true; this.pintar(); return; } this.depois = null; if (this.batismo) { this.batismo = false; this.fechar(); } if (d) d(); else { this.fechar(); this.aviso(r.texto); } return; }
      case 'menu': this.abrir('menu'); return;
      case 'save': this.troca = ''; this.recado = ''; this.abrir('save'); return;
      case 'zerar': case 'restaurar':
        if (!(a === 'zerar' ? estado.zerar() : estado.restaurar())) { this.troca = ''; this.recado = 'O navegador não deixou gravar. Nada foi apagado.'; som.erro(); this.pintar(); return; }
        sessionStorage.removeItem('jogando'); sessionStorage.removeItem('sujo'); location.reload(); return;
      case 'titulo': estado.lido(); this.titulo(); return;
      case 'controles': this.abrir('controles'); return;
      case 'quadro': this.quadro(); return;
      case 'caderno': this.caderno(); return;
      case 'som': estado.progresso.som = !estado.progresso.som; if (!estado.progresso.som) som.motor(false); estado.mudou(); som.clique(); this.pintar(); return;
      case 'comecar': this.contarHistoria(() => { this.fechar(); estado.comecarHistoria(); estado.iniciarCampanha(DADOS.campaign[0]); }); return;
      case 'historia': this.contarHistoria(() => this.titulo()); return;
      case 'hq': { if (this.completarHq) { this.completarHq(); return; } const [q, i] = this.hq; som.clique(); if (i + 1 < HISTORIA[q].falas.length) { this.hq = [q, i + 1]; this.trocarFala(); } else if (q + 1 < HISTORIA.length) { this.hq = [q + 1, 0]; this.pintar(); } else this.depoisHq(); return; }
      case 'pularhq': this.depoisHq(); return;
      case 'entrar': this.apresentar(() => this.fechar()); return;
      case 'campanha': { const m = DADOS.campaign.find((x) => x.id === v)!; if (this.novato && v === DADOS.campaign[0].id) { this.acao('comecar', ''); return; } this.apresentar(() => { this.fechar(); if (T) estado.desistir(); estado.iniciarCampanha(m); }); return; }
      case 'trocar': this.troca = v; som.clique(); this.pintar(); return;
      case 'recomecar': { const o = T!.os.inicio ?? T!.os; this.fechar(); estado.desistir(); estado.iniciar({ ...o }); return; }
      case 'livre': this.apresentar(() => { this.fechar(); this.aviso('Sem pressa: ande pela oficina, pela garagem e pela praça. Quando quiser serviço, use o quadro.'); }); return;
      case 'fila': this.fechar(); estado.chamarFila(v || undefined); return;
      case 'avulsa': this.apresentar(() => { this.fechar(); estado.iniciarAvulsa(); }); return;
      case 'desistir': this.fechar(); estado.desistir(); this.aviso('Cliente dispensado. O box está livre.'); return;
      case 'aba': this.abaCaderno = v as 'os' | 'notas'; this.pintar(); return;
      case 'ficha': { const volta = this.ficha; this.ficha = v; this.recado = ''; som.clique(); this.pintar(); if (v) $('.site', this.dlg).scrollTop = 0; ($(v ? '.produto button' : `[data-a="ficha:${volta}"]`, this.dlg) as HTMLElement | null)?.focus(); return; }
      case 'cat': this.recado = ''; this.categoria = v; this.sub = ''; som.clique(); this.pintar(); return;
      case 'sub': this.recado = ''; this.sub = v; som.clique(); this.pintar(); return;
      case 'carrinho': this.recado = ''; this.verCarrinho = !this.verCarrinho; som.clique(); this.pintar(); if (this.verCarrinho) $('.site', this.dlg).scrollTop = 0; return;
      case 'por': this.carrinho.push(v); this.recado = `${item(v)!.name} no carrinho.`; this.recadoBom = true; som.clique(); this.pintar(); return;
      case 'tirar': this.carrinho.splice(Number(v), 1); this.recado = ''; som.clique(); this.pintar(); return;
      case 'pedido': {
        const n = this.carrinho.length; let r = { ok: false, texto: '' };
        const d = this.comCupom ? estado.progresso.cupom ?? 0 : 0; for (const id of this.carrinho) { r = estado.comprar(id, d); if (!r.ok) break; }
        this.recadoBom = r.ok; this.recado = r.ok && n > 1 ? `Pedido fechado: ${n} peças a caminho. A caixa chega na porta.` : r.texto;
        if (r.ok && d) { delete estado.progresso.cupom; this.comCupom = false; estado.mudou(); }
        if (r.ok) { som.dinheiro(); this.carrinho = []; this.verCarrinho = false; this.ficha = ''; } else som.erro();
        this.pintar(); $('.site', this.dlg).scrollTop = 0; return;
      }
      case 'ver': { const x = T!.os.testes.find((k) => k.id === v)!; som.clique(); this.recado = ''; this.estacao(x.estacao); if (this.tela === 'estacao') { this.peca = x.peca; this.pintar(); } return; }
      case 'ir': som.clique(); this.recado = ''; if (T) this.estacao(v as Estacao); return;
      case 'cmd': { const [q, x] = v.split(':'); this.comando(q, x); return; }
      case 'peca': som.clique(); this.mao = null;
        // Clicar de novo na alavanca ou no botão já mexe nele.
        if (this.peca === v) {
          const c = carro.comandos;
          if (v === 'chaveSeta') this.comando('seta', c.seta === 'off' ? 'esq' : c.seta === 'esq' ? 'dir' : 'off');
          if (v === 'chaveLimpador') this.comando('limpador', String((c.limpador + 1) % 3));
          if (v === 'alertaBtn') this.comando('alerta', c.alerta ? '0' : '1');
        }
        if (v === 'tanque' && !carro.tampa) { carro.tampa = true; som.tampa(true); }
        this.peca = v; this.recado = ''; this.visor = this.visorDe(v); this.puxou = 0; if (v === 'varetaOleo') this.puxarVareta(); this.pintar(); return;
      case 'chave': {
        const antes = T!.chave, r = estado.girarChave(v as EstadoChave);
        this.recado = r.ok ? '' : r.texto; som.chave();
        if (v === 'running') natural.girou(this.est);
        if (v === 'running' && antes !== 'running') { if (r.ok) som.arranque(true); else if (r.texto.startsWith('Tec')) som.tec(); else som.arranque(false); }
        this.pintar(); return;
      }
      case 'ferramenta': { const x = T!.os.testes.find((k) => k.id === v)!, r = estado.podeTestar(x); if (!r.ok) { this.recado = r.texto; this.recadoBom = false; som.erro(); this.pintar(); return; } this.pegarFerramenta(x); return; }
      case 'naRua': { const x = T!.os.testes.find((k) => k.id === v)!, r = estado.podeTestar(x); if (!r.ok) { this.recado = r.texto; this.recadoBom = false; som.erro(); this.pintar(); return; } const { est, peca } = this; this.fechar(); this.volta(() => { this.est = est; this.peca = peca; this.visor = null; this.recado = ''; if (!estado.trabalho) return; this.abrir('estacao'); this.acao('testar', v); }, x); return; }
      case 'mostrar': this.mao?.mesa.demonstrar(); return;
      case 'largar': this.mao = null; som.clique(); this.pintar(); return;
      case 'testar': {
        const x = T!.os.testes.find((k) => k.id === v)!, r = estado.testar(v);
        if (!r.ok) { this.mao = null; this.recado = r.texto; this.recadoBom = false; som.erro(); } else { this.recado = ''; this.visor = this.visorTeste(x, 0); x.chave ? som.pista() : som.ferramenta(); if (this.encena(this.perigo(x.peca, false) ?? cenaDoTeste(x))) return; }
        this.pintar(); return;
      }
      case 'ferr': this.rep!.usar(v as Ferr); som.clique(); this.dlg.querySelectorAll('.bandeja button').forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.a === `ferr:${v}`))); return;
      case 'demo': this.rep!.demonstrar(); this.dlg.querySelectorAll('.bandeja button').forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.a === `ferr:${this.rep!.ferr}`))); return;
      case 'treinar': this.reparar(v as IdReparo, true); return;
      case 'instalou': this.rep = null; this.tela = 'estacao'; this.dlg.className = 'estacao'; this.acao('passo', 'feito'); return;
      case 'passo': {
        if (!estado.passoAtual()) return; // toque atrasado: o passo já foi feito
        const mao = v === 'feito' ? null : reparoDo(estado.passoAtual()!), pode = mao ? estado.podePasso() : null;
        if (mao && pode!.ok) { this.reparar(mao, false); return; }
        const p = estado.passoAtual()!, r = estado.executarPasso();
        if (!r.ok) { this.recado = r.texto; this.visor = null; som.erro(); this.pintar(); return; }
        som.ferramenta(); this.recado = '';
        this.visor = { titulo: p.leituraTexto ?? `Feito: ${p.nome}`, texto: '', leitura: p.leitura, de: p.leituraDe ?? 0, esperado: p.esperado, ok: true, vivo: acompanha(p.leitura, p.requer) };
        const n = estado.passoAtual();
        this.peca = n?.estacao === this.est ? n.peca : ''; this.puxou = 0;
        if (this.encena(this.perigo(p.peca, true) ?? cenaDoPasso(p))) return;
        this.pintar(); return;
      }
      case 'final': {
        const trava = estado.travaDoTeste(), pronto = () => { const r = estado.testeFinal(), n = estado.trabalho!.os; som.certo(); this.aviso(r.texto); if (n.inicio && estado.trabalho!.fase === 'investigar') this.conversa(n.cliente, ['> O primeiro defeito acabou. Mas o teste mostrou outra coisa.', n.sintoma, '> Vou investigar esse também, do começo.']); };
        if (trava) { this.recado = trava.texto; som.erro(); this.pintar(); return; }
        this.fechar(); if (temVolta(T!.os)) this.aoTestarNaRua(pronto); else pronto();
        return;
      }
      case 'prova': {
        som.clique(); this.recado = ''; this.visor = null;
        if (!v) { this.prova = null; this.pintar(); return; }
        const uid = Number(v), p = T!.pecas.find((x) => x.uid === uid)!;
        if (p.quebrada) { estado.abrirQuebrada(uid); som.vidro(); this.pintar(); $('.quebrada .forte', this.dlg)?.focus(); return; }
        // Peça que não serve nem chega ao teste: a etiqueta já entrega.
        if (!estado.serve(uid)) { this.recado = estado.conferir(uid).texto; som.erro(); this.pintar(); $('[data-rola]', this.dlg).scrollTop = 0; return; }
        const es = provasDe(p.itemId), acabou = p.local !== 'testada' && (p.reprovada || (p.etapa ?? 0) >= es.length), i = p.local === 'testada' ? 0 : p.reprovada ? ondePega(es) : Math.min(p.etapa ?? 0, es.length - 1);
        som.caixa(); this.modo = 'off'; this.prova = { uid, i, feito: acabou, boa: !p.reprovada, mesa: this.novaMesa(uid, i) };
        if (acabou) { this.prova.mesa.feito = true; this.prova.mesa.boa = this.prova.boa; this.leituraDaProva(); }
        this.pintar(); $('.prova .forte', this.dlg)?.focus(); return;
      }
      case 'descartar': { const r = estado.jogarFora(Number(v)); this.recado = r.texto; this.recadoBom = false; som.caixa(); this.pintar(); return; }
      case 'provar': this.prova!.mesa.demonstrar(); return;
      case 'proxima': { const pr = this.prova!; pr.i++; pr.feito = false; pr.boa = true; pr.mesa = this.novaMesa(pr.uid, pr.i); this.visor = null; som.clique(); this.pintar(); $('.prova .forte', this.dlg)?.focus(); return; }
      case 'guardar': { const r = estado.conferir(this.prova!.uid); this.prova = null; this.visor = null; this.recado = r.texto; this.recadoBom = r.ok; r.ok ? som.certo() : som.erro(); this.pintar(); $('[data-rola]', this.dlg).scrollTop = 0; return; }
      case 'avancar': { const m = estado.proximaCampanha(); this.fechar(); if (m) estado.iniciarCampanha(m); return; }
      case 'refazer': { const o = this.res!.os; this.fechar(); estado.refazer(o); return; }
      case 'pegar': estado.mover('testada', 'maos'); som.caixa(); this.fechar(); this.aviso('Peça nas mãos. Leve até o Fusca.'); return;
      case 'diag': { const r = estado.diagnosticar(v); this.recado = r.texto; r.ok ? som.certo() : som.erro(); this.pintar(); $('[data-rola]', this.dlg).scrollTop = r.ok ? 0 : $('[data-rola]', this.dlg).scrollTop; return; }
      case 'combinar': this.fechar(); this.combinar(); return;
      case 'dica': this.recado = estado.dica(); this.pintar(); return;
    }
  }
  private visorTeste(x: Teste, de?: number) { return { titulo: x.leituraTexto, texto: '', leitura: x.leitura, de, pontas: x.pontas, esperado: x.esperado, ok: !x.chave, vivo: acompanha(x.leitura, x.requer) }; }
  private visorDe(peca: string) {
    const t = estado.trabalho, x = t?.os.testes.find((k) => k.peca === peca && t.feitos.includes(k.id));
    return x ? this.visorTeste(x, x.leitura?.value) : null;
  }
}
export const ui = new Interface();
