import { estado, reais } from '../core/estado';
import { PONTOS_COPA, RIVAIS_COPA } from '../data/celular';
import { EQUIPE, equipeDe, PROVAS_COPA, type Papel, type ProvaId } from '../data/corrida';
// Site da Copa Besouro. O mesmo miolo aparece no PC da oficina e no aplicativo do celular.
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export const ABAS_COPA = [['provas', 'Próximas corridas'], ['tabela', 'Classificação'], ['resultados', 'Resultados'], ['equipes', 'Equipes'], ['campeoes', 'Campeões']] as const;
export type AbaCopa = (typeof ABAS_COPA)[number][0];
const nos = (): string => esc(estado.perfil.oficina), nomeDe = (n: string): string => (n ? esc(n) : `${nos()} <small>(você)</small>`), corDe = (n: string): string => (n ? RIVAIS_COPA.find((r) => r.nome === n)?.cor ?? '#8b8e96' : estado.perfil.cor);
const vez = (n: number, um: string, mais: string): string => `${n} ${n === 1 ? um : mais}`;
function provas(): string {
  const c = estado.copa, e = estado.temEquipe;
  const bt = (id: ProvaId, papel: Papel, t: string): string => { const r = estado.podeCorrer(id, papel); return `<div><button class="comprar" data-a="correr:${id}:${papel}" ${r.ok ? '' : 'disabled'}>${t}</button>${r.ok ? '' : `<small>${esc(r.texto)}</small>`}</div>`; };
  return (Object.keys(PROVAS_COPA) as ProvaId[]).map((id) => {
    const p = PROVAS_COPA[id], abre = c.vitorias >= p.vitorias;
    return `<article class="etapa ${abre ? '' : 'fechada'}"><h3>${p.nome}</h3><p>${p.texto} ${p.voltas} voltas.</p><dl><div><dt>Nível</dt><dd>${p.nivel}</dd></div><div><dt>Prêmios</dt><dd>${p.premio.map(reais).join(', ')}</dd></div><div><dt>Inscrição</dt><dd>${reais(p.inscricao)}</dd></div>${e ? '' : `<div><dt>Mecânico convidado</dt><dd>Recebe ${reais(p.cache)} e parte do prêmio</dd></div>`}</dl>${abre ? `<div class="linha">${bt(id, 'piloto', e ? 'Correr, com o Rafa no box' : 'Correr com o meu Fusca')}${bt(id, 'mecanico', e ? 'Ficar no box, com o Rafa correndo' : 'Ir como mecânico')}</div>` : `<p><small>Abre com ${vez(p.vitorias, 'vitória', 'vitórias')}. Você tem ${c.vitorias}.</small></p>`}<div class="linha treino"><button data-a="treinocopa:${id}:piloto">Treinar no volante</button><button data-a="treinocopa:${id}:mecanico">Treinar no box</button></div><p><small>O treino é de graça, em qualquer etapa, e não vale pontos.</small></p></article>`;
  }).join('');
}
function tabela(): string {
  const l = estado.classificacao(); return `<p>Temporada ${estado.temporada}. A Grande Final fecha a temporada e zera os pontos. Cada corrida vale ${PONTOS_COPA.join(', ')} pontos, do primeiro ao sexto lugar.</p><table><thead><tr><th>Lugar</th><th>Equipe</th><th>Vitórias</th><th>Pontos</th></tr></thead><tbody>${l.map((x, i) => `<tr class="${x.nome ? '' : 'nos'}"><td>${i + 1}</td><td><i style="--c:${corDe(x.nome)}"></i>${nomeDe(x.nome)}</td><td>${x.vitorias}</td><td>${x.pontos}</td></tr>`).join('')}</tbody></table>`;
}
function resultados(): string {
  const l = estado.progresso.etapas ?? []; if (!l.length) return '<p class="vazio-copa">Nenhuma corrida ainda. O resultado aparece aqui assim que a bandeira baixar.</p>';
  return l.map((x) => `<article class="etapa"><h3>${PROVAS_COPA[x.prova as ProvaId]?.nome ?? ''}</h3><p>Temporada ${x.temporada}. Você foi ${x.papel === 'piloto' ? 'no volante' : 'no box'}${x.abandonou ? ' e abandonou' : ''}.</p><ol class="ordem">${x.ordem.map((n, i) => `<li class="${n ? '' : 'nos'}">${nomeDe(n)}${i ? '' : ' <b>venceu</b>'}</li>`).join('')}</ol></article>`).join('');
}
function equipes(): string {
  const c = estado.copa, q = equipeDe(c.vitorias), prox = EQUIPE[q + 1], t = estado.classificacao();
  return `<article class="etapa nossa"><h3><i style="--c:${estado.perfil.cor}"></i>${nos()}</h3><p><b>${EQUIPE[q].nome}.</b> ${EQUIPE[q].texto}</p><p>${vez(c.corridas, 'corrida', 'corridas')}, ${vez(c.vitorias, 'vitória', 'vitórias')} e ${vez(c.podios, 'pódio', 'pódios')}.</p>${prox ? `<p><small>Com ${vez(prox.pede, 'vitória', 'vitórias')}: ${prox.nome}.</small></p>` : ''}</article>${RIVAIS_COPA.map((r) => { const x = t.find((k) => k.nome === r.nome)!; return `<article class="etapa"><h3><i style="--c:${r.cor}"></i>${r.nome}</h3><p>Piloto: ${r.piloto}. ${vez(x.pontos, 'ponto', 'pontos')} nesta temporada.</p></article>`; }).join('')}`;
}
function campeoes(): string {
  const l = estado.progresso.campeoes ?? []; return l.length ? `<ol class="galeria">${l.map((x) => `<li class="${x.nome ? '' : 'nos'}"><span>Temporada ${x.t}</span><b>${nomeDe(x.nome)}</b></li>`).join('')}</ol>` : '<p class="vazio-copa">O primeiro nome entra depois da Grande Final desta temporada.</p>';
}
export function hCopaSite(aba: AbaCopa, logo: string, recado = ''): string {
  if (!estado.copaInscrito) return `<div class="site copa-site" data-rola><div class="faixa"><h2>${logo}<span>Copa Besouro</span></h2><p>A corrida de Fusca do autódromo velho.</p></div><div class="convite-copa"><h3>Inscreva a sua oficina</h3><p>Vá como mecânico de box ou corra com o seu Fusca. A inscrição na Copa é de graça. Cada corrida tem a sua taxa.</p><button class="comprar" data-a="inscrever">Fazer a inscrição</button></div></div>`;
  return `<div class="site copa-site" data-rola><div class="faixa"><h2>${logo}<span>Copa Besouro</span></h2><p>Temporada ${estado.temporada}</p></div><nav class="abas-copa" aria-label="Páginas da Copa">${ABAS_COPA.map(([k, n]) => `<button data-a="abacopa:${k}" ${k === aba ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</nav>${recado}<div class="corpo-copa">${{ provas, tabela, resultados, equipes, campeoes }[aba]()}</div></div>`;
}
