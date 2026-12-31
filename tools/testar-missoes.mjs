// Joga todas as missões pelas regras reais (src/core/estado.ts), sem navegador.
// Uso: npm test
import { build } from 'esbuild';
import assert from 'node:assert/strict';

const memoria = new Map();
globalThis.localStorage = { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, v) };
const { outputFiles } = await build({
  stdin: { contents: `export * from './src/core/estado'; export * from './src/missions/gerador'; export * from './src/data'; export * from './src/data/provas'; export { reacoes } from './src/core/comandos'; export * from './src/core/multimetro'; export * from './src/data/falas'; export * from './src/data/papo'; export * from './src/data/reparos'; export * as damas from './src/core/damas'; export * as carga from './src/core/carga'; export * as truco from './src/core/truco'; export * from './src/data/praca'; export * from './src/data/golpes'; export * from './src/data/conquistas'; export { clima, escuroEm } from './src/core/clima';`, resolveDir: new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'), loader: 'ts' },
  bundle: true, write: false, format: 'esm', logLevel: 'error',
});
const { estado, gerarOS, osDaCampanha, DADOS, PECAS, item, FALAS_QUEIXA, FALAS_CAMPANHA, PROVAS, reacoes, escalas, medir, MODOS, PAPO_PESSOA, proximoPapo, REPAROS, reparoDo, damas, truco, carga, SECUNDARIAS, PEDIDO_SEC, MENSAGENS, CONQUISTAS, ABAS, alvoDe, clima, escuroEm } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);

const ligar = (r) => { if (r !== 'any') { const x = estado.girarChave(r); assert(x.ok, `chave ${r}: ${x.texto}`); } };
function jogar(os, nome) {
  try {
    estado.iniciar(os);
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
    assert(estado.testeFinal().ok, 'teste final travado');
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

// Tensão de carga acompanha o giro e combina com o texto de cada defeito.
{
  const { volts, acompanha } = carga, perto = (a, b) => assert.ok(Math.abs(a - b) < 0.12, `${a} x ${b}`);
  perto(volts(12.6, 900, 0), 12.6); assert.ok(volts(12.6, 3500, 0) > 13.3 && volts(12.6, 3500, 0) < 13.8, 'correia: sobe sem chegar ao normal');
  perto(volts(12.4, 900, 0), 12.4); perto(volts(12.4, 3500, 0), 12.9); perto(volts(13.9, 900, 0), 13.9); assert.ok(volts(14.2, 4000, 0) <= 14.4); assert.equal(volts(13.9, 0, 0), 12.4);
  const r = Array.from({ length: 200 }, (_, i) => volts(15.6, 3500, i / 10)); perto(Math.min(...r), 12.8); perto(Math.max(...r), 15.6);
  let n = 0; for (const q of DADOS.complaints) for (const c of q.causes) for (const x of gerarOS({ queixaId: q.id, causaId: c.id, dificuldade: 'especialista' }).testes) if (acompanha(x.leitura, x.requer)) { n++; if (q.id === 'luz-bateria-acesa') assert.ok(!(x.leitura.value > 13.5 && x.leitura.value <= 14.4), `${c.id}: carga normal com a luz acesa`); } assert.ok(n >= 5, `testes de carga: ${n}`);
  console.log('Tensão de carga: ok');
}
