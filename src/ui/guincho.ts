import { desenharFusca, FUSCA } from '../art/fusca';
import { guincho as desenhoGuincho } from '../art/melhorias';
import { Pincel } from '../art/pincel';
import { pessoa, usaVestido } from '../art/personagens';
import { som } from '../core/som';
import { CORES_RUA } from '../art/transito';
import type { OrdemServico } from '../missions/types';
import { cenario, TILE } from './volta';

// Viagem do guincho: dirigir até o cliente, prender o carro na ordem certa e voltar com ele na lança.
export interface Viagem { trancos: number; pulou: boolean }
const W = 480, H = 180, GX = 170, CARRO_X = GX - 154, IDA = 2900, VOLTA = 2100, KM = 3;
type Tipo = 'buraco' | 'lombada' | 'bici' | 'carro';
interface Coisa { t: Tipo; x: number; faixa: 0 | 1; v: number; im?: HTMLCanvasElement; bateu?: boolean; avisou?: boolean }
type Etapa = 'sinal' | 'volante' | 'cinta' | 'ergue' | 'corrente';
export const ETAPAS: { id: Etapa; nome: string; cedo: string; ok: string }[] = [
  { id: 'sinal', nome: 'Ligar o giroflex e conferir o triângulo', cedo: '', ok: 'Todo mundo na rua já viu vocês. Triângulo no lugar: na rua de verdade, pelo menos 30 metros atrás do carro.' },
  { id: 'volante', nome: 'Pôr em ponto morto e prender o volante reto', cedo: 'Primeiro a sinalização. Ninguém trabalha na rua sem ser visto.', ok: 'As rodas da frente vão rodar no chão. Com o volante solto, o carro sairia de lado.' },
  { id: 'cinta', nome: 'Encaixar a lança e passar a cinta nas rodas de trás', cedo: 'Antes de prender, deixe o volante reto e o câmbio em ponto morto.', ok: 'No Fusca, motor e tração ficam atrás. É esse lado que sobe.' },
  { id: 'ergue', nome: 'Erguer a traseira devagar', cedo: 'Sem a cinta nas rodas, o carro escorrega da lança.', ok: 'Subiu reto e sem encostar o escapamento no chão.' },
  { id: 'corrente', nome: 'Pôr a corrente de segurança e recolher o triângulo', cedo: 'Esse é o último passo, com o carro já erguido e pronto para sair.', ok: 'Corrente presa. Se a cinta soltar, ela segura.' },
];
const bici = (): HTMLCanvasElement => { const p = new Pincel(50, 58).anel('#2b252b', 10, 46, 9, 2.4).anel('#2b252b', 40, 46, 9, 2.4).linha('#c2272d', 2.4, [10, 46], [20, 32], [36, 32], [40, 46]).linha('#c2272d', 2.4, [20, 32], [25, 46], [36, 32]).linha('#5c5a63', 2, [36, 32], [35, 25], [41, 24]); p.ret('#b58a5a', 1, 24, 15, 10, 1).ret('#8a6236', 1, 28, 15, 1); return p.imagem(espelha(corta(pessoa({ camisa: '#5fbf80', calca: '#4b4850', pele: '#a96b43', cabelo: '#2b2118', bone: '#ffc629' }, 'lado', 0), 34)), 11, -2).pronto(); };
const corta = (c: HTMLCanvasElement, h: number) => { const k = document.createElement('canvas'); k.width = c.width; k.height = h; k.getContext('2d')!.drawImage(c, 0, 0); return k; };
const espelha = (c: HTMLCanvasElement) => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const g = k.getContext('2d')!; g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return k; };
export const HTML_GUINCHO = `<div class="volta viagem"><canvas width="${W}" height="${H}" role="img" aria-label="Guincho na rua"></canvas><div class="legenda"><b class="kmh"></b><p role="status"></p><b class="trancos"></b></div><div class="comandos-g"></div></div>`;

