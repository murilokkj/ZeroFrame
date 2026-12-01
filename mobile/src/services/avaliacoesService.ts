/**
 * Avaliações de produto — mesmas rotas usadas pelo site
 * (FRONTEND/componentes/services/avaliacaoService.js):
 *
 * - POST /produtos/:id/avaliacoes             cria a avaliação do usuário logado;
 * - PUT  /produtos/:id/avaliacoes/minha-avaliacao  atualiza, se ele já avaliou;
 * - GET  /produtos/:id/avaliacoes/resumo      média e total.
 */
import { ErroApi, enviar, requisicao } from './api';

export interface ResumoAvaliacoes {
  media: number;
  total: number;
}

const rota = (produtoId: string) => '/produtos/' + encodeURIComponent(produtoId) + '/avaliacoes';

export interface Avaliacao {
  id: string;
  autor: string;
  nota: number;
  comentario: string;
  data: string;
}

interface AvaliacaoApi {
  id: number;
  nomeUsuario: string;
  nota: number;
  comentario?: string | null;
  dataCriacao: string;
}

/** Avaliações publicadas do produto, mais recentes primeiro. */
export async function listarAvaliacoes(produtoId: string): Promise<Avaliacao[]> {
  const dados = await requisicao<AvaliacaoApi[] | { items: AvaliacaoApi[] }>(rota(produtoId));
  const lista = Array.isArray(dados) ? dados : dados?.items ?? [];
  return lista
    .map((a) => ({
      id: String(a.id),
      autor: a.nomeUsuario?.trim() || 'Cliente',
      nota: Math.max(0, Math.min(5, Math.round(Number(a.nota) || 0))),
      comentario: a.comentario?.trim() ?? '',
      data: a.dataCriacao,
    }))
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
}

export async function obterResumoAvaliacoes(produtoId: string): Promise<ResumoAvaliacoes> {
  const resumo = await requisicao<{ mediaAvaliacoes: number; totalAvaliacoes: number }>(rota(produtoId) + '/resumo');
  return { media: Number(resumo.mediaAvaliacoes) || 0, total: Number(resumo.totalAvaliacoes) || 0 };
}

/**
 * Envia a avaliação. Se o usuário já avaliou este produto, a API recusa a
 * criação; nesse caso atualiza a avaliação existente (como faz o site).
 * Retorna `true` quando foi uma atualização.
 */
export async function enviarAvaliacao(produtoId: string, nota: number, comentario: string): Promise<boolean> {
  // A API recusa comentário vazio, mas aceita a avaliação só com a nota se o campo não vier.
  const texto = comentario.trim() || undefined;
  try {
    await enviar(rota(produtoId), 'POST', { produtoId: Number(produtoId), nota, comentario: texto });
    return false;
  } catch (erro) {
    const mensagem = (erro as Error).message.toLowerCase();
    const jaAvaliou = erro instanceof ErroApi && (mensagem.includes('ja avaliou') || mensagem.includes('já avaliou'));
    if (!jaAvaliou) throw erro;
    await enviar(rota(produtoId) + '/minha-avaliacao', 'PUT', { nota, comentario: texto });
    return true;
  }
}
