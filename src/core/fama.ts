// Fama da oficina: junta Foto68, Copa, ajuda e bom serviço. É ela que deixa cobrar mais pela mão de obra.
export interface FontesFama { seguidores: number; vitorias: number; podios: number; tacas: number; ajudas: number; resgates: number; correrias: number; amigos: number; /** Notas das avaliações guardadas. */ notas: number[] }
export interface Parte { nome: string; pontos: number; max: number; como: string }
/** Cada fonte tem teto: ninguém fica famoso fazendo uma coisa só. */
export function partesDaFama(f: FontesFama): Parte[] {
  const p = (nome: string, n: number, max: number, como: string): Parte => ({ nome, pontos: Math.round(Math.max(0, Math.min(max, n))), max, como });
  return [
    p('Foto68', f.seguidores / 5, 80, 'Poste fotos dos serviços e ganhe seguidores.'),
    p('Copa Besouro', f.vitorias * 7 + f.podios * 2 + f.tacas * 20, 80, 'Suba no pódio. A taça vale muito.'),
    p('Ajuda ao bairro', f.ajudas * 3 + f.resgates * 3 + f.correrias * 3, 80, 'Ajude gente na praça, resolva correrias e atenda chamados.'),
    p('Amizades', f.amigos * 6, 40, 'Faça amigos entre clientes e vizinhos.'),
    p('Bom serviço', f.notas.reduce((s, n) => s + (n >= 5 ? 1.5 : n === 4 ? 0.5 : n <= 2 ? -3 : 0), 0), 40, 'Entregue sem erro: nota 5 soma e nota baixa tira.'),
  ];
}
export interface GrauFama { pede: number; nome: string; /** Quanto multiplica a mão de obra. */ vezes: number }
export const GRAUS_FAMA: GrauFama[] = [
  { pede: 0, nome: 'Ainda desconhecida', vezes: 1 }, { pede: 30, nome: 'Falada no bairro', vezes: 1.4 }, { pede: 75, nome: 'Conhecida na cidade', vezes: 1.9 },
  { pede: 135, nome: 'Famosa', vezes: 2.5 }, { pede: 210, nome: 'Referência em Fusca', vezes: 3.2 },
];
export const grauDaFama = (pontos: number): number => GRAUS_FAMA.reduce((u, g, i) => (pontos >= g.pede ? i : u), 0);