export function rodarGuincho(dlg: HTMLElement, os: OrdemServico, fim: (v: Viagem) => void, calmo = false): () => void {
  const tela = dlg.querySelector('canvas')!, g = tela.getContext('2d')!, [kmh, trancosEl] = ['.kmh', '.trancos'].map((s) => dlg.querySelector<HTMLElement>(s)!), txt = dlg.querySelector<HTMLElement>('.legenda p')!, botoes = dlg.querySelector<HTMLElement>('.comandos-g')!;
  const { longe, perto } = cenario(), cam = desenhoGuincho(), carro = desenharFusca({ cor: os.cliente.corCarro }), c = os.cliente, dono = pessoa({ camisa: c.camisa, calca: c.calca, pele: c.pele, cabelo: c.cabelo, vestido: usaVestido(c.nome) }, 'baixo', 0), imBici = bici();
  g.imageSmoothingEnabled = false;
  let fase: 'ida' | 'chega' | 'prende' | 'volta' = 'ida', pos = 0, v = 0, alvo: 0 | 1 = 0, faixa = 0, trancos = 0, pulo = 0, etapa = 0, ergueu = 0, t = 0, rel = 0, vivo = true, antes = performance.now(), proximo = 4, castigo = 0, de = 0, dito = '', prontoEm = 0;
  const pe = { acelera: false, freia: false };
  let mundo: Coisa[] = [];
  const diz = (s: string) => { if (s !== dito) txt.textContent = dito = s; };
  const espalhar = (x0: number, x1: number) => {
    const tipos: Tipo[] = fase === 'ida' ? ['buraco', 'lombada', 'bici', 'buraco', 'lombada'] : ['buraco', 'lombada', 'buraco'], passo = (x1 - x0) / tipos.length;
    mundo = tipos.map((k, i): Coisa => ({ t: k, x: x0 + passo * (i + 0.2 + Math.random() * 0.4), faixa: k === 'buraco' && i === 3 && Math.random() < 0.4 ? 1 : 0, v: k === 'bici' ? 45 : 0, im: k === 'bici' ? imBici : undefined }));
  };
  const tranco = (s: string) => { trancos++; pulo = 1; som.amassou(); diz(s); castigo = 1.6; trancosEl.textContent = `Trancos: ${trancos}`; };
  const acaba = (pulou: boolean) => { if (!vivo) return; vivo = false; window.removeEventListener('keydown', tecla, true); window.removeEventListener('keyup', solta, true); window.removeEventListener('blur', largar); som.acelerar(false); som.motor(false); fim({ trancos, pulou }); };
  // --- Comandos ---
  const largar = () => { pe.acelera = pe.freia = false; };
  const trocar = (f: 0 | 1) => { if (fase === 'ida' || fase === 'volta') alvo = f; };
  const passo = (id: Etapa) => {
    if (fase !== 'prende' || etapa >= ETAPAS.length) return;
    const i = ETAPAS.findIndex((x) => x.id === id), certo = ETAPAS[etapa]; if (i < etapa) return;
    if (i !== etapa) { som.erro(); diz(id === 'corrente' ? ETAPAS[4].cedo : ETAPAS[i].cedo); return; }
    etapa++; if (id === 'sinal') som.rele(true); else if (id === 'ergue') som.ar(0.9); else som.ferramenta();
    diz(certo.ok); const b = botoes.querySelector<HTMLButtonElement>(`[data-g="${id}"]`)!; b.disabled = true; b.classList.add('feito'); botoes.querySelector<HTMLButtonElement>('[data-g]:not(:disabled)')?.focus();
    if (etapa === ETAPAS.length) { prontoEm = rel; som.certo(); botoes.innerHTML = '<button class="forte" data-g="voltar">Voltar para a oficina</button>'; botoes.querySelector('button')!.focus(); }
  };
  const voltar = () => { if (calmo) { acaba(true); return; } fase = 'volta'; pos = 0; v = 0; alvo = 0; espalhar(500, VOLTA - 100); proximo = 5; dirigir(); diz(`${c.nome} vai na cabine com você. Com o carro na lança, qualquer tranco pesa em dobro.`); castigo = 3; som.motor(true); };
  const dirigir = () => { botoes.innerHTML = '<button data-g="faixa">Trocar de faixa</button><button data-g="freia">Frear</button><button data-g="acelera">Acelerar</button><button class="pula" data-g="pular">Pular viagem</button>'; };
  const prender = () => { fase = 'prende'; v = 0; kmh.textContent = 'Parado'; som.acelerar(false); const l = [...ETAPAS].sort(() => Math.random() - 0.5); botoes.innerHTML = l.map((x) => `<button data-n data-g="${x.id}">${x.nome}</button>`).join(''); diz(`Este é o carro de ${c.nome}. Em que ordem se prende um Fusca no guincho?`); botoes.querySelector('button')!.focus(); };
  botoes.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest<HTMLElement>('[data-g]')?.dataset.g; if (!a) return; if (a === 'faixa') trocar(alvo ? 0 : 1); else if (a === 'pular') { if (fase === 'ida') { trancos = 0; mundo = []; pos = IDA; faixa = 1; pulouIda = true; prender(); } else acaba(true); } else if (a === 'voltar') voltar(); else if (ETAPAS.some((x) => x.id === a)) passo(a as Etapa); });
  let pulouIda = calmo;
  botoes.addEventListener('pointerdown', (e) => { const a = (e.target as HTMLElement).closest<HTMLElement>('[data-g]')?.dataset.g; if (a === 'freia' || a === 'acelera') { pe[a] = true; const s = () => { pe[a] = false; window.removeEventListener('pointerup', s); window.removeEventListener('pointercancel', s); }; window.addEventListener('pointerup', s); window.addEventListener('pointercancel', s); } });
  const tecla = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (fase !== 'ida' && fase !== 'volta')) return;
    const m: Record<string, () => void> = { ArrowUp: () => trocar(1), KeyW: () => trocar(1), ArrowDown: () => trocar(0), KeyS: () => trocar(0), ArrowRight: () => { pe.acelera = true; }, KeyD: () => { pe.acelera = true; }, ArrowLeft: () => { pe.freia = true; }, KeyA: () => { pe.freia = true; } };
    if (m[e.code]) { e.preventDefault(); m[e.code](); }
  };
  const solta = (e: KeyboardEvent) => { if (['ArrowRight', 'KeyD'].includes(e.code)) pe.acelera = false; if (['ArrowLeft', 'KeyA'].includes(e.code)) pe.freia = false; };
  window.addEventListener('keydown', tecla, true); window.addEventListener('keyup', solta, true); window.addEventListener('blur', largar);
  // --- Desenho ---
  const yDe = (f: number) => 165 - f * 25, sombra = (x: number, y: number, w: number) => { g.globalAlpha = 0.3; g.fillStyle = '#1d1519'; g.beginPath(); g.ellipse(x, y, w, 4, 0, 0, 7); g.fill(); g.globalAlpha = 1; };
  const desenhar = () => {
    const mod = (a: number) => ((a % TILE) + TILE) % TILE;
    for (const [k, q] of [[longe, 0.25], [perto, 1]] as const) { const o = Math.round(mod(pos * q)); g.drawImage(k, -o, 0); if (o > TILE - W) g.drawImage(k, TILE - o, 0); }
    for (const k of mundo) {
      const x = Math.round(k.x - pos); if (x < -200 || x > W + 60) continue; const y = yDe(k.faixa);
      if (k.t === 'buraco') { g.fillStyle = '#2b252b'; g.beginPath(); g.ellipse(x, y - 1, 15, 5, 0, 0, 7); g.fill(); g.fillStyle = '#17120f'; g.beginPath(); g.ellipse(x + 1, y, 10, 3, 0, 0, 7); g.fill(); }
      if (k.t === 'lombada') for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#1d1519' : '#ffc629'; g.fillRect(x - 6, 119 + i * 8, 13, 8); }
    }
    const eu = { y: yDe(faixa) - Math.sin(Math.min(1, pulo) * Math.PI) * 6, z: yDe(faixa) }, noChao = (k: Coisa) => k.t === 'carro' || k.t === 'bici';
    const camadas: { z: number; f: () => void }[] = mundo.filter((k) => noChao(k) && k.x - pos > -200 && k.x - pos < W + 60).map((k) => ({ z: yDe(k.faixa), f: () => { const x = Math.round(k.x - pos), im = k.im!; sombra(x + im.width / 2, yDe(k.faixa), im.width / 2 - 4); g.drawImage(im, x, Math.round(yDe(k.faixa) - im.height + (k.t === 'carro' ? FUSCA.h - FUSCA.chao : 2))); } }));
    // O Fusca do cliente: parado na rua, na lança ou já andando com o guincho
    if (fase !== 'ida' || pos > IDA - 700) {
      const preso = fase === 'volta', x = preso ? CARRO_X : Math.round(IDA + CARRO_X - pos), y = preso ? eu.y : yDe(1), a = -0.085 * (preso ? 1 : ergueu);
      camadas.push({ z: (preso ? eu.z : yDe(1)) - 0.1, f: () => {
        sombra(x + FUSCA.w / 2, y, 74); g.save(); g.translate(x + FUSCA.rodaFrente, y); g.rotate(a); g.drawImage(carro, -FUSCA.rodaFrente, -FUSCA.chao); if (preso || etapa > 2) { g.strokeStyle = '#e8821e'; g.lineWidth = 3; g.beginPath(); g.arc(FUSCA.rodaTraseira - FUSCA.rodaFrente, -10, 11, 3.4, 6.1); g.stroke(); } g.restore();
        if (preso || etapa > 4) { g.strokeStyle = '#c3c8cc'; g.lineWidth = 1.5; g.setLineDash([3, 2]); g.beginPath(); g.moveTo(x + 148, y - 22); g.quadraticCurveTo(x + 160, y - 12, x + 172, y - 20); g.stroke(); g.setLineDash([]); }
      } });
      if (!preso) { const px = x + 296; camadas.push({ z: 112, f: () => { if (etapa < ETAPAS.length || rel - prontoEm < 0.8) g.drawImage(dono, px, 114 - dono.height); } }); if (etapa < 5) camadas.push({ z: yDe(1) - 0.2, f: () => { const tx = x + 342; g.fillStyle = '#c2272d'; g.beginPath(); g.moveTo(tx, yDe(1)); g.lineTo(tx + 9, yDe(1) - 16); g.lineTo(tx + 18, yDe(1)); g.fill(); g.fillStyle = '#4b4850'; g.beginPath(); g.moveTo(tx + 5, yDe(1) - 3); g.lineTo(tx + 9, yDe(1) - 10); g.lineTo(tx + 13, yDe(1) - 3); g.fill(); } }); }
    }
    camadas.push({ z: eu.z, f: () => { const y = Math.round(eu.y); sombra(GX + 58, eu.z, 56); g.drawImage(cam, GX, y - cam.height + 2); if (fase === 'volta' || etapa > 0) { const p = Math.floor(rel * 5) % 2; g.globalAlpha = p ? 0.55 : 0.2; g.fillStyle = '#ffb347'; g.beginPath(); g.arc(GX + 86, y - 55, p ? 15 : 9, 0, 7); g.fill(); g.globalAlpha = 1; } } });
    camadas.sort((a, b) => a.z - b.z).forEach((k) => k.f());
    // Aviso de quem vem na contramão e ainda não apareceu
    if (mundo.some((k) => k.t === 'carro' && k.x - pos > W && k.x - pos < W + 330) && Math.floor(rel * 6) % 2) { g.fillStyle = '#1d1519'; g.fillRect(W - 24, 120, 18, 22); g.fillStyle = '#ffc629'; g.fillRect(W - 22, 122, 14, 18); g.fillStyle = '#1d1519'; g.fillRect(W - 16, 125, 3, 8); g.fillRect(W - 16, 135, 3, 3); }
  };
  // --- Física ---
  const andar = (dt: number) => {
    const carregado = fase === 'volta', cruza = carregado ? 34 : 42, ate = pe.freia ? 10 : pe.acelera ? (carregado ? 46 : 62) : cruza; som.acelerar(pe.acelera);
    v += Math.sign(ate - v) * Math.min(Math.abs(ate - v), dt * (v > ate ? (pe.freia ? 60 : 24) : 22)); faixa += Math.sign(alvo - faixa) * Math.min(Math.abs(alvo - faixa), dt * 3.2);
    pos += v * KM * dt; const frente = pos + GX + 112, tras = pos + (carregado ? CARRO_X : GX), na = (f: number) => Math.abs(faixa - f) < 0.5;
    if ((proximo -= dt) <= 0) { proximo = 4.5 + Math.random() * 3; const fimDe = fase === 'ida' ? IDA - 900 : VOLTA - 300; if (pos < fimDe) mundo.push({ t: 'carro', x: pos + W + 320, faixa: 1, v: -70, im: desenharFusca({ cor: CORES_RUA[Math.floor(Math.random() * CORES_RUA.length)] }) }); }
    for (const k of mundo) {
      k.x += k.v * dt; const larg = k.im?.width ?? 0;
      if (k.t === 'buraco' && !k.bateu && na(k.faixa) && k.x < frente - 14 && k.x > frente - 34) { k.bateu = true; tranco('Buraco! Dá para desviar trocando de faixa, se não vier ninguém.'); }
      if (k.t === 'lombada' && !k.bateu && k.x < frente - 14) { k.bateu = true; if (v > 24) tranco('Lombada rápido demais. Freie antes de chegar nela.'); else pulo = 0.6; }
      if (k.t === 'bici' && na(0) && k.x + larg > tras && k.x < frente + 10) { v = Math.min(v, k.v / KM); if (k.x < frente && k.x > frente - 40) k.x = frente; if (castigo <= 0) diz('Tem uma bicicleta na frente. Ultrapasse pela outra faixa quando estiver livre.'); }
      if (k.t === 'carro' && !k.bateu && faixa > 0.35 && k.x < frente + 6 && k.x + larg > tras) { k.bateu = true; k.v = 0; k.x = Math.max(k.x, frente + 6); alvo = 0; v = 4; som.buzinaRua(); som.pneu(0.5); tranco('Freada em cima! Só passe para a outra faixa quando não vier ninguém.'); window.setTimeout(() => { k.v = -70; }, 900); }
    }
    pulo = Math.max(0, pulo - dt * 2.6); if ((castigo -= dt) <= 0) { const longeAinda = Math.max(0, Math.round(((fase === 'ida' ? IDA : VOLTA) - pos) / 100) * 10); if (!mundo.some((k) => k.t === 'bici' && k.x < frente + 12 && k.x > frente - 60)) diz(fase === 'ida' ? `Faltam ${longeAinda} metros até ${c.nome}. Desvie dos buracos e freie nas lombadas.` : `Faltam ${longeAinda} metros para a oficina. Vá com calma.`); }
    kmh.textContent = `${Math.round(v)} km/h`;
    if (fase === 'ida' && pos > IDA - 330) { fase = 'chega'; t = 0; de = pos; alvo = 0; mundo = mundo.filter((k) => k.t === 'buraco' || k.t === 'lombada' ? k.x < pos + 100 : k.t === 'carro' && k.x < pos); diz('Chegou! Agora passe pelo carro e encoste de ré, com a lança virada para a traseira do Fusca.'); botoes.innerHTML = ''; som.acelerar(false); }
    if (fase === 'volta' && pos > VOLTA) acaba(pulouIda);
  };
  const chegar = (dt: number) => {
    t += dt; const s = (a: number) => { const k = Math.max(0, Math.min(1, a)); return k * k * (3 - 2 * k); }, p0 = pos;
    pos = t < 3.4 ? de + (IDA + 46 - de) * s(t / 3) : IDA + 46 - 46 * s((t - 4.4) / 1.2); faixa = t < 3.2 ? Math.max(0, faixa - dt * 3) : s((t - 3.2) / 1); kmh.textContent = `${Math.round(Math.abs(pos - p0) / dt / KM)} km/h`;
    if (t > 5.8) { pos = IDA; faixa = 1; prender(); }
  };
  const quadro = (n: number) => {
    if (!vivo) return; if (!tela.isConnected) { acaba(true); return; }
    const dt = Math.min(0.05, Math.max(0.001, (n - antes) / 1000)); antes = n; rel += dt;
    if (fase === 'ida' || fase === 'volta') andar(dt); else if (fase === 'chega') chegar(dt); else if (etapa > 3) ergueu = Math.min(1, ergueu + dt);
    if (vivo) { desenhar(); requestAnimationFrame(quadro); }
  };
  trancosEl.textContent = 'Trancos: 0'; som.motor(true);
  if (calmo) { pos = IDA; faixa = 1; prender(); } else { espalhar(620, IDA - 500); dirigir(); diz(`${c.nome} está esperando. Troque de faixa para desviar e freie nas lombadas.`); castigo = 3; }
  requestAnimationFrame(quadro);
  return () => acaba(true);
}
