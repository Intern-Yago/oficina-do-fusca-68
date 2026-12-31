// Joga todas as missões pelas regras reais (src/core/estado.ts), sem navegador.
// Uso: npm test
import { build } from 'esbuild';
import assert from 'node:assert/strict';

const memoria = new Map();
globalThis.localStorage = { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, v) };
const { outputFiles } = await build({
  stdin: { contents: `export * from './src/core/estado'; export * as pet from './src/data/pet'; export * as mem from './src/data/memorias'; export * as apr from './src/data/aprendiz'; export { cenaMolhado } from './src/core/cenas'; export * as espera from './src/core/espera'; export { AMOR } from './src/data/prosas'; export { FRAGEIS } from './src/data/frageis'; export * as afin from './src/data/afinidade'; export * as vid from './src/data/vidas'; export * as copa from './src/data/corrida'; export * as cor from './src/data/correrias'; export * as cel from './src/data/celular'; export * as rom from './src/data/romance'; export { osEspecial } from './src/missions/gerador'; export * as esp from './src/data/especiais'; export { ROUPAS } from './src/data/roupas'; export { PLOTAGENS, TETOS, PINTURA } from './src/data/plotagens'; import * as suj from './src/core/sujeira'; import { avaliar } from './src/data/melhorias'; export const sujeira = { ...suj, avaliar }; export { ESCOLHAS } from './src/data/escolhas'; export * from './src/missions/gerador'; export * from './src/data'; export * from './src/data/provas'; export { reacoes } from './src/core/comandos'; export * from './src/core/multimetro'; export * from './src/data/falas'; export * from './src/data/papo'; export * from './src/data/reparos'; export * as damas from './src/core/damas'; export * as carga from './src/core/carga'; export * as truco from './src/core/truco'; export * from './src/data/praca'; export { PROSA, RIVAIS, NA_FESTA } from './src/data/prosas'; export { PASSEIOS, PLACAS } from './src/data/passeios'; export * from './src/data/golpes'; export * from './src/data/conquistas'; export { clima, escuroEm } from './src/core/clima';`, resolveDir: new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'), loader: 'ts' },
  bundle: true, write: false, format: 'esm', logLevel: 'error',
});
const { mem, apr, pet, cel, rom, cor, osEspecial, esp, ROUPAS, copa, vid, afin, PLOTAGENS, TETOS, PINTURA, FRAGEIS, cenaMolhado, espera, AMOR, PROSA, RIVAIS, NA_FESTA, PASSEIOS, PLACAS, sujeira, ESCOLHAS, estado, gerarOS, osDaCampanha, DADOS, PECAS, item, FALAS_QUEIXA, FALAS_CAMPANHA, PROVAS, reacoes, escalas, medir, MODOS, PAPO_PESSOA, proximoPapo, REPAROS, reparoDo, damas, truco, carga, SECUNDARIAS, PEDIDO_SEC, MENSAGENS, CONQUISTAS, ABAS, alvoDe, clima, escuroEm } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);

