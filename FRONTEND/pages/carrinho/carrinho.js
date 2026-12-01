/*
  CARRINHO (Figma: claro 223:740 / escuro 689:2408)

  - Cada item: caixa de seleção, foto 128px, categoria, nome, preço
    (vermelho + preço antigo riscado em promoção), lixeira e controle de quantidade;
  - Resumo: quantos itens estão selecionados, fotos, valores e "Finalizar compra";
  - A compra envia só os itens selecionados (mesmo comportamento do app).
*/
const IMAGEM_PADRAO = "../../assets/logo zf.png";

document.addEventListener("DOMContentLoaded", async () => {
    if (!ZeroFrameApi.protegerPagina()) return;

    const lista = document.querySelector(".carrinho-itens-container");
    const resumo = document.querySelector(".carrinho-summary");
    const finalizarBtn = document.querySelector(".finalizar-compra-button");
    const finalizarTexto = document.querySelector(".finalizar-texto");
    let carrinhoAtual = null;
    let itensAtuais = [];
    // Itens desmarcados (por id). Guardar os desmarcados faz itens novos já virem marcados.
    const desmarcados = new Set();
    let finalizando = false;

    await carregarCarrinho();
    window.addEventListener("pageshow", (event) => {
        if (event.persisted) carregarCarrinho();
    });
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && !finalizando) carregarCarrinho();
    });

    lista?.addEventListener("click", async (event) => {
        const removerBtn = event.target.closest("[data-remover-item]");
        const passoBtn = event.target.closest("[data-passo]");

        if (removerBtn) {
            removerBtn.disabled = true;
            try {
                await CarrinhoService.remover(removerBtn.dataset.removerItem);
                desmarcados.delete(String(removerBtn.dataset.removerItem));
                await carregarCarrinho();
                window.atualizarCarrinhoBadge?.();
            } catch (error) {
                removerBtn.disabled = false;
                mostrarErro(error, "Não foi possível remover o item.");
            }
            return;
        }

        if (passoBtn) {
            const dados = itensAtuais.map(normalizarItem).find((item) => String(item.itemId) === passoBtn.dataset.itemId);
            if (!dados) return;
            const quantidade = dados.quantidade + Number(passoBtn.dataset.passo);
            if (quantidade < 1) return;

            passoBtn.disabled = true;
            try {
                await CarrinhoService.atualizar(dados.itemId, {
                    variacaoProdutoId: Number(dados.variacaoId),
                    quantidade
                });
                await carregarCarrinho();
                window.atualizarCarrinhoBadge?.();
            } catch (error) {
                mostrarErro(error, "Não foi possível atualizar a quantidade.");
                await carregarCarrinho();
            }
        }
    });

    lista?.addEventListener("change", (event) => {
        if (!event.target.matches(".carrinho-item-checkbox")) return;
        const id = String(event.target.dataset.itemId);
        if (event.target.checked) desmarcados.delete(id);
        else desmarcados.add(id);
        renderizarResumo();
    });

    finalizarBtn?.addEventListener("click", finalizarCompra);

    async function carregarCarrinho() {
        if (!lista) return;

        if (!itensAtuais.length) ZeroFrameApi.mostrarMensagem(lista, "Carregando carrinho...");

        try {
            carrinhoAtual = await CarrinhoService.obter();
            itensAtuais = CarrinhoService.getItens(carrinhoAtual);
        } catch (error) {
            carrinhoAtual = null;
            itensAtuais = [];
            ZeroFrameApi.mostrarMensagem(lista, ZeroFrameApi.tratarErro(error, "Erro ao carregar carrinho."));
            renderizarResumo();
            return;
        }
        renderizarItens();
        renderizarResumo();
    }

    function renderizarItens() {
        lista.textContent = "";

        if (!itensAtuais.length) {
            ZeroFrameApi.mostrarMensagem(lista, "Seu carrinho está vazio.");
            return;
        }

        itensAtuais.forEach((item) => {
            const dados = normalizarItem(item);
            const card = document.createElement("li");
            card.className = "carrinho-item-card zf-card";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "carrinho-item-checkbox";
            checkbox.checked = !desmarcados.has(String(dados.itemId));
            checkbox.dataset.itemId = dados.itemId;
            checkbox.setAttribute("aria-label", `Selecionar ${dados.nome}`);

            const link = document.createElement("a");
            link.className = "carrinho-item-link";
            link.href = dados.produtoId ? `../produtos/product.html?id=${encodeURIComponent(dados.produtoId)}` : "#";

            const image = document.createElement("img");
            image.src = dados.imagem;
            image.alt = dados.nome;
            image.className = "carrinho-item-image";
            image.onerror = () => {
                image.onerror = null;
                image.src = IMAGEM_PADRAO;
            };
            link.appendChild(image);

            const details = document.createElement("div");
            details.className = "carrinho-item-details";

            const categoria = document.createElement("p");
            categoria.className = "carrinho-item-categoria";
            categoria.textContent = `${dados.categoria} - ${dados.marca}`;

            const nome = document.createElement("h2");
            nome.className = "carrinho-item-nome";
            nome.textContent = dados.nome;

            const variacao = document.createElement("p");
            variacao.className = "carrinho-item-variacao";
            variacao.textContent = dados.variacao;

            const precos = document.createElement("div");
            precos.className = "carrinho-item-precos";
            const preco = document.createElement("p");
            preco.className = "carrinho-item-price";
            preco.textContent = ProdutoService.formatarPreco(dados.preco);
            precos.appendChild(preco);
            if (dados.precoOriginal > dados.preco) {
                preco.classList.add("em-promocao");
                const antigo = document.createElement("p");
                antigo.className = "carrinho-item-precoanterior";
                antigo.textContent = ProdutoService.formatarPreco(dados.precoOriginal);
                precos.appendChild(antigo);
            }

            details.append(categoria, nome);
            if (dados.variacao) details.appendChild(variacao);
            details.appendChild(precos);

            const controles = document.createElement("div");
            controles.className = "carrinho-item-controles";

            const remover = document.createElement("button");
            remover.type = "button";
            remover.className = "carrinho-btn-remover";
            remover.dataset.removerItem = dados.itemId;
            remover.setAttribute("aria-label", `Remover ${dados.nome}`);
            remover.innerHTML = '<i class="fa-regular fa-trash-can" aria-hidden="true"></i>';

            const quantidade = document.createElement("div");
            quantidade.className = "carrinho-quantidade";
            quantidade.setAttribute("role", "group");
            quantidade.setAttribute("aria-label", "Quantidade");

            const menos = criarPasso(dados.itemId, -1, "Diminuir quantidade", "fa-minus");
            menos.disabled = dados.quantidade <= 1;
            const valor = document.createElement("span");
            valor.className = "carrinho-quantidade-valor";
            valor.textContent = String(dados.quantidade);
            valor.setAttribute("aria-live", "polite");
            const mais = criarPasso(dados.itemId, 1, "Aumentar quantidade", "fa-plus");

            quantidade.append(menos, valor, mais);
            controles.append(remover, quantidade);

            const produto = document.createElement("div");
            produto.className = "carrinho-item-produto";
            produto.append(checkbox, link, details);

            card.append(produto, controles);
            lista.appendChild(card);
        });
    }

    function criarPasso(itemId, passo, rotulo, icone) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "carrinho-quantidade-btn";
        botao.dataset.passo = String(passo);
        botao.dataset.itemId = String(itemId);
        botao.setAttribute("aria-label", rotulo);
        botao.innerHTML = `<i class="fa-solid ${icone}" aria-hidden="true"></i>`;
        return botao;
    }

    function itensSelecionados() {
        return itensAtuais.filter((item) => !desmarcados.has(String(normalizarItem(item).itemId)));
    }

    function renderizarResumo() {
        if (!resumo) return;

        const selecionados = itensSelecionados();
        const totais = CarrinhoService.calcularTotais(selecionados);
        const subtotalApi = numeroSeguro(carrinhoAtual?.subtotal ?? carrinhoAtual?.Subtotal);
        const freteApi = numeroSeguro(carrinhoAtual?.frete ?? carrinhoAtual?.Frete ?? carrinhoAtual?.valorFrete ?? carrinhoAtual?.ValorFrete);
        // O frete da API é um percentual do subtotal: aplica a mesma proporção à seleção.
        const frete = subtotalApi > 0 ? freteApi * ((totais.subtotal - totais.desconto) / subtotalApi) : 0;
        const subtotal = totais.subtotal - totais.desconto;
        const quantidade = selecionados.reduce((soma, item) => soma + normalizarItem(item).quantidade, 0);

        resumo.querySelector(".carrinho-selecionados").textContent =
            `${quantidade} ${quantidade === 1 ? "item selecionado" : "itens selecionados"}`;
        resumo.querySelector(".total-itens p:last-child").textContent = ProdutoService.formatarPreco(totais.subtotal);
        resumo.querySelector(".total-desconto p:last-child").textContent = ProdutoService.formatarPreco(totais.desconto);
        resumo.querySelector(".subtotal p:last-child").textContent = ProdutoService.formatarPreco(subtotal);
        resumo.querySelector(".frete p:last-child").textContent = frete > 0.004 ? ProdutoService.formatarPreco(frete) : "Grátis";
        resumo.querySelector(".total-geral p:last-child").textContent = ProdutoService.formatarPreco(Math.max(0, subtotal + frete));

        const fotos = resumo.querySelector(".carrinho-summary-fotos");
        fotos.textContent = "";
        selecionados.slice(0, 4).forEach((item) => {
            const dados = normalizarItem(item);
            const li = document.createElement("li");
            const img = document.createElement("img");
            img.src = dados.imagem;
            img.alt = "";
            img.onerror = () => {
                img.onerror = null;
                img.src = IMAGEM_PADRAO;
            };
            li.appendChild(img);
            fotos.appendChild(li);
        });
        if (selecionados.length > 4) {
            const extra = document.createElement("li");
            extra.className = "carrinho-summary-extra";
            extra.textContent = `+${selecionados.length - 4}`;
            fotos.appendChild(extra);
        }

        if (finalizarBtn && !finalizando) finalizarBtn.disabled = !selecionados.length;
    }

    async function finalizarCompra() {
        if (finalizando) return;
        const selecionados = itensSelecionados();
        if (!selecionados.length) {
            ZeroFrameApi.notificar("Selecione ao menos um item para finalizar a compra.");
            return;
        }

        try {
            finalizando = true;
            finalizarBtn.disabled = true;
            finalizarTexto.textContent = "Finalizando...";

            // O checkout usa o endereço cadastrado como validação mínima antes de criar o pedido.
            const endereco = await EnderecoService.obterPrincipal();
            if (!endereco) {
                ZeroFrameApi.notificar("Cadastre um endereço antes de finalizar a compra.");
                window.location.href = "../meus-enderecos/enderecos.html";
                return;
            }

            const enderecoId = endereco.id || endereco.Id || endereco.enderecoId || endereco.EnderecoId;
            const todos = selecionados.length === itensAtuais.length;
            const pedido = await PedidoService.criarAPartirDoCarrinho(
                enderecoId,
                todos ? undefined : selecionados.map((item) => {
                    const dados = normalizarItem(item);
                    return { id: Number(dados.itemId), quantidade: dados.quantidade };
                })
            );
            window.atualizarCarrinhoBadge?.();
            const pedidoId = pedido?.id || pedido?.Id || pedido?.pedidoId || "";
            window.location.href = pedidoId
                ? `../meus-pedidos/pedido.html?id=${encodeURIComponent(pedidoId)}&novo=1`
                : "../meus-pedidos/pedidos.html";
        } catch (error) {
            mostrarErro(error, "Não foi possível finalizar o pedido.");
        } finally {
            finalizando = false;
            if (finalizarBtn) {
                finalizarTexto.textContent = "Finalizar compra";
                renderizarResumo();
            }
        }
    }

    function normalizarItem(item) {
        const produto = item.produto || item.Produto || item.variacaoProduto?.produto || item.VariacaoProduto?.Produto || {};
        const nome = item.nomeProduto || item.NomeProduto || produto.nome || produto.Nome || "Produto Zero Frame";
        const preco = numeroSeguro(item.precoUnitario ?? item.PrecoUnitario ?? produto.precoFinal ?? produto.PrecoFinal ?? produto.preco ?? produto.Preco);
        const precoOriginal = numeroSeguro(item.precoOriginalUnitario ?? item.PrecoOriginalUnitario ?? preco);
        const quantidade = numeroSeguro(item.quantidade ?? item.Quantidade ?? 1) || 1;
        const imagem = item.imagemUrl || item.ImagemUrl || produto.imagemUrl || produto.ImagemUrl || produto.imagem || produto.Imagem;
        const tamanho = item.tamanho || item.Tamanho || "";
        const cor = item.cor || item.Cor || "";

        return {
            itemId: item.id || item.Id || item.itemCarrinhoId || item.ItemCarrinhoId,
            produtoId: item.produtoId || item.ProdutoId || produto.id || produto.Id,
            variacaoId: item.variacaoProdutoId || item.VariacaoProdutoId || item.variacaoProduto?.id || item.VariacaoProduto?.Id,
            nome,
            preco,
            precoOriginal,
            quantidade,
            imagem: ProdutoService.getImagem({ imagemUrl: imagem }, IMAGEM_PADRAO),
            categoria: item.categoriaNome || item.CategoriaNome || produto.categoria?.nome || produto.Categoria?.Nome || "Produto",
            marca: item.marca || item.Marca || item.origem || item.Origem || produto.marca || produto.Marca || "Zero Frame",
            variacao: [tamanho && `Tamanho: ${tamanho}`, cor && `Cor: ${cor}`].filter(Boolean).join(" | ")
        };
    }

    function numeroSeguro(valor) {
        const numero = Number(valor);
        return Number.isFinite(numero) ? numero : 0;
    }

    function mostrarErro(error, fallback) {
        ZeroFrameApi.notificar(ZeroFrameApi.tratarErro(error, fallback));
    }
});
