/*
  PÁGINA DO PEDIDO (Figma: claro 689:1949 / escuro 689:2104)

  Mesmas regras da tela do app (mobile/src/app/pedido/[id].tsx):
  - Etapas: Pedido recebido → Preparando para saída → Saiu para entrega → Entregue;
  - Concluída: círculo marrom com ✓ e data; atual em negrito; pendente vazada;
  - Cancelado: "Pedido recebido" e "Pedido cancelado".
*/
const IMAGEM_PADRAO_PEDIDO = "../../assets/logo zf.png";
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const STATUS = {
    Pendente: { chave: "pendente", rotulo: "Pendente", concluidas: 1 },
    PreparandoParaSaida: { chave: "preparando", rotulo: "Preparando", concluidas: 2 },
    SaiuParaEntrega: { chave: "saiu_para_entrega", rotulo: "Saiu para entrega", concluidas: 3 },
    Entregue: { chave: "entregue", rotulo: "Entregue", concluidas: 4 },
    Cancelado: { chave: "cancelado", rotulo: "Cancelado", concluidas: 1 }
};

document.addEventListener("DOMContentLoaded", async () => {
    if (!ZeroFrameApi.protegerPagina()) return;

    const conteudo = document.querySelector(".pedido-conteudo");
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
        mostrarVazio(conteudo, "Pedido não informado.");
        return;
    }

    try {
        const pedido = await PedidoService.obter(id);
        if (!pedido) {
            mostrarVazio(conteudo, "Pedido não encontrado :(");
            return;
        }
        document.title = `Pedido ${numeroPedido(pedido.id ?? pedido.Id)} | Zero Frame`;
        renderizarPedido(conteudo, pedido, params.get("novo") === "1");
    } catch (error) {
        mostrarVazio(conteudo, ZeroFrameApi.tratarErro(error, "Não foi possível carregar o pedido."));
    }
});

function renderizarPedido(conteudo, pedido, novo) {
    const id = pedido.id ?? pedido.Id;
    const status = STATUS[pedido.status ?? pedido.Status] ?? STATUS.Pendente;
    const itens = pedido.itens ?? pedido.Itens ?? [];
    const endereco = pedido.endereco ?? pedido.Endereco;
    const criadoEm = pedido.dataPedido ?? pedido.DataPedido;

    conteudo.textContent = "";

    if (novo) {
        conteudo.appendChild(el("p", "pedido-aviso", "Pedido criado com sucesso! Acompanhe o status por aqui."));
    }

    // Título
    const titulo = el("div", "pedido-titulo");
    titulo.append(
        el("h1", "pedido-numero", `Pedido ${numeroPedido(id)}`),
        el("p", "pedido-data", `Feito em ${formatarDataNumerica(criadoEm)}`)
    );
    conteudo.appendChild(titulo);

    // Status + linha do tempo
    const cardStatus = el("section", "zf-card pedido-card pedido-status");
    cardStatus.setAttribute("aria-label", "Status do pedido");
    cardStatus.append(
        el("h2", "pedido-status-titulo", status.rotulo),
        el("p", "pedido-status-frase", frasePedido(pedido, status)),
        criarLinhaDoTempo(pedido, status)
    );
    conteudo.appendChild(cardStatus);

    // Itens
    conteudo.appendChild(el("h2", "zf-section-label", "ITENS"));
    const listaItens = el("ul", "pedido-itens");
    itens.forEach((item) => listaItens.appendChild(criarItem(item)));
    conteudo.appendChild(listaItens);

    // Endereço
    if (endereco && (endereco.rua || endereco.Rua)) {
        conteudo.appendChild(el("h2", "zf-section-label", "ENDEREÇO"));
        const cardEndereco = el("section", "zf-card pedido-card pedido-endereco");
        const icone = el("i", "fa-solid fa-location-dot pedido-endereco-icone");
        icone.setAttribute("aria-hidden", "true");
        const info = el("div", "pedido-endereco-info");
        const complemento = [endereco.complemento ?? endereco.Complemento, endereco.bairro ?? endereco.Bairro].filter(Boolean).join(" - ");
        info.append(
            el("p", "pedido-endereco-titulo", "Entregar em"),
            el("p", "pedido-endereco-rua", `${endereco.rua ?? endereco.Rua}, ${endereco.numero ?? endereco.Numero}`),
            el("p", "pedido-endereco-linha", complemento),
            el("p", "pedido-endereco-linha", `${endereco.cidade ?? endereco.Cidade} - ${endereco.estado ?? endereco.Estado} - ${endereco.cep ?? endereco.Cep}`)
        );
        cardEndereco.append(icone, info);
        conteudo.appendChild(cardEndereco);
    }

    // Resumo de valores
    conteudo.appendChild(criarResumo(pedido, itens));

    // Ajuda
    const ajuda = document.createElement("a");
    ajuda.className = "zf-btn zf-btn-block pedido-ajuda";
    ajuda.href = `../suporte/suporte.html?categoria=pedido&pedido=${encodeURIComponent(id)}&assunto=${encodeURIComponent(`Pedido ${numeroPedido(id)}`)}`;
    ajuda.textContent = "preciso de ajuda com este pedido";
    conteudo.appendChild(ajuda);
}