const ligar = (r) => { if (r !== 'any') { const x = estado.girarChave(r); assert(x.ok, `chave ${r}: ${x.texto}`); } };
function jogar(os, nome, caminho, parte2) {
  try {
    if (!parte2) estado.iniciar(os);
    const t = () => estado.trabalho;
    for (const p of [...os.testes, ...os.passos]) assert.equal(PECAS[p.peca]?.estacao, p.estacao, `peça ${p.peca} fora da estação ${p.estacao}`);
    assert.equal(new Set(os.testes.map((x) => x.id)).size, os.testes.length, 'teste repetido');
    assert.equal(os.hipoteses.filter((h) => h.certa).length, 1, 'uma hipótese certa');
    assert(os.hipoteses.length >= 2, 'hipóteses de menos');
    assert(!/undefined|NaN|\[object/.test(JSON.stringify(os)), 'texto quebrado');
    estado.fase('investigar');
    assert(!estado.diagnosticar(os.hipoteses.find((h) => h.certa).id).ok, 'diagnóstico sem prova deveria travar');
    assert(!estado.comprar(DADOS.catalog[0].id).ok, 'compra sem diagnóstico deveria travar');
    for (const x of os.testes) { ligar(x.requer); const rodas = estado.faltaMedir(x); if (rodas.length) assert(!estado.testar(x.id).ok, `mediu sem passar nas rodas: ${x.nome}`);
      for (const q of rodas) estado.medirPneu(q);
      const r = estado.testar(x.id); assert(r.ok, `teste ${x.nome}: ${r.texto}`); }
    const errada = os.hipoteses.find((h) => !h.certa);
    assert(!estado.diagnosticar(errada.id).ok);
    assert(estado.diagnosticar(os.hipoteses.find((h) => h.certa).id).ok);
    if (t().aCombinar) {
      const c = estado.caminhos(); assert(c.opcoes.length > 1); assert.equal(c.opcoes[0].causa, os.hipoteses.find((h) => h.certa).id, 'a primeira opção é a do diagnóstico');
      assert(!estado.comprar(DADOS.catalog[0].id).ok, 'compra antes de combinar'); assert.equal(t().pecas.length, 0); assert.equal(estado.passoAtual(), undefined); assert(/^Converse com/.test(estado.objetivo()));
      const o = c.opcoes.find((x) => x.causa === caminho) ?? c.opcoes[0]; estado.combinar(o.causa); os = t().os; assert.equal(os.orcamento, o.preco); assert(!estado.caminhos());
      if (o.troca) assert(!JSON.stringify(os.passos).includes(o.troca[0]) && JSON.stringify(os.passos).includes(o.troca[1]), 'sobrou a medida da outra roda');
    } else assert(!caminho, 'faltou combinar');
    const pedidas = estado.pecasDaOS();
    if (pedidas.length) {
      const fora = DADOS.catalog.find((i) => !pedidas.some((p) => p.aceitos.includes(i.id)));
      estado.comprar(fora.id); estado.mover('caminho', 'porta'); estado.mover('porta', 'maosFechada'); estado.mover('maosFechada', 'bancada');
      const r = estado.conferir(t().pecas[0].uid);
      assert(!r.ok && r.texto.includes('não libera esta OS') && r.texto.includes(pedidas[0].nome), `aviso de peça errada: ${r.texto}`);
      assert.equal(estado.faltando().length, pedidas.length);
      for (const p of pedidas) assert(estado.comprar(p.itemId).ok);
      assert.equal(estado.faltando().length, 0, 'peça certa não reconhecida');
      for (let v = 0; v < 3 && t().pecas.some((p) => p.local !== 'testada'); v++) {
        estado.mover('caminho', 'porta'); estado.mover('porta', 'maosFechada'); estado.mover('maosFechada', 'bancada');
        for (const p of t().pecas.filter((x) => x.local === 'bancada').map((x) => x.uid)) {
          assert(!estado.conferir(p).ok, 'peça passou sem teste de bancada');
          const pc = t().pecas.find((x) => x.uid === p), es = PROVAS[pc.itemId];
          assert(es?.length, `sem teste de bancada: ${pc.itemId}`);
          for (let k = 0; k < es.length && estado.provar(p); k++);
          estado.conferir(p);
        }
      }
      estado.mover('testada', 'maos');
      assert(os.orcamento >= pedidas.reduce((s, p) => s + item(p.itemId).price, 0), 'orçamento não paga as peças');
    }
    // O defeito some do carro quando a peça está no lugar, antes do teste final e nunca antes da peça.
    const ruim = JSON.stringify(reacoes(os, false)) !== JSON.stringify(reacoes(os, true)), ultima = os.passos.reduce((u, p, i) => (p.pecas.length ? i : u), -1);
    os.passos.forEach((p, i) => {
      assert(estado.objetivo()); assert(!(p.pecas.length && p.requer !== 'off'), `instala com a chave ligada: ${p.nome}`);
      if (i <= ultima) assert(!estado.curado(), `curado antes da peça: ${p.nome}`);
      if (p.requer === 'contato' || p.requer === 'running') { if (i > ultima) assert(estado.curado(), `testa com defeito: ${p.nome}`); assert(!estado.semBateria()); }
      ligar(p.requer);
      const rodas = estado.faltaCalibrar(p); if (rodas.length) assert(!estado.executarPasso().ok, `calibrou sem passar nas rodas: ${p.nome}`);
      for (const q of rodas) assert(estado.calibrarPneu(q).ok);
      const r = estado.executarPasso(); assert(r.ok, `passo ${p.nome}: ${r.texto}`);
    });
    if (ruim) assert(estado.curado());
    assert.equal(t().fase, 'testeFinal');
    const orcado = t().os.orcamento; assert(estado.testeFinal().ok, 'teste final travado');
    if (os.segundo) {
      const n = t().os; assert.equal(t().fase, 'investigar'); assert.equal(n.cliente.nome, os.cliente.nome); assert.equal(n.orcamento, orcado); assert(!n.segundo && n.inicio.segundo); assert.equal(t().feitos.length, 0); assert(!estado.curado());
      return jogar(n, `${nome} (segundo defeito)`, undefined, true);
    }
    const r = estado.entregar();
    assert(r.nota > 0 && r.nota <= 100 && r.xp > 0); assert(r.meta <= os.prazo && r.tempo <= r.meta + 60, 'meta de tempo impossível');
    estado.desistir();
  } catch (e) { throw new Error(`${nome}: ${e.message}`); }
}
// Falas: toda queixa e missão tem conversa própria, sem repetir o texto da ficha.
const fichas = new Set([...DADOS.complaints, ...DADOS.crafted].map((q) => q.symptom)), vistas = new Set();
const conferirFalas = (ids, falas) => {
  assert.deepEqual(Object.keys(falas).sort(), [...ids].sort(), 'falas faltando ou sobrando');
  for (const [id, f] of Object.entries(falas)) for (const x of [...f.conversa, f.espera, f.tchau]) {
    assert(!fichas.has(x), `${id}: cliente lendo a ficha`); assert(!vistas.has(x), `${id}: fala repetida "${x}"`); vistas.add(x);
    assert(x.length <= 180, `${id}: fala longa (${x.length}) "${x}"`); assert(!/\p{Extended_Pictographic}/u.test(x), `${id}: emoji`);
  }
};
conferirFalas(DADOS.complaints.map((q) => q.id), FALAS_QUEIXA);
conferirFalas(DADOS.campaign.map((m) => m.id), FALAS_CAMPANHA);
// Multímetro: cada teste tem escala que serve; as outras não aprovam e explicam o porquê.
for (const [id, es] of Object.entries(PROVAS)) for (const e of es.filter((x) => x.f === 'multimetro')) for (const m of MODOS) {
  const r = medir(e, true, m); assert.equal(r.ok, escalas(e).includes(m), `${id}: escala ${m}`); assert(r.ok || r.aviso, `${id}: escala ${m} sem aviso`);
  if (!r.ok && m !== 'off') assert.match(r.aviso, /^Escala errada\. Coloque em /, `${id}: escala ${m} não corrige`);
  if (e.v?.un === 'V' && !/diodo/.test(e.faz) && ['ohm', 'k', 'bip', 'a'].includes(m)) assert.match(r.aviso, /Coloque em V/, `${id}: tensão em ${m}`);
  if (m === 'bip' && !/\bbip\b|diodo/i.test(e.faz)) assert(!r.ok && /^Escala errada\. Coloque em/.test(r.aviso), `${id}: bip aceito onde o passo não pede: ${e.faz}`);
}
let n = 0; const erros = [];
const tenta = (f, nome) => { n++; try { jogar(f(), nome); } catch (e) { erros.push(e.message); } };
for (const q of DADOS.complaints) for (const c of q.causes) for (const d of ['facil', 'media', 'dificil', 'especialista']) tenta(() => gerarOS({ queixaId: q.id, causaId: c.id, dificuldade: d }), `${q.id}/${c.id}/${d}`);
for (const m of DADOS.campaign) { if (estado.proximaCampanha()?.id !== m.id) erros.push(`ordem da campanha em ${m.id}`); tenta(() => osDaCampanha(m), m.id); }
assert.equal(estado.proximaCampanha(), undefined, 'campanha não terminou');
console.log(`${n - erros.length}/${n} missões jogadas até a entrega.`);
if (erros.length) { console.error([...new Set(erros)].slice(0, 25).join('\n')); process.exit(1); }

// Conversa de espera: todo cliente tem histórias próprias e não repete antes de esgotar.
for (const nome of DADOS.clientNames) {
  assert.ok(PAPO_PESSOA[nome]?.length >= 4, `sem papo: ${nome}`);
  const vistos = [], m = { nome, espera: 'recado', vistos, demorou: false, sujo: false, ligado: false };
  assert.equal(proximoPapo(m)[0], 'recado'); vistos.push('recado');
  for (let i = 0; i < 12; i++) { const p = proximoPapo(m); assert.ok(!vistos.includes(p[0]), `repetiu: ${p[0]}`); vistos.push(p[0]); }
}
// Reparo com a mão: faixas possíveis e ligação com os passos certos.
for (const r of Object.values(REPAROS)) for (const g of r.gestos) {
  if (g.t === 'gira' && g.zona) assert.ok(g.zona[0] < g.zona[1] && g.zona[1] < 1 && g.estourou);
  if (g.t === 'enche') assert.ok(g.zona[0] < g.zona[1] && g.zona[1] < 1); if (g.t === 'calco') assert.ok(g.inicio !== g.certo); assert.ok(g.faz && g.porque);
  if (g.t === 'folga') assert.ok(g.min < g.max && (g.inicio < g.min || g.inicio > g.max));
}
const ligados = {};
for (const q of DADOS.complaints) for (const c of q.causes) for (const p of gerarOS({ queixaId: q.id, causaId: c.id, dificuldade: 'facil' }).passos) { const r = reparoDo(p); if (r) (ligados[r] ??= new Set()).add(p.nome); }
for (const m of DADOS.campaign) for (const p of osDaCampanha(m).passos) { const r = reparoDo(p); if (r) (ligados[r] ??= new Set()).add(p.nome); }
for (const id of Object.keys(REPAROS)) assert.ok(ligados[id]?.size, `reparo sem missão: ${id}`);
console.log(Object.entries(ligados).map(([k, v]) => `${k}: ${[...v].join(' | ')}`).join('\n'));

// Dinheiro, compras e personalização.
{
  const zera = (d, concluidas = 0) => { estado.trabalho = null; Object.assign(estado.progresso, { dinheiro: d, itens: [], perfil: undefined, avaliacoes: [], concluidas }); };
  const nova = () => gerarOS({ queixaId: 'calibragem-pneus', dificuldade: 'facil' });
  zera(100); assert.equal(estado.comprarMelhoria('tv').ok, false); assert.equal(estado.dinheiro, 100);
  zera(1200); assert.equal(estado.comprarMelhoria('tv').ok, true); assert.equal(estado.dinheiro, 300); assert.equal(estado.comprarMelhoria('tv').ok, false); assert.equal(estado.dinheiro, 300);
  const os = nova(); estado.iniciar(os); assert.equal(estado.trabalho.os.prazo, Math.round(os.prazo * 1.25));
  estado.refazer(estado.trabalho.os); assert.equal(estado.trabalho.os.prazo, Math.round(os.prazo * 1.25), 'paciência não acumula ao refazer');
  zera(100); const p = { ...estado.perfil, nome: 'Zeca', cor: '#2e7d6b' }; assert.equal(estado.vestir(p).ok, true); assert.equal(estado.dinheiro, 100, 'primeira escolha é grátis');
  assert.equal(estado.vestir({ ...p, cor: '#9c3b31' }).ok, false, 'pintar custa 300'); assert.equal(estado.vestir({ ...p, nome: '  ' }).ok, false);
  zera(0, 10); for (let i = 0; i < 1500; i++) { estado.iniciarAvulsa(); assert.ok(!estado.trabalho.os.hipoteses.some((h) => h.certa && h.id === 'alinhamento-pneu'), 'alinhamento sem alinhador'); }
  estado.progresso.itens = ['alinhador']; let n = 0; for (let i = 0; i < 600; i++) { estado.iniciarAvulsa(); if (estado.trabalho.os.hipoteses.some((h) => h.certa && h.id === 'alinhamento-pneu')) n++; } assert.ok(n > 50, 'alinhador atrai clientes');
  console.log('Caixa, compras, perfil e alinhador: ok');
}

// Dama: captura obrigatória, a que come mais, promoção e partidas até o fim.
{
  const { inicio, lances, aplicar, pensar } = damas, v = () => Array(64).fill(0);
  assert.equal(lances(inicio(), 1).length, 7);
  let m = v(), l;
  m = v(); m[42] = 1; m[35] = -1; m[21] = -1; m[33] = -1; l = lances(m, 1); assert.ok(l.length && l.every((x) => x.come.length === 2), 'lei da maioria');
  m = v(); m[10] = 1; assert.equal(aplicar(m, lances(m, 1)[0]).filter((p) => p === 2).length, 1, 'vira dama');
  m = v(); m[56] = 2; m[35] = -1; l = lances(m, 1); assert.ok(l.length >= 3 && l.every((x) => x.come[0] === 35), 'dama voa');
  let fim = 0; for (let k = 0; k < 6; k++) { let t = inicio(), vez = 1, n = 0; for (; n < 220; n++) { const x = pensar(t, vez, 2, 0.3); if (!x) { fim++; break; } const antes = t.filter(Boolean).length; t = aplicar(t, x); assert.equal(t.filter(Boolean).length, antes - x.come.length); vez = -vez; } } assert.ok(fim, 'nenhuma partida acabou');
  const { daMao, forca, manilha } = truco; assert.equal(daMao([1, 1]), 1); assert.equal(daMao([1, -1]), null); assert.equal(daMao([0, -1]), -1); assert.equal(daMao([1, 0]), 1); assert.equal(daMao([1, -1, 0]), 1); assert.equal(daMao([0, 0, 0]), 0); assert.equal(daMao([1]), null);
  const vira = { v: 9, n: 0 }; assert.equal(manilha(vira), 0); assert.ok(forca({ v: 0, n: 0 }, vira) > forca({ v: 9, n: 3 }, vira)); assert.ok(forca({ v: 0, n: 3 }, vira) > forca({ v: 0, n: 2 }, vira));
  console.log('Dama e truco: ok');
}
// Praça: assunto não se repete antes de acabar, e cada rival joga do seu jeito.
{
  for (const [id, l] of Object.entries(PROSA)) { estado.progresso.assuntos = {}; const v = l.map(() => estado.assunto(id)); assert.equal(new Set(v).size, l.length, `${id} repetiu`); assert.notEqual(estado.assunto(id), v.at(-1), `${id} repetiu na virada`); }
  const falas = [...Object.values(PROSA).flat(), ...NA_FESTA].map((n) => n.falas[0]); assert.equal(new Set(falas).size, falas.length, 'fala repetida');
  assert(RIVAIS.valdir.aposta === 0 && RIVAIS.nete.aposta && RIVAIS.chicao.aposta > RIVAIS.nete.aposta && RIVAIS.chicao.blefe > RIVAIS.nete.blefe);
  console.log(`Conversas da praça e rivais do truco: ok (${falas.length} assuntos)`);
}
// Fusca do dono: passeio, exposição e placas.
{
  const P = estado.progresso; estado.trabalho = null; Object.assign(P, { dinheiro: 1000, itens: ['celular'], seguidores: 0, posts: [], placas: [], marco: 0, passeio: undefined, passeios: 0, trofeus: 0, resgates: 0, concluidas: 0, conquistas: Object.keys(CONQUISTAS) });
  assert(!estado.passear('exposicao').ok, 'expôs sem convite'); assert(estado.passear('volta').ok); assert(!estado.passear('volta').ok, 'saiu duas vezes');
  estado.andarPasseio(60); assert(P.passeio); estado.andarPasseio(60); assert(!P.passeio && P.seguidores >= 5 && P.posts[0].cena === 'serra', 'não voltou'); assert.equal(estado.dinheiro, 985);
  P.seguidores = 60; P.marco = 50; for (const s of [0, 0.99]) { const d = estado.dinheiro, { custo, ganho } = PASSEIOS.exposicao; assert(estado.passear('exposicao').ok); estado.andarPasseio(301, () => s); assert(estado.dinheiro - d >= ganho[0] - custo && estado.dinheiro - d <= ganho[1] - custo + 150); }
  assert.equal(P.trofeus, 1); assert(P.placas.includes('exposicao')); P.resgates = 15; estado.mudou(); assert(P.placas.includes('socorro-prata') && P.placas.includes('socorro-bronze')); const n = P.posts.length; estado.mudou(); assert.equal(P.posts.length, n, 'placa repetida');
  console.log('Passeio, exposição e placas: ok');
}
// Praça, golpes e conquistas.
{
  const P = estado.progresso; estado.trabalho = null; Object.assign(P, { dinheiro: 1000, itens: ['celular'], sec: {}, ajudas: 0, conquistas: [], concluidas: 0, seguidores: 100, msgs: [], avaliacoes: [{ nome: 'A', estrelas: 5, texto: '', servico: '' }] });
  for (const k of Object.keys(SECUNDARIAS)) { if (k !== 'bone' && k !== 'coberta') assert.ok(PEDIDO_SEC[k], k); estado.passoSec(k, 1); const d = estado.dinheiro; estado.terminarSec(k); assert.ok(estado.dinheiro >= d + SECUNDARIAS[k].premio); assert.equal(estado.sec(k).passo, 0); }
  assert.ok(P.conquistas.includes('ajuda1')); const n = P.conquistas.length, d = estado.dinheiro; estado.mudou(); assert.equal(P.conquistas.length, n); assert.equal(estado.dinheiro, d, 'conquista paga uma vez');
  for (const g of new Set(Object.values(CONQUISTAS).map((k) => k.grupo))) assert.equal(ABAS.filter((a) => a.grupos.includes(g)).length, 1, g);
  for (const [id, m] of Object.entries(MENSAGENS)) { assert.equal(m.golpe, !!m.estrago); P.msgs = [{ id }]; P.foraDoAr = 0; const antes = estado.dinheiro; assert.equal(estado.responder(true).ok, !m.golpe, id); assert.ok(antes - estado.dinheiro <= 150); P.msgs = [{ id }]; assert.equal(estado.responder(false).ok, true); }
  assert.equal(escuroEm(12), 0); assert.equal(escuroEm(0), 1); clima.por(12, false); clima.cochilar(); assert.equal(clima.periodo, 'noite'); clima.cochilar(); assert.equal(clima.periodo, 'dia'); let viu = 0; for (let i = 0; i < 3000; i++) { clima.passar(1); if (clima.chove) viu++; } assert.ok(viu > 100 && viu < 1800, `chuva ${viu}`);
  console.log('Praça, golpes, conquistas e clima: ok');
}

// O cliente escolhe entre caminhos certos: cada um vai até a entrega.
{
  let n = 0; for (const [id, e] of Object.entries(ESCOLHAS)) for (const o of e.opcoes) for (const dificuldade of ['facil', 'especialista']) {
    const q = DADOS.complaints.find((x) => x.causes.some((c) => c.id === id)); jogar(gerarOS({ queixaId: q.id, causaId: id, dificuldade }), `${id} -> ${o.causa}`, o.causa); n++;
  }
  console.log(`Escolhas do cliente: ok (${n})`);
}

// Sujeira do chão e fama mexem na avaliação e no que a oficina recebe.
{
  const { nivelSujeira, fatorFama, LIMITE, avaliar } = sujeira, falhas = { diag: 0, compra: 0, forcado: 0, atraso: 0 };
  assert.equal(nivelSujeira([]), 0); assert.equal(avaliar('A', '', 3, falhas).estrelas, 5); assert.equal(avaliar('A', '', 3, { ...falhas, sujo: 1 }).estrelas, 4); assert(/chão/.test(avaliar('A', '', 3, { ...falhas, sujo: 2 }).texto)); assert.equal(avaliar('A', '', 1, { ...falhas, diag: 3, sujo: 2 }).estrelas, 1);
  assert.equal(fatorFama([], 0), 1); assert.equal(fatorFama([1, 1], 0), 1, 'duas notas ainda não fazem fama'); assert(fatorFama([2, 3, 2], 0) < 0.75); assert.equal(fatorFama([5, 5, 4], 0), 1); assert.equal(fatorFama([5, 5, 5], 9999), 1.25);
  for (const id of sujeira.MEXE) assert.ok(DADOS.complaints.some((q) => q.causes.some((c) => c.id === id)), `causa de óleo inexistente: ${id}`);
  estado.progresso.sujeira = []; for (let i = 0; i < LIMITE + 7; i++) estado.sujar(['oleo', i, 0, 9, 3]); assert.equal(estado.sujeira.length, LIMITE); assert.equal(nivelSujeira(estado.sujeira), 2); for (const m of [...estado.sujeira]) estado.limpar(m); assert.equal(estado.sujeira.length, 0);
  console.log('Sujeira e fama: ok');
}

// Tensão de carga acompanha o giro e combina com o texto de cada defeito.
{
  const { volts, acompanha } = carga, perto = (a, b) => assert.ok(Math.abs(a - b) < 0.12, `${a} x ${b}`);
  perto(volts(12.6, 900, 0), 12.6); assert.ok(volts(12.6, 3500, 0) > 13.3 && volts(12.6, 3500, 0) < 13.8, 'correia: sobe sem chegar ao normal');
  perto(volts(12.4, 900, 0), 12.4); perto(volts(12.4, 3500, 0), 12.9); perto(volts(13.9, 900, 0), 13.9); assert.ok(volts(14.2, 4000, 0) <= 14.4); assert.equal(volts(13.9, 0, 0), 12.4);
  const r = Array.from({ length: 200 }, (_, i) => volts(15.6, 3500, i / 10)); perto(Math.min(...r), 12.8); perto(Math.max(...r), 15.6);
  let n = 0; for (const q of DADOS.complaints) for (const c of q.causes) for (const x of gerarOS({ queixaId: q.id, causaId: c.id, dificuldade: 'especialista' }).testes) if (acompanha(x.leitura, x.requer)) { n++; if (q.id === 'luz-bateria-acesa') assert.ok(!(x.leitura.value > 13.5 && x.leitura.value <= 14.4), `${c.id}: carga normal com a luz acesa`); } assert.ok(n >= 5, `testes de carga: ${n}`);
  console.log('Tensão de carga: ok');
}

{ // Garagem que cresce, espera e guincho
  const P = estado.progresso, limpa = () => { estado.trabalho = null; Object.assign(P, { espera: [], buscar: undefined, vagas: 1, dinheiro: 0, itens: [] }); }; limpa();
  assert.equal(estado.vagas, 1); assert(!estado.ampliar().ok, 'obra sem dinheiro'); P.dinheiro = 5100; for (const v of espera.PRECO_VAGA) { const d = estado.dinheiro; assert(estado.ampliar().ok); assert(estado.dinheiro >= d - v); } assert.equal(estado.vagas, 4); assert(!estado.ampliar().ok);
  assert(estado.aceitarSocorro()); assert(!!estado.buscar); const o1 = estado.buscar.orcamento; assert.equal(estado.trouxe({ trancos: 0, pulou: false }), 'box'); assert(estado.trabalho.os.orcamento >= o1 + espera.GORJETA, 'gorjeta do guincho, com a fama por cima'); assert(estado.trabalho.os.naoPega);
  for (let i = 0; i < 4; i++) { assert(!estado.cheia); assert(estado.aceitarSocorro()); assert.equal(estado.trouxe({ trancos: i === 0 ? 2 : 0, pulou: true }), 'fila'); }
  assert(estado.cheia); assert(!estado.aceitarSocorro()); assert.deepEqual(estado.espera.map((o) => o.vaga), [0, 1, 2, 3]); assert.equal(estado.espera[0].esperou, 40);
  assert.deepEqual(estado.espera.map((o) => estado.emPe(o.id)), [false, true, true, true], 'com um no box só sobra um assento');
  P.afeto = {}; for (const o of estado.espera) o.cliente.nome = 'Rafa'; // paciência normal, sem gênio difícil nem amizade
  estado.trabalho.tempo += 100; estado.mudou(); assert.equal(estado.espera[0].esperou, 140); assert.equal(estado.espera[1].esperou, 160); assert(estado.espera[1].emPe); estado.mudou(); assert.equal(estado.espera[1].esperou, 160, 'não conta duas vezes');
  estado.trabalho.tempo += 60; estado.mudou(); assert.equal(estado.humor(estado.espera[1]), 2); assert.equal(estado.humor(estado.espera[0]), 1);
  const id = estado.espera[2].id; assert(!estado.chamarFila(id), 'box ocupado'); estado.trabalho = null; assert(!estado.emPe(estado.espera[1].id)); assert(estado.chamarFila(id)); assert.equal(estado.trabalho.os.id, id); assert.equal(estado.espera.length, 3); assert(estado.aceitarSocorro()); estado.trouxe({ trancos: 0, pulou: true }); assert.equal(estado.espera.at(-1).vaga, 2, 'usa a vaga que abriu');
  Object.assign(estado.trabalho, { fase: 'entregar', tempo: 5 }); const r = estado.entregar(); assert.equal(r.espera, 'emPe'); assert(P.avaliacoes[0].estrelas <= 4 && /em pé/.test(P.avaliacoes[0].texto)); limpa();
  assert.equal(cenaMolhado('bobina', false, true), 'choqueMolhado'); assert.equal(cenaMolhado('bobina', false, false), null); assert.equal(cenaMolhado('bateria', false, true), null); assert.equal(cenaMolhado('bateria', true, false), 'curto');
  Object.assign(P, { amor: undefined, concluidas: 5 }); for (let i = 0; i < AMOR.length; i++) { assert.equal(estado.capituloAmor(), i); estado.ouvirAmor(); assert.equal(estado.capituloAmor(), i, 'só anda depois de outra entrega'); P.concluidas++; } assert(P.conquistas.includes('cupido'));
  console.log('Garagem, espera, guincho e romance: ok');
}

{ // Caixa que cai e quebra; missões com mais de uma peça
  for (const k of Object.keys(FRAGEIS)) assert(item(k), 'frágil sem peça no catálogo: ' + k);
  const os = osDaCampanha(DADOS.campaign.find((m) => osDaCampanha(m).passos.some((p) => p.pecas.some((d) => FRAGEIS[d.itemId])))); estado.trabalho = null; estado.iniciar(os); const t = estado.trabalho; t.fase = 'reparo'; delete t.aCombinar;
  const id = estado.pecasDaOS().find((d) => FRAGEIS[d.itemId]).itemId, falta = estado.faltando().length; estado.comprar(id); const g = t.gasto; estado.mover('caminho', 'maosFechada'); assert(estado.derrubar(10, 10)); assert.equal(estado.carregando(), null); estado.mover('chao', 'maosFechada'); estado.mover('maosFechada', 'bancada');
  assert.equal(estado.faltando().length, falta - 1, 'antes de abrir, ninguém sabe'); const uid = t.pecas[0].uid; assert(estado.abrirQuebrada(uid)); assert(/garantia não cobre/.test(estado.jogarFora(uid).texto)); assert.equal(t.gasto, g); assert.equal(estado.faltando().length, falta); assert(estado.comprar(id).ok); assert.equal(t.gasto, g * 2); estado.trabalho = null;
  const n = (l) => l.filter((o) => new Set(o.passos.flatMap((p) => p.pecas.map((d) => d.itemId))).size > 1).length, camp = DADOS.campaign.map((m) => osDaCampanha(m)), av = DADOS.complaints.flatMap((q) => q.causes.map((c) => gerarOS({ queixaId: q.id, causaId: c.id })));
  console.log('Caixa frágil: ok. Mais de uma peça: ' + n(camp) + ' de ' + camp.length + ' da campanha e ' + n(av) + ' de ' + av.length + ' avulsas');
}

{ // Afinidade, presentes, cupom e visual do Fusca
  const P = estado.progresso, novo = () => { estado.trabalho = null; Object.assign(P, { afeto: {}, prosaEm: {}, amoleceu: [], bolsa: {}, cesta: undefined, cestas: 0, ultimaCesta: undefined, cupom: undefined, dicaLivre: 0, visual: undefined, temVisual: [], dinheiro: 5000, concluidas: 5, sec: {}, espera: [], buscar: undefined }); }; novo();
  estado.prosear('Vovó Alzira'); estado.prosear('Vovó Alzira'); assert.equal(estado.afeto('Vovó Alzira'), 1, 'conversa conta uma vez por entrega'); P.concluidas++; estado.prosear('Vovó Alzira'); assert.equal(estado.afeto('Vovó Alzira'), 2);
  estado.gostar('Dona Marta', -50); assert.equal(estado.grau('Dona Marta'), 4, 'o carinho da vó não cai');
  const c0 = DADOS.complaints[0], os = gerarOS({ queixaId: c0.id, causaId: c0.causes[0].id }); os.cliente.nome = 'Dona Marta'; estado.iniciar(os); Object.assign(estado.trabalho, { fase: 'entregar', tempo: 5 }); estado.entregar(); assert.equal(P.cesta?.de, 'Dona Marta', 'primeiro presente vem logo');
  estado.trabalho = null; assert.equal(estado.abrirCesta().item, 'biscoito'); assert.equal(P.bolsa.biscoito, 3); assert(estado.usarPresente('biscoito').ok); assert.equal(P.bolsa.biscoito, 2); assert(!estado.usarPresente('cafe').ok); assert.equal(estado.abrirCesta(), null);
  P.bolsa.gabarito = 1; assert(estado.usarPresente('gabarito').ok); const o2 = gerarOS({ queixaId: c0.id, causaId: c0.causes[0].id }); estado.iniciar(o2); estado.trabalho.fase = 'investigar'; estado.dica(); assert.equal(estado.trabalho.dicasLivres, 1); if (o2.dicas.length > 1) estado.dica(); Object.assign(estado.trabalho, { fase: 'entregar', tempo: 5 }); assert.equal(estado.entregar().nota, o2.dicas.length > 1 ? 97 : 100); estado.trabalho = null;
  for (const [n, g] of Object.entries(afin.GENIOS)) { assert(DADOS.clientNames.includes(n) && DADOS.clientStyles[n]); assert(g.chega.includes(estado.saudacao(n)[0])); assert.equal(estado.amolecer(n), null); estado.gostar(n, 5); assert(g.amigo.includes(estado.saudacao(n)[0])); assert.equal(estado.amolecer(n), g.vira); assert.equal(estado.amolecer(n), null, 'amolece uma vez só'); }
  for (const d of afin.DOADORES) assert(DADOS.clientNames.includes(d.de) || afin.VIZINHOS[d.de], 'presente de desconhecido: ' + d.de);
  estado.passoSec('cupom', 2); estado.terminarSec('cupom'); assert.equal(P.cupom, 15); assert.equal(estado.afeto('Tico'), 3);
  const o3 = osDaCampanha(DADOS.campaign[0]); estado.iniciar(o3); const t = estado.trabalho; t.fase = 'reparo'; delete t.aCombinar; const errada = 'oleo-motor', preco = item(errada).price; estado.comprar(errada, 15); assert.equal(t.gasto, Math.round(preco * 0.85)); const uid = t.pecas[0].uid; t.pecas[0].local = 'bancada'; assert(/não libera esta OS/.test(estado.conferir(uid).texto)); assert.equal(t.gasto, Math.round(Math.round(preco * 0.85) * 0.2), 'devolução usa o preço pago'); estado.trabalho = null;
  const v = estado.visual; assert.equal(v.plot, 'poli'); assert.equal(estado.custoVisual(v), 0); const d0 = estado.dinheiro, w = { ...v, plot: 'taxi', cor: PLOTAGENS.taxi.cor, teto: 'escada' }; assert.equal(estado.custoVisual(w), PLOTAGENS.taxi.preco + TETOS.escada.preco, 'a cor vem no pacote'); assert(estado.pintar(w).ok); assert.equal(estado.dinheiro, d0 - 290); assert.equal(estado.visual.cor, '#ffc629'); assert.equal(estado.custoVisual({ ...estado.visual, cor: '#c2272d' }), PINTURA); assert.equal(estado.custoVisual({ ...estado.visual, plot: 'limpo', teto: 'nada' }), 0); P.dinheiro = 0; assert(!estado.pintar({ ...estado.visual, plot: 'chamas' }).ok); novo();
  console.log('Afinidade, presentes, cupom e plotagem: ok');
}

{ // Aprendiz e memória: uma lição por carro, despedida, e o passado vira conversa
  const P = estado.progresso, guarda = structuredClone(P), nomes = ['Rafa', ...DADOS.clientNames, ...Object.keys(afin.VIZINHOS), 'Tião do sorvete', 'Vovó Alzira', 'Seu Nonô', 'Bia, da turma da noite'], fatos = new Set(['versoFoto', 'comeuBiscoito', 'aprendiz', 'rafaVoltou', 'taca', 'raio', 'dama', 'fogo', 'guarda', 'taxi', 'm:facul2', ...mem.MEMORIAS.map((m) => 'm:' + m.id)]);
  assert.equal(new Set(mem.MEMORIAS.map((m) => m.id)).size, mem.MEMORIAS.length);
  for (const m of mem.MEMORIAS) { assert(nomes.includes(m.quem), m.quem); assert(fatos.has(m.fato), m.fato); assert(m.no.ops.length >= 2 && m.no.ops.every((o) => o.vai.falas.length)); }
  Object.assign(P, { fatos: {}, aprendiz: undefined, vidas: {}, visita: 'Rafa', visitaPor: undefined, concluidas: 10, dinheiro: 100 }); estado.trabalho = null; estado.premiando = true;
  estado.receberVisita(); assert(estado.aprendiz && !estado.temAula, 'fica, e a primeira lição vem depois do próximo carro'); assert.equal(P.dinheiro, 100, 'não paga e vai embora');
  for (let i = 0; i < apr.AULAS.length; i++) { P.concluidas++; assert(estado.temAula); const r = estado.aula(); assert.equal(r.no, apr.AULAS[i].no); assert.equal(r.achou, i ? undefined : apr.ACHADO); assert(!estado.temAula, 'uma lição por carro'); assert(estado.aula().no.falas.length === 1); }
  assert.equal(estado.memoria('Rafa'), undefined); P.concluidas++; assert(estado.aula().foi && !estado.aprendiz && estado.temFato('rafaVoltou')); estado.fato('rafaBronca');
  const ouviu = []; for (let i = 0; i < 40; i++) { P.concluidas++; const m = estado.memoria('Rafa'); if (m) { estado.lembrar(m); ouviu.push(m.id); } } assert.deepEqual(ouviu, ['facul1', 'facul2b', 'facul3', 'facul4']); assert.equal(estado.contadas('Rafa').length, 4);
  assert.equal(estado.memoria('Dona Marta')?.id, 'martaRafa'); estado.fato('versoFoto'); P.concluidas++; assert.equal(estado.memoria('Dona Marta').id, 'verso', 'virar a foto vira conversa');
  P.bolsa = { biscoito: 1 }; assert(estado.usarPresente('biscoito').ok && estado.temFato('comeuBiscoito'));
  for (const k of Object.keys(P)) delete P[k]; Object.assign(P, guarda); estado.premiando = false; console.log(`Aprendiz e memória: ok (${mem.MEMORIAS.length} lembranças)`);
}

{ // Historinha, visitas e lembranças
  const P = estado.progresso; estado.trabalho = null; Object.assign(P, { historia: undefined, afeto: {}, vidas: {}, visita: undefined, visitaEm: undefined, lembrancas: [], bolsa: {}, cesta: undefined, concluidas: 5, campanha: [], amoleceu: [], sec: {}, espera: [], buscar: undefined });
  const c0 = DADOS.complaints[0], entrega = (nome) => { const os = gerarOS({ queixaId: c0.id, causaId: c0.causes[0].id }); os.cliente.nome = nome; estado.iniciar(os); Object.assign(estado.trabalho, { fase: 'entregar', tempo: 5 }); estado.entregar(); estado.trabalho = null; };
  assert.equal(estado.receberVisita(), null); entrega('Carlos'); assert.equal(estado.visita, 'Dona Marta', 'a primeira visita é da vó'); assert.equal(estado.receberVisita().deixa.lembranca, 'foto'); assert.deepEqual(P.lembrancas, ['foto']); entrega('Carlos'); assert.equal(estado.visita, undefined, 'visita não vem uma atrás da outra');
  const vistas = new Set(), falas = [], nomes = Object.keys(vid.VIDAS); P.campanha = DADOS.campaign.map((m) => m.id); P.amoleceu = ['Dr. Régis']; for (const n of nomes) { assert(DADOS.clientNames.includes(n) || afin.VIZINHOS[n], n); estado.gostar(n, 24); }
  for (let i = 0; i < 400; i++) { entrega('Carlos'); if (estado.aprendiz) { assert.notEqual(estado.visita, 'Rafa', 'aprendiz não visita'); const r = estado.aula(); if (r.foi) assert(!estado.aprendiz); } if (P.visitaPor) { assert(estado.ouvirLembranca()); continue; } if (estado.visita) { const q = estado.visita, c = estado.receberVisita(); assert.equal(c, vid.VIDAS[q][estado.capitulo(q) - 1]); vistas.add(c.lembra); } }
  assert.equal(vistas.size + 1, nomes.reduce((s, n) => s + vid.VIDAS[n].length, 0), 'toda história chega ao fim'); assert.deepEqual([...P.lembrancas].sort(), Object.keys(vid.LEMBRANCAS).sort(), 'cada lembrança vem uma vez');
  for (const n of nomes) for (const c of vid.VIDAS[n]) { assert(!c.depois || DADOS.campaign.some((m) => m.id === c.depois), c.depois); assert(c.no.ops?.length >= 2 && c.no.ops.every((o) => o.vai?.falas.length)); falas.push(...c.no.falas, ...c.no.ops.flatMap((o) => o.vai.falas), c.lembra); }
  assert.equal(new Set(falas.filter((f) => f.length > 24)).size, falas.filter((f) => f.length > 24).length, 'fala repetida'); assert(!falas.some((f) => /\p{Extended_Pictographic}/u.test(f)));
  P.campanha = []; estado.comecarHistoria(); assert(estado.naGaragem); entrega('Dona Marta'); assert.equal(P.historia, 'abrir'); assert.match(estado.objetivo(), /Dona Marta/); estado.abriuOficina(); assert.equal(P.historia, 'fim'); assert(!estado.naGaragem);
  console.log('Historinha, visitas e lembranças: ok, ' + falas.length + ' falas');
}
{ // Ritmo do caixa: mão de obra curta, peça cara não vira lucro
  const custo = (o) => o.passos.flatMap((p) => p.pecas).reduce((s, d) => s + (item(d.itemId)?.price ?? 0), 0); let soma = 0, celular = 0;
  DADOS.campaign.forEach((m, i) => { const o = osDaCampanha(m), l = o.orcamento - custo(o); assert(l >= 30 && l <= 300, `${m.id}: lucro de ${l}`); soma += l; if (i === 4) assert(soma <= 300, `cinco entregas já deram ${soma}`); if (!celular && soma >= 1300) celular = i + 1; });
  for (let i = 0; i < 300; i++) { const o = gerarOS({}), l = o.orcamento - custo(o); assert(l >= 30 && l <= 240, `${o.titulo}: lucro de ${l}`); }
  { const P = estado.progresso, m = DADOS.campaign.find((x) => x.causeId === 'fusivel'), lucro = () => { estado.trabalho = null; estado.iniciarCampanha(m); const o = estado.trabalho.os; estado.trabalho = null; return o.orcamento - custo(o); }, guarda = structuredClone(P);
    estado.premiando = true; Object.assign(P, { seguidores: 0, copa: undefined, taca: 0, ajudas: 0, resgates: 0, correrias: {}, afeto: {}, avaliacoes: [] }); assert.equal(estado.grauFama, 0); const l0 = lucro(); let antes = 0;
    for (const x of [{ seguidores: 400 }, { copa: { corridas: 9, vitorias: 6, podios: 8 } }, { ajudas: 20 }, { taca: 1, resgates: 10 }]) { Object.assign(P, x); assert(estado.pontosFama > antes, Object.keys(x)[0]); antes = estado.pontosFama; }
    assert(estado.grauFama >= 4, `fama ${antes}`); const l1 = lucro(); assert(l1 >= l0 * 3 && l1 <= l0 * 3.4, `fama paga ${l0} e ${l1}`);
    P.copa = P.taca = undefined; P.ajudas = P.resgates = 0; P.seguidores = 99999; assert(estado.grauFama <= 2, 'só seguidores não fazem fama inteira');
    for (const k of Object.keys(P)) delete P[k]; Object.assign(P, guarda); estado.premiando = false; }
  assert(celular >= 14 && celular <= 26, `celular na entrega ${celular}`); console.log(`Ritmo do caixa: ok, só com consertos o celular sai na entrega ${celular}`);
}
{ // Copa Besouro
  const P = estado.progresso, { PROVAS_COPA, PANES, EQUIPE } = copa; estado.trabalho = null; estado.premiando = true; /* sem prêmio de conquista no meio da conta */ Object.assign(P, { copa: undefined, convidado: undefined, seguidores: 10, dinheiro: 1000, itens: ['celular'], passeio: undefined, concluidas: 5 });
  for (const p of PANES) for (const l of [p.olhar, p.fazer]) { assert.equal(l.filter((x) => x.ok).length, 1, p.id); assert(l.length >= 3 && l.every((x) => x.diz)); }
  assert(!estado.podeCorrer('bairro', 'mecanico').ok); assert(estado.podeCorrer('bairro', 'piloto').ok); assert(!estado.podeCorrer('serra', 'piloto').ok);
  const et = Object.values(PROVAS_COPA); for (let i = 1; i < et.length; i++) { const a = et[i - 1], b = et[i]; assert(b.rivais[0] > a.rivais[0] && b.rivais[1] > a.rivais[1] && b.folga < a.folga && b.oleos >= a.oleos && b.erro > a.erro && b.parada < a.parada && b.verde[1] - b.verde[0] < a.verde[1] - a.verde[0], `${b.nome} tem de ser mais difícil que a anterior`); }
  let chamou = 0; estado.addEventListener('copa', () => chamou++); P.seguidores = 45; estado.mudou(); estado.mudou(); assert.equal(chamou, 1, 'convite chega uma vez'); assert(estado.podeCorrer('bairro', 'mecanico').ok);
  let d = estado.dinheiro; estado.largar('bairro', 'mecanico'); assert.equal(estado.dinheiro, d, 'convidado não paga'); assert(!estado.podeCorrer('bairro', 'piloto').ok, 'uma etapa por entrega'); assert.equal(estado.chegada('bairro', 'mecanico', 1, false).dinheiro, PROVAS_COPA.bairro.cache + Math.round(PROVAS_COPA.bairro.premio[0] * 0.3)); assert.equal(estado.copa.vitorias, 1);
  P.concluidas++; d = estado.dinheiro; estado.largar('bairro', 'piloto'); assert.equal(estado.dinheiro, d - 60); assert.deepEqual(estado.chegada('bairro', 'piloto', 3, true), { dinheiro: 0, fas: 0 }); assert.equal(estado.copa.podios, 1);
  P.concluidas++; estado.largar('serra', 'piloto'); estado.chegada('serra', 'piloto', 1, false); assert(!estado.temEquipe); P.concluidas++; estado.largar('serra', 'piloto'); assert.equal(estado.chegada('serra', 'piloto', 1, false).subiu, EQUIPE[2].nome); assert(estado.temEquipe);
  P.concluidas++; P.seguidores = 0; assert(estado.podeCorrer('noturna', 'mecanico').ok, 'com equipe não precisa de convite'); P.dinheiro = 0; assert(!estado.podeCorrer('noturna', 'mecanico').ok);
  console.log('Copa Besouro: ok, ' + PANES.length + ' panes');
}
{ // Serviços especiais, roupas e caramelo
  const P = estado.progresso; for (const id of ['revisao', 'dois', 'segunda']) for (let i = 0; i < 60; i++) { estado.trabalho = null; P.dinheiro = 5000; const os = osEspecial(id, 500, ['alinhamento-pneu']); assert.equal(!!os.segundo, id !== 'segunda'); jogar(os, id); }
  assert.deepEqual(erros, []); estado.trabalho = null;
  for (const e of esp.TROCA_PNEU) assert.equal(e.ops.filter((x) => x.ok).length, 1); const piores = new Set(); for (let i = 0; i < 200; i++) { const a = esp.avaliacaoDeCompra(); piores.add(a.pior); assert.equal(a.etapas.length, 7); assert.equal(Math.max(...a.etapas.slice(0, 6).map((e) => e.ops.findIndex((x) => x.ok))), a.pior, 'o veredito combina com os pontos'); for (const e of a.etapas) assert.equal(e.ops.filter((x) => x.ok).length, 1); } assert.equal(piores.size, 3, 'os três vereditos acontecem');
  P.concluidas = 9; P.dinheiro = 500; P.roteiros = undefined; assert(estado.podeRoteiro('compra').ok); assert.equal(estado.fimRoteiro('compra', 2, 90).dinheiro, 60); assert(!estado.podeRoteiro('compra').ok); P.concluidas++; assert(estado.podeRoteiro('compra').ok);
  P.dinheiro = 200; P.perfil = { ...estado.perfil, veste: undefined }; P.roupas = undefined; const com = (veste) => ({ ...estado.perfil, veste }); assert.deepEqual(estado.provando(com({ casaco: 'capa' })), ['capa']); assert.equal(estado.dinheiro, 200, 'provar não custa'); assert(!estado.vestir(com({ casaco: 'capa', cabeca: 'palha' })).ok); assert.equal(estado.roupas.length, 0, 'sem dinheiro, não leva nada'); assert(estado.vestir(com({ casaco: 'capa' })).ok); assert.equal(estado.dinheiro, 20); assert.equal(estado.veste.casaco, 'capa'); assert(estado.vestir(com({})).ok); assert(!estado.veste.casaco); assert(estado.vestir(com({ casaco: 'capa' })).ok); assert.equal(estado.dinheiro, 20, 'tirar e pôr de novo não custa');
  for (const [cabeca, bone, leva] of [['gorro', '#c2272d', 'gorro'], [undefined, '#c2272d', 'bone'], [undefined, '', 'chave'], ['chuva', '#c2272d', 'chave']]) { P.perfil = { ...estado.perfil, bone, veste: { cabeca } }; assert(!estado.espanta); assert.equal(estado.roubar(), leva); estado.terminarSec('bone'); } P.perfil = { ...estado.perfil, veste: { cabeca: 'palha' } }; assert(estado.espanta, 'chapéu de palha espanta o passarinho'); P.perfil = { ...estado.perfil, veste: undefined };
  P.historia = 'fim'; P.cao = undefined; assert.equal(estado.cao, 'rua'); for (let i = 0; i < 3; i++) { estado.cuidarCao(); estado.cuidarCao(); assert.equal(P.cao.vezes, i + 1, 'come uma vez por entrega'); P.concluidas++; } assert.equal(estado.cao, 'casa');
  // Serviço de uma estrela volta em garantia, sem mão de obra
  estado.trabalho = null; P.garantia = undefined; let o = gerarOS({ queixaId: 'buzina-morta', dificuldade: 'facil' }); estado.iniciar(o); estado.trabalho.errosDiag = 4; estado.entregar(); assert(P.garantia); estado.trabalho = null; estado.iniciarAvulsa(); const g = estado.trabalho.os; assert(g.garantia); assert.equal(g.cliente.nome, o.cliente.nome); assert(!P.garantia); jogar({ ...g }, 'garantia'); assert.deepEqual(erros, []);
  // Amizade do cachorro, Pedigree, faro e nomes
  const causas = new Set(DADOS.complaints.flatMap((q) => q.causes.map((c) => c.id)));
  for (const k of Object.keys(pet.CHEIRA)) assert(causas.has(k), `faro sem causa: ${k}`);
  P.dinheiro = 1000; assert(estado.comprarPet('racao').ok && estado.comprarPet('petisco').ok && estado.comprarPet('bola').ok); assert(!estado.comprarPet('bola').ok, 'bolinha uma vez só'); assert.equal(P.dinheiro, 1000 - 25 - 12 - 35);
  const l0 = estado.lacoCao; for (const q of ['carinho', 'comida', 'petisco', 'bola']) assert(estado.cuidar(q).ok); assert.equal(estado.lacoCao, l0 + 5); assert(!estado.cuidar('comida').ok, 'uma vez por carro'); assert.equal(P.cao.racao, 4);
  P.dinheiro = 1000; assert(estado.comprarPet('pote').ok && estado.comprarPet('cama').ok); P.concluidas++; estado.cuidarSozinho(); estado.cuidarSozinho(); assert.equal(estado.lacoCao, l0 + 8, 'come e dorme sozinho uma vez'); assert.equal(estado.grauCao, 1);
  P.perfil = { ...estado.perfil }; assert.equal(estado.custoDe({ ...estado.perfil, bone: '', camisa: '#123456', cabelo: '#123456' }), 0, 'cor e boné são de graça'); assert(estado.custoDe({ ...estado.perfil, nome: 'Outro nome' }) > 0);
  { const d = P.dinheiro; assert(estado.vestir({ ...estado.perfil, nome: 'Novo', oficina: 'Nova' }, true).ok); assert.equal(P.dinheiro, d, 'a abertura é de graça'); }
  console.log('Especiais, roupas, garantia e caramelo: ok');
}
{ // Dois botões com o mesmo nome interno: o segundo nunca funcionaria.
  const { readFileSync } = await import('node:fs'), ui = readFileSync(new URL('../src/ui/ui.ts', import.meta.url), 'utf8'), ini = ui.search(/^  (private )?acao\(/m), nomes = [...ui.slice(ini).matchAll(/^      case '(\w+)'/gm)].map((m) => m[1]);
  assert(ini > 0 && nomes.length > 50); assert.deepEqual(nomes.filter((n, i) => nomes.indexOf(n) !== i), [], 'ação repetida na interface'); console.log(`Botões: ok (${nomes.length})`);
}
{ // Correrias: andar não basta, silêncio funciona. E o primeiro carro não tem relógio.
  const P = estado.progresso; estado.trabalho = null; P.espera = []; P.sec = {}; P.historia = 'fim'; P.concluidas = 5; P.correriaEm = 5; P.correrias = {};
  for (const d of [900, 1300, 1700]) { const z = cor.prazoFogo(d); assert(z < d / 140, 'andando não chega'); assert(z > d / 210 + 1, 'correndo sobra um respiro'); }
  for (let i = 0; i < 20; i++) { estado.trabalho = null; P.dinheiro = 5000; estado.trazerQueimado(); const os = estado.trabalho.os; assert(os.queimado && os.naoPega && os.testes.every((x) => x.requer === 'off') && os.hipoteses.every((h) => h.nome) && os.hipoteses.filter((h) => h.certa).length === 1); estado.trabalho = null; jogar(os, 'queimado'); }
  assert.deepEqual(erros, []); estado.trabalho = null; P.concluidas = 5; P.garantia = undefined; P.cesta = undefined;
  // Largada 100 atrás, percurso de 880, pega a 22, fôlego de 5 s
  const pega = (vel, reacao) => { let roda = 100, eu = 0; for (let t = 0; roda < 980; t += 0.02) { roda += cor.velRoda(t) * 0.02; if (t > reacao && t < reacao + 5) eu += vel * 0.02; if (roda - eu < 22) return true; } return false; };
  assert(!pega(140, 0), 'andando não pode alcançar a roda'); assert(pega(210, 1.5), 'correndo tem de alcançar a roda, mesmo demorando 1,5 s');
  assert(cor.barulho(55, 'dorme', false, true) <= 0); assert(cor.barulho(55, 'olha', false, true) > 1.5); assert(cor.barulho(140, 'dorme', false, true) > 1.5); assert(cor.barulho(0, 'olha', false, true) < 0); assert(cor.barulho(210, 'dorme', false, false) < 0);
  for (const id of Object.keys(cor.CORRERIAS)) { assert.equal(estado.proximaCorreria(), id, 'chama a menos feita'); const m = estado.dinheiro, v = estado.terminarCorreria(id, true); assert(v > 0 && estado.dinheiro >= m + v); } assert(estado.terminarCorreria('fogo', false) <= 30, 'repetida paga metade');
  estado.chamouCorreria(); assert.equal(estado.proximaCorreria(), null, 'folga entre uma e outra'); for (const q of cor.DIANTE_DO_FOGO) assert.equal(q.ops.filter((o) => o.ok).length, 1);
  const primeira = () => { estado.trabalho = null; estado.iniciar(osDaCampanha(DADOS.campaign[0])); assert(!estado.podeCorreria().ok); estado.trabalho.tempo = 9999; return estado.entregar(); };
  P.historia = 'primeiro'; let r = primeira(); assert.equal(r.estrelas, 3); assert.equal(r.nota, 100); assert(r.semRelogio); P.historia = 'fim'; r = primeira(); assert(r.estrelas < 3 && !r.semRelogio, 'depois do tutorial o tempo volta a valer');
  console.log('Correrias e tutorial sem relógio: ok');
}
{ // Celular, agenda, romance opcional e temporada da Copa
  const P = estado.progresso; estado.trabalho = null; P.marcado = P.romance = undefined; P.ligou = {}; P.afeto = { Camila: 9, Tico: 9, Marcos: 9 }; P.concluidas = 30; clima.por(9, false);
  assert.equal(cel.atender(5, 12, 0.01), 'nao'); assert.equal(cel.atender(5, 12, 0.99), 'atende'); assert.notEqual(cel.atender(5, 3, 0.99), 'atende'); assert.equal(cel.atender(0, 12, 0.4), 'ocupado'); assert(!estado.contatos().includes('Tico'), 'criança não tem telefone');
  const casados = Object.entries(PAPO_PESSOA).filter(([, l]) => /minha (mulher|esposa)|meu marido|minha noiva/i.test(l.flat().join(' '))).map(([n]) => n); for (const [n, l] of Object.entries(rom.ROMANCE)) { assert(DADOS.clientNames.includes(n) && !casados.includes(n), n + ' não pode ter par'); assert.equal(l.length, 3); l.forEach((x, i) => assert.equal(x.falas.some((f) => f.ops?.some((o) => o.faz === 'namorar')), i === 2)); assert.equal(l[2].cena, 'lua'); }
  assert.equal(estado.ligar('Camila', () => 0.99).primeira, true); assert.equal(P.afeto.Camila, 10); assert.equal(estado.ligar('Camila', () => 0.99).primeira, false); assert.equal(P.afeto.Camila, 10, 'só a primeira aproxima');
  assert.equal(P.romance, undefined, 'ligar não começa romance'); assert(!estado.podeMarcar('Marcos', 'passeio').ok); assert(!estado.podeMarcar('Tico', 'passeio').ok);
  estado.marcar('Marcos', 'cafe'); assert.equal(estado.olharAgenda(), 'chegou'); assert.equal(estado.olharAgenda(), null); clima.por(20, false); assert.equal(estado.olharAgenda(), 'faltou'); assert.equal(P.afeto.Marcos, 7); assert.equal(P.romance, undefined);
  clima.por(17, false); estado.marcar('Marcos', 'cafe'); assert.equal(estado.olharAgenda(), null, 'em cima da hora fica para o outro dia'); clima.por(20, false); estado.olharAgenda(); clima.por(9, true); assert.equal(estado.olharAgenda(), null, 'na chuva não vem'); clima.por(9, false); assert.equal(estado.olharAgenda(), 'chegou'); estado.tomarCafe(); assert.equal(P.marcado, undefined);
  for (let i = 0; i < 3; i++) { assert(estado.podeMarcar('Camila', 'passeio').ok); const m = estado.marcar('Camila', 'passeio'); assert.equal(m.periodo, i === 2 ? 'noite' : 'dia'); clima.por(i === 2 ? 20 : 9, false); m.armado = true; assert.equal(estado.olharAgenda(), 'chegou'); estado.passeou(1, i === 2 ? 'namorar' : undefined); assert(!estado.podeMarcar('Camila', 'passeio').ok, 'um por entrega'); P.concluidas++; }
  assert(P.romance.namoro); P.afeto.Diego = 9; assert(!estado.podeMarcar('Diego', 'passeio').ok, 'um amor por vez'); estado.terminarNamoro(); assert.equal(P.romance, undefined); assert(estado.podeMarcar('Diego', 'passeio').ok);
  P.etapas = P.campeoes = undefined; P.temporada = 1; P.dinheiro = 9999; P.seguidores = 999; P.passeio = undefined; P.copa = { corridas: 0, vitorias: 4, podios: 0, em: -1 }; P.copaInscrito = false; assert(!estado.copaInscrito); estado.inscreverCopa(); assert(estado.copaInscrito);
  const corre = (id, l, d = false) => { P.concluidas++; assert(estado.largar(id, 'piloto').ok); estado.chegada(id, 'piloto', l, d); }; corre('bairro', 2); assert.equal(P.etapas[0].ordem[1], ''); assert.equal(P.etapas[0].ordem.length, 6); assert.equal(estado.classificacao().find((x) => !x.nome).pontos, 8);
  corre('bairro', 1, true); assert.equal(estado.classificacao().find((x) => !x.nome).pontos, 8, 'abandono não pontua'); for (let i = 0; i < 3; i++) corre('serra', 1); corre('final', 1); assert.equal(P.campeoes[0].nome, estado.classificacao(1)[0].nome); assert.equal(estado.temporada, 2); assert(estado.classificacao().every((x) => !x.pontos));
  P.posts = []; for (let i = 0; i < 8; i++) estado.postarFoto('data:x', 'oi'); assert.equal(P.posts.filter((x) => x.img).length, 5, 'só cinco guardam a imagem'); P.posts = []; P.marcado = undefined;
  console.log('Celular, agenda, romance e temporada: ok');
}
