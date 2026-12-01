/**
 * Seção "AVALIAÇÃO" da tela do produto (Figma: claro 689:1657 / escuro 538:1330).
 *
 * - Título + linha divisória (mesmo cabeçalho das outras seções);
 * - "Nota": 5 estrelas tocáveis (16px, 5px de espaço);
 * - "Comentário": caixa de texto de 192px de altura;
 * - "Enviar avaliação": botão principal de 48px.
 *
 * - Abaixo, "Ver avaliações" (Figma 709:1281 / 709:1294): "4.5 de 5 estrelas
 *   (2 avaliações)" e um card por comentário (estrelas, autor e texto).
 *
 * Usa a mesma API do site: quem já avaliou tem a avaliação atualizada.
 * Sem login, o botão leva para a tela de entrar.
 */
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';

import {
  enviarAvaliacao,
  listarAvaliacoes,
  obterResumoAvaliacoes,
  type Avaliacao,
  type ResumoAvaliacoes,
} from '../services/avaliacoesService';
import { useToken } from '../services/sessao';
import { useTema } from '../theme/TemaContext';
import { iconesComuns } from '../theme/icones';
import { fontes } from '../theme/tipografia';
import { avisar } from '../utils/avisos';
import { Icone } from './Icone';
import { CabecalhoSecao } from './SecaoProdutos';
import { Text } from './Texto';

const NOTAS = [1, 2, 3, 4, 5];

interface SecaoAvaliacaoProps {
  produtoId: string;
  /** Recebe média e total sempre que as avaliações são (re)carregadas. */
  aoAtualizarResumo?: (resumo: ResumoAvaliacoes) => void;
}