function criarLinhaDoTempo(pedido, status) {
    const criadoEm = pedido.dataPedido ?? pedido.DataPedido;
    const entregueEm = pedido.dataEntrega ?? pedido.DataEntrega;
    const previsao = pedido.previsaoEntrega ?? pedido.PrevisaoEntrega;

    let etapas;
    if (status.chave === "cancelado") {
        etapas = [
            { rotulo: "Pedido recebido", detalhe: formatarDiaHora(criadoEm), concluida: true },
            { rotulo: "Pedido cancelado", concluida: false }
        ];
    } else {
        const datas = [criadoEm, null, null, entregueEm];
        etapas = ["Pedido recebido", "Preparando para saída", "Saiu para entrega", "Entregue"].map((rotulo, i) => {
            const concluida = i < status.concluidas;
            let detalhe = "";
            if (concluida && datas[i]) detalhe = formatarDiaHora(datas[i]);
            else if (i === 3 && previsao) detalhe = `Previsão de entrega: ${formatarDiaMes(previsao)}`;
            return { rotulo, detalhe, concluida };
        });
    }

    const indiceAtual = etapas.filter((etapa) => etapa.concluida).length - 1;
    const lista = el("ol", "pedido-etapas");

    etapas.forEach((etapa, i) => {
        const ultima = i === etapas.length - 1;
        const proximaConcluida = etapas[i + 1]?.concluida;
        const item = el("li", "pedido-etapa");
        if (etapa.concluida) item.classList.add("concluida");
        if (i === indiceAtual) item.classList.add("atual");

        const marcador = el("span", "pedido-etapa-marcador");
        marcador.setAttribute("aria-hidden", "true");
        const circulo = el("span", "pedido-etapa-circulo");
        if (etapa.concluida) circulo.innerHTML = '<i class="fa-solid fa-check"></i>';
        marcador.appendChild(circulo);
        if (!ultima) {
            // Linha grossa entre etapas concluídas; fina até uma pendente.
            marcador.appendChild(el("span", `pedido-etapa-linha${etapa.concluida && proximaConcluida ? " cheia" : ""}`));
        }

        const textos = el("div", "pedido-etapa-textos");
        textos.appendChild(el("p", "pedido-etapa-rotulo", etapa.rotulo));
        if (etapa.detalhe) textos.appendChild(el("p", "pedido-etapa-detalhe", etapa.detalhe));

        const leitor = el("span", "sr-only", etapa.concluida ? " (concluída)" : " (pendente)");
        textos.firstChild.appendChild(leitor);

        item.append(marcador, textos);
        lista.appendChild(item);
    });

    return lista;
}

function criarItem(item) {
    const produto = item.produto ?? item.Produto ?? {};
    const nome = item.nomeProduto ?? item.NomeProduto ?? produto.nome ?? "Produto Zero Frame";
    const quantidade = Number(item.quantidade ?? item.Quantidade ?? 1);
    const preco = Number(item.precoUnitario ?? item.PrecoUnitario ?? 0);
    const tamanho = item.tamanho ?? item.Tamanho ?? "";
    const cor = item.cor ?? item.Cor ?? "";
    const produtoId = item.produtoId ?? item.ProdutoId ?? produto.produtoId;

    const li = el("li", "zf-card pedido-card pedido-item");

    const link = document.createElement("a");
    link.href = produtoId ? `../produtos/product.html?id=${encodeURIComponent(produtoId)}` : "#";
    link.className = "pedido-item-foto";
    const img = document.createElement("img");
    img.src = ProdutoService.getImagem({ imagemUrl: item.imagemUrl ?? item.ImagemUrl ?? produto.imagemUrl }, IMAGEM_PADRAO_PEDIDO);
    img.alt = nome;
    img.onerror = () => {
        img.onerror = null;
        img.src = IMAGEM_PADRAO_PEDIDO;
    };
    link.appendChild(img);

    const info = el("div", "pedido-item-info");
    const variacao = [tamanho && `Tamanho: ${tamanho}`, cor && `Cor: ${cor}`, `Qtde: ${quantidade}`].filter(Boolean).join(" - ");
    info.append(
        el("p", "pedido-item-nome", nome),
        el("p", "pedido-item-variacao", variacao),
        el("p", "pedido-item-preco", ProdutoService.formatarPreco(preco * quantidade))
    );

    li.append(link, info);
    return li;
}