export function SecaoAvaliacao({ produtoId, aoAtualizarResumo }: SecaoAvaliacaoProps) {
  const { cores, tema } = useTema();
  const estrelaVazia = tema === 'escuro' ? iconesComuns.estrelaContornoEscuro : iconesComuns.estrelaContorno;
  const logado = Boolean(useToken());
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erroNota, setErroNota] = useState(false);
  // `undefined` = carregando, `null` = erro ao carregar
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[] | null | undefined>(undefined);
  const [resumo, setResumo] = useState<ResumoAvaliacoes | null>(null);

  const buscar = useCallback(
    () => Promise.all([listarAvaliacoes(produtoId), obterResumoAvaliacoes(produtoId)]),
    [produtoId],
  );

  const aplicar = useCallback(
    ([lista, dadosResumo]: [Avaliacao[], ResumoAvaliacoes]) => {
      setAvaliacoes(lista);
      setResumo(dadosResumo);
      aoAtualizarResumo?.(dadosResumo);
    },
    [aoAtualizarResumo],
  );

  // Recarrega depois de enviar uma avaliação.
  const carregar = () => buscar().then(aplicar).catch(() => setAvaliacoes(null));

  useEffect(() => {
    let ativo = true;
    buscar()
      .then((dados) => ativo && aplicar(dados))
      .catch(() => ativo && setAvaliacoes(null));
    return () => {
      ativo = false;
    };
  }, [buscar, aplicar]);

  async function enviar() {
    if (!logado) {
      router.push('/login');
      return;
    }
    if (!nota) {
      setErroNota(true);
      return;
    }
    setEnviando(true);
    try {
      const atualizou = await enviarAvaliacao(produtoId, nota, comentario);
      avisar(atualizou ? 'Avaliação atualizada' : 'Avaliação enviada', 'Obrigado por contar o que achou do produto.');
      setNota(0);
      setComentario('');
      await carregar();
    } catch (erro) {
      avisar('Não foi possível enviar a avaliação', (erro as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View style={estilos.secao}>
      <CabecalhoSecao titulo="AVALIAÇÃO" />

      <View style={estilos.grupo}>
        <Text style={[estilos.rotulo, { color: erroNota ? cores.erro : cores.texto }]}>
          {erroNota ? 'Escolha uma nota' : 'Nota'}
        </Text>
        <View style={estilos.estrelas} accessibilityRole="radiogroup" accessibilityLabel="Nota de 1 a 5 estrelas">
          {NOTAS.map((valor) => (
            <Pressable
              key={valor}
              onPress={() => {
                setNota(valor);
                setErroNota(false);
              }}
              hitSlop={4}
              accessibilityRole="radio"
              accessibilityLabel={`${valor} ${valor === 1 ? 'estrela' : 'estrelas'}`}
              accessibilityState={{ checked: nota === valor }}
              aria-checked={nota === valor}
            >
              <Icone
                fonte={valor <= nota ? iconesComuns.estrela : estrelaVazia}
                largura={16}
                altura={16}
              />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={estilos.grupo}>
        <Text style={[estilos.rotulo, { color: cores.texto }]}>Comentário</Text>
        <TextInput
          value={comentario}
          onChangeText={setComentario}
          placeholder="Conte o que achou do produto"
          placeholderTextColor={cores.placeholder}
          multiline
          maxLength={500}
          textAlignVertical="top"
          accessibilityLabel="Comentário"
          style={[estilos.campo, { backgroundColor: cores.cardFundo, borderColor: cores.borda, color: cores.texto }]}
        />
      </View>

      <Pressable
        onPress={enviar}
        disabled={enviando}
        accessibilityRole="button"
        style={({ pressed }) => [
          estilos.botao,
          { backgroundColor: cores.secundario, borderColor: cores.borda, opacity: pressed || enviando ? 0.85 : 1 },
        ]}
      >
        {enviando ? (
          <ActivityIndicator color="#F5EBE0" />
        ) : (
          <Text style={estilos.textoBotao}>{logado ? 'Enviar avaliação' : 'Entre para avaliar'}</Text>
        )}
      </Pressable>

      {/* Ver avaliações */}
      <View style={estilos.lista}>
        {avaliacoes === undefined ? (
          <ActivityIndicator color={cores.secundario} />
        ) : avaliacoes === null ? (
          <Text style={[estilos.resumo, { color: cores.placeholder }]}>Não foi possível carregar as avaliações.</Text>
        ) : avaliacoes.length === 0 ? (
          <Text style={[estilos.resumo, { color: cores.placeholder }]}>Este produto ainda não possui avaliações.</Text>
        ) : (
          <>
            <Text style={[estilos.resumo, { color: cores.texto }]} accessibilityRole="header">
              {textoResumo(resumo, avaliacoes.length)}
            </Text>
            {avaliacoes.map((avaliacao) => (
              <CardAvaliacao key={avaliacao.id} avaliacao={avaliacao} />
            ))}
          </>
        )}
      </View>
    </View>
  );
}

/** "4.5 de 5 estrelas (2 avaliações)" — mesmo texto do Figma. */
function textoResumo(resumo: ResumoAvaliacoes | null, quantidade: number) {
  const total = resumo?.total || quantidade;
  const media = (resumo?.media ?? 0).toFixed(1);
  return `${media} de 5 estrelas (${total} ${total === 1 ? 'avaliação' : 'avaliações'})`;
}

/** Card de uma avaliação (Figma: "Card avaliação"): fundo `secundario`, texto creme. */
function CardAvaliacao({ avaliacao }: { avaliacao: Avaliacao }) {
  const { cores } = useTema();
  return (
    <View
      style={[estilos.card, { backgroundColor: cores.secundario, borderColor: cores.borda }]}
      accessible
      accessibilityLabel={`${avaliacao.autor}, ${avaliacao.nota} de 5 estrelas. ${avaliacao.comentario}`}
    >
      <View style={estilos.estrelasCard}>
        {NOTAS.map((valor) => (
          <Icone
            key={valor}
            fonte={valor <= avaliacao.nota ? iconesComuns.estrelaCard : iconesComuns.estrelaVaziaCard}
            largura={14}
            altura={14}
          />
        ))}
      </View>
      <Text style={estilos.autor}>{avaliacao.autor}</Text>
      {avaliacao.comentario ? <Text style={estilos.comentario}>{avaliacao.comentario}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  secao: {
    paddingHorizontal: 16,
    paddingTop: 24,
    gap: 16,
  },
  grupo: {
    gap: 8,
  },
  rotulo: {
    fontFamily: fontes.regular,
    fontSize: 16,
  },
  estrelas: {
    flexDirection: 'row',
    gap: 5,
  },
  campo: {
    height: 192,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontFamily: fontes.regular,
    fontSize: 14,
  },
  botao: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lista: {
    gap: 8,
  },
  resumo: {
    fontFamily: fontes.regular,
    fontSize: 16,
  },
  card: {
    padding: 16,
    gap: 4,
    borderWidth: 1,
    borderRadius: 10,
  },
  estrelasCard: {
    flexDirection: 'row',
    gap: 4,
  },
  autor: {
    fontFamily: fontes.semiBold,
    fontSize: 14,
    color: '#F5EBE0', // Figma: inputs-e-botões/texto-botão-colorido, fixo nos dois temas
  },
  comentario: {
    fontFamily: fontes.regular,
    fontSize: 14,
    color: '#F5EBE0',
  },
  textoBotao: {
    fontFamily: fontes.regular,
    fontSize: 16,
    color: '#F5EBE0', // Figma: inputs-e-botões/texto-botão-colorido, fixo nos dois temas
  },
});