function criarResumo(pedido, itens) {
    const valor = (...chaves) => {
        for (const chave of chaves) {
            const numero = Number(pedido[chave]);
            if (Number.isFinite(numero)) return numero;
        }
        return 0;
    };
    const subtotalItens = itens.reduce((soma, item) => soma + Number(item.subtotal ?? item.Subtotal ?? 0), 0);
    const subtotal = valor("subtotal", "Subtotal") || subtotalItens;
    const desconto = valor("desconto", "Desconto");
    const frete = valor("valorFrete", "ValorFrete", "frete", "Frete");
    const total = valor("valorTotalComFrete", "ValorTotalComFrete") || Math.max(0, subtotal - desconto + frete);

    const card = el("section", "zf-card pedido-card pedido-resumo");
    card.setAttribute("aria-label", "Resumo de valores");
    const linhas = el("div", "pedido-resumo-linhas");
    [
        ["Subtotal:", ProdutoService.formatarPreco(subtotal)],
        ["Desconto:", ProdutoService.formatarPreco(desconto)],
        ["Envio:", frete > 0 ? ProdutoService.formatarPreco(frete) : "Grátis"]
    ].forEach(([rotulo, texto]) => {
        const linha = el("div", "pedido-resumo-linha");
        linha.append(el("span", "", rotulo), el("span", "", texto));
        linhas.appendChild(linha);
    });

    const totalLinha = el("div", "pedido-resumo-linha pedido-resumo-total");
    totalLinha.append(el("span", "", "Total:"), el("span", "", ProdutoService.formatarPreco(total)));

    card.append(linhas, el("hr", "pedido-resumo-divisoria"), totalLinha);
    return card;
}

function frasePedido(pedido, status) {
    const previsao = pedido.previsaoEntrega ?? pedido.PrevisaoEntrega;
    const entregueEm = pedido.dataEntrega ?? pedido.DataEntrega ?? pedido.dataPedido ?? pedido.DataPedido;
    switch (status.chave) {
        case "pendente": return "Aguardando confirmação de pagamento";
        case "preparando": return "Estamos separando seus produtos";
        case "saiu_para_entrega": return previsao ? `Previsão de entrega: ${formatarDataCurta(previsao)}` : "Seu pedido está a caminho";
        case "entregue": return `Entregue em ${formatarDataCurta(entregueEm)}`;
        case "cancelado": return "Este pedido foi cancelado";
        default: return "";
    }
}

function mostrarVazio(conteudo, mensagem) {
    conteudo.textContent = "";
    const box = el("div", "pedido-vazio");
    const icone = el("i", "fa-solid fa-ghost");
    icone.setAttribute("aria-hidden", "true");
    const voltar = document.createElement("a");
    voltar.href = "./pedidos.html";
    voltar.className = "zf-btn";
    voltar.textContent = "Ver meus pedidos";
    box.append(icone, el("p", "", mensagem), voltar);
    conteudo.appendChild(box);
}

function el(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

const doisDigitos = (n) => String(n).padStart(2, "0");
const numeroPedido = (id) => `#${String(id ?? "").padStart(4, "0")}`;

function formatarDataNumerica(data) {
    if (!data) return "-";
    const d = new Date(data);
    return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function formatarDataCurta(data) {
    const d = new Date(data);
    return `${doisDigitos(d.getDate())} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
}

function formatarDiaHora(data) {
    const d = new Date(data);
    return `${doisDigitos(d.getDate())} ${MESES[d.getMonth()]}, ${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
}

function formatarDiaMes(data) {
    const d = new Date(data);
    return `${doisDigitos(d.getDate())} ${MESES[d.getMonth()]}`;
}
