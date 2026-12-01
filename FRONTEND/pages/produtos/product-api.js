document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const produtoId = params.get("id");

    if (!produtoId) return;

    try {
        const produto = await ProdutoService.buscarPorId(produtoId);
        const variacoes = await ProdutoService.listarVariacoes(produtoId).catch(() => []);

        preencherProduto(produto, variacoes);
        configurarCarrinho(produto, variacoes);
        configurarFavorito(produtoId);
        configurarAvaliacoes(produtoId);
        carregarRelacionados(produto);
    } catch (error) {
        const infoContainer = document.querySelector(".main-product-info-container");
        if (infoContainer) {
            infoContainer.textContent = "";
            const titulo = document.createElement("h1");
            titulo.className = "main-product-title";
            titulo.textContent = "Não encontramos este produto.";
            const mensagem = document.createElement("p");
            mensagem.textContent = ZeroFrameApi.tratarErro(error, "Produto indisponível.");
            infoContainer.append(titulo, mensagem);
        }
    }
});

function configurarFavorito(produtoId) {
    const botao = document.getElementById("favorito-produto");
    if (!botao) return;
    const icone = botao.querySelector("i");
    const texto = botao.querySelector("span");
    const atualizar = (favorito) => {
        botao.setAttribute("aria-pressed", String(favorito));
        if (icone) icone.className = favorito ? "fa-solid fa-heart" : "fa-regular fa-heart";
        if (texto) texto.textContent = favorito ? "Adicionado aos favoritos" : "Adicionar aos favoritos";
    };
    if (ZeroFrameApi.getUsuarioId()) {
        FavoritoService.listarIds().then((ids) => atualizar(ids.includes(String(produtoId))))
            .catch((erro) => ZeroFrameApi.notificar(ZeroFrameApi.tratarErro(erro, "Não foi possível carregar os favoritos.")));
    }
    botao.addEventListener("click", async () => {
        if (!ZeroFrameApi.getUsuarioId()) {
            ZeroFrameApi.redirecionarParaLogin("Entre na sua conta para salvar favoritos.");
            return;
        }
        botao.disabled = true;
        try {
            atualizar(await FavoritoService.alternar(produtoId));
        } catch (erro) {
            ZeroFrameApi.notificar(ZeroFrameApi.tratarErro(erro, "Não foi possível atualizar os favoritos."));
        } finally {
            botao.disabled = false;
        }
    });
}

function preencherProduto(produto, variacoes) {
    const categoria = ProdutoService.getCategoria(produto);
    const marca = ProdutoService.getMarca(produto);
    const imagem = ProdutoService.getImagem(produto, "../../assets/products/camisa-over-black.png");
    const preco = ProdutoService.getPreco(produto);

    const categoriaEl = document.querySelector(".main-product-category");
    const tituloEl = document.querySelector(".main-product-title");
    const precoEl = document.querySelector(".main-product-price");
    const metodoEl = document.querySelector(".main-product-price-method");
    const imagens = document.querySelectorAll(".main-product-image");
    const sizeOptions = document.querySelector(".size-options");

    if (categoriaEl) categoriaEl.textContent = `${categoria} - ${marca}`;
    if (tituloEl) tituloEl.textContent = produto.nome || produto.Nome || "Produto Zero Frame";
    if (precoEl) precoEl.textContent = ProdutoService.formatarPreco(preco);
    if (metodoEl) metodoEl.textContent = "no pix ou 10x sem juros";

    const precoOriginal = Number(produto.precoOriginal ?? produto.PrecoOriginal ?? 0);
    const antigoEl = document.querySelector(".main-product-old-price");
    if (antigoEl && precoOriginal > preco) {
        antigoEl.textContent = ProdutoService.formatarPreco(precoOriginal);
        antigoEl.hidden = false;
        document.querySelector(".main-product-pricing")?.classList.add("em-promocao");
    }

    const estoqueEl = document.querySelector(".main-product-stock");
    if (estoqueEl) {
        const estoque = variacoes.reduce((total, variacao) => total + Number(variacao.estoque ?? variacao.Estoque ?? 0), 0);
        estoqueEl.textContent = estoque ? `Estoque: ${estoque}` : "Sem estoque";
    }

    imagens.forEach((img) => {
        img.src = imagem;
        img.alt = produto.nome || produto.Nome || "Produto Zero Frame";
    });

    if (sizeOptions && variacoes.length) {
        sizeOptions.textContent = "";

        variacoes.forEach((variacao, index) => {
            const estoque = Number(variacao.estoque ?? variacao.Estoque ?? 0);
            const button = document.createElement("button");
            button.className = "size-option";
            button.dataset.variacaoId = variacao.id || variacao.Id || variacao.variacaoProdutoId || variacao.VariacaoProdutoId;
            button.dataset.estoque = String(estoque);
            button.dataset.cor = variacao.cor || variacao.Cor || "";
            button.textContent = variacao.tamanho || variacao.Tamanho || `Opção ${index + 1}`;
            button.disabled = estoque <= 0;

            button.type = "button";
            if (button.dataset.cor) button.title = `Cor: ${button.dataset.cor}`;

            if (!sizeOptions.querySelector(".size-option:not(:disabled)") && estoque > 0) {
                button.classList.add("selected");
            }

            sizeOptions.appendChild(button);
        });
    }

    atualizarRotuloTamanho();
}

// "Tamanho: M" (Figma) — acompanha o botão selecionado.
function atualizarRotuloTamanho() {
    const titulo = document.querySelector(".sizes-title");
    const selecionado = document.querySelector(".size-option.selected");
    if (titulo) titulo.textContent = selecionado ? `Tamanho: ${selecionado.textContent}` : "Tamanho:";
}

async function configurarAvaliacoes(produtoId) {
    const summary = document.querySelector(".reviews-summary");
    const list = document.querySelector(".reviews-list");
    const form = document.querySelector(".review-form");

    if (!summary || !list || !form || typeof AvaliacaoService === "undefined") return;

    const campoNota = form.querySelector('input[name="nota"]');
    const estrelas = [...form.querySelectorAll(".review-star")];
    const grupoNota = form.querySelector(".review-stars-input")?.closest(".review-field");
    const definirNota = (valor) => {
        campoNota.value = String(valor);
        estrelas.forEach((estrela) => {
            const ativa = Number(estrela.dataset.nota) <= valor;
            estrela.setAttribute("aria-checked", String(Number(estrela.dataset.nota) === valor));
            estrela.querySelector("i").className = ativa ? "fa-solid fa-star" : "fa-regular fa-star";
        });
        grupoNota?.classList.remove("erro");
    };
    estrelas.forEach((estrela) => estrela.addEventListener("click", () => definirNota(Number(estrela.dataset.nota))));
    form.addEventListener("reset", () => setTimeout(() => definirNota(0)));

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!ZeroFrameApi.estaLogado()) {
            ZeroFrameApi.redirecionarParaLogin("Entre na sua conta para avaliar produtos.");
            return;
        }

        const formData = new FormData(form);
        const nota = Number(formData.get("nota"));
        const comentario = formData.get("comentario")?.toString().trim() || "";

        if (!nota) {
            grupoNota?.classList.add("erro");
            ZeroFrameApi.notificar("Escolha uma nota de 1 a 5 estrelas.");
            return;
        }

        try {
            await AvaliacaoService.criar(produtoId, nota, comentario);
            ZeroFrameApi.notificar("Avaliação enviada com sucesso.", "sucesso");
            form.reset();
            await carregarAvaliacoes(produtoId);
        } catch (error) {
            const mensagem = ZeroFrameApi.tratarErro(error, "Não foi possível enviar a avaliação.");
            if (String(mensagem).toLowerCase().includes("ja avaliou") || String(mensagem).toLowerCase().includes("já avaliou")) {
                try {
                    await AvaliacaoService.atualizarMinha(produtoId, nota, comentario);
                    ZeroFrameApi.notificar("Avaliação atualizada com sucesso.", "sucesso");
                    form.reset();
                    await carregarAvaliacoes(produtoId);
                    return;
                } catch (updateError) {
                    ZeroFrameApi.notificar(ZeroFrameApi.tratarErro(updateError, "Não foi possível atualizar a avaliação."));
                    return;
                }
            }
            ZeroFrameApi.notificar(mensagem);
        }
    });

    await carregarAvaliacoes(produtoId);
}

async function carregarAvaliacoes(produtoId) {
    const summary = document.querySelector(".reviews-summary");
    const list = document.querySelector(".reviews-list");
    const rating = document.querySelector(".main-product-rating-value");
    if (!summary || !list) return;

    summary.textContent = "Carregando avaliações...";
    list.textContent = "";

    try {
        const [avaliacoes, resumo] = await Promise.all([
            AvaliacaoService.listar(produtoId),
            AvaliacaoService.resumo(produtoId).catch(() => null)
        ]);

        const media = resumo?.mediaAvaliacoes ?? resumo?.MediaAvaliacoes ?? 0;
        const total = resumo?.totalAvaliacoes ?? resumo?.TotalAvaliacoes ?? avaliacoes.length;
        summary.textContent = total
            ? `${Number(media).toFixed(1)} de 5 estrelas (${total} avaliação${total === 1 ? "" : "s"})`
            : "Este produto ainda não possui avaliações.";

        if (rating) {
            rating.textContent = total
                ? `${Number(media).toFixed(1).replace(".", ",")} (${total})`
                : "Sem avaliações";
        }

        if (!avaliacoes.length) {
            const empty = document.createElement("p");
            empty.textContent = "Nenhum comentário publicado ainda.";
            list.appendChild(empty);
            return;
        }

        avaliacoes.forEach((avaliacao) => {
            const card = document.createElement("article");
            card.className = "review-card";

            const stars = document.createElement("p");
            stars.className = "review-stars";
            const nota = Number(avaliacao.nota ?? avaliacao.Nota ?? 0);
            stars.textContent = "★".repeat(Math.max(1, Math.round(nota))) + "☆".repeat(Math.max(0, 5 - Math.round(nota)));

            const author = document.createElement("strong");
            author.textContent = avaliacao.nomeUsuario || avaliacao.NomeUsuario || "Cliente";

            const comment = document.createElement("p");
            comment.textContent = avaliacao.comentario || avaliacao.Comentario || "Sem comentário.";

            card.append(stars, author, comment);
            list.appendChild(card);
        });
    } catch (error) {
        summary.textContent = ZeroFrameApi.tratarErro(error, "Erro ao carregar avaliações.");
    }
}

function configurarCarrinho(produto, variacoes) {
    const btn = document.querySelector(".main-add-to-cart-btn");

    async function adicionarProdutoAoCarrinho() {
        if (!ZeroFrameApi.estaLogado()) {
            ZeroFrameApi.redirecionarParaLogin("Entre na sua conta para adicionar produtos ao carrinho.");
            return false;
        }

        const selecionado = document.querySelector(".size-option.selected") || document.querySelector(".size-option:not(:disabled)");
        const variacaoId = selecionado?.dataset?.variacaoId || getPrimeiraVariacaoDisponivel(variacoes)?.id || getPrimeiraVariacaoDisponivel(variacoes)?.Id;

        if (!variacaoId) {
            ZeroFrameApi.notificar("Produto sem variação disponível para compra.");
            return false;
        }

        if (Number(selecionado?.dataset?.estoque ?? 1) <= 0) {
            ZeroFrameApi.notificar("Produto sem estoque suficiente.");
            return false;
        }

        try {
            await CarrinhoService.adicionar({
                variacaoProdutoId: Number(variacaoId),
                quantidade: 1
            });
            return true;
        } catch (error) {
            ZeroFrameApi.notificar(ZeroFrameApi.tratarErro(error, "Não foi possível adicionar o produto ao carrinho."));
            return false;
        }
    }

    btn?.addEventListener("click", async () => {
        const adicionado = await adicionarProdutoAoCarrinho();
        if (adicionado) {
            ZeroFrameApi.notificar("Produto adicionado ao carrinho.", "sucesso");
            window.atualizarCarrinhoBadge?.();
        }
    });

    document.addEventListener("click", (event) => {
        if (!event.target.classList.contains("size-option") || event.target.disabled) return;
        document.querySelectorAll(".size-option").forEach((button) => button.classList.remove("selected"));
        event.target.classList.add("selected");
        atualizarRotuloTamanho();
    });
}

async function carregarRelacionados(produto) {
    const containers = document.querySelectorAll(".products-container");
    if (!containers.length) return;

    try {
        const relacionados = await ProdutoService.listar({
            Categoria: ProdutoService.getCategoria(produto)
        });

        if (!relacionados.length) return;

        containers.forEach((container) => {
            container.textContent = "";
            relacionados.slice(0, 7).forEach((item) => {
                container.appendChild(ProdutoService.criarCard(item, {
                    productPath: "../../pages/produtos/product.html",
                    fallbackImage: "../../assets/products/camisa-over-black.png"
                }));
            });
        });
    } catch {
        // Produtos relacionados são opcionais; a compra do produto atual continua funcionando.
    }
}

function getPrimeiraVariacaoDisponivel(variacoes) {
    return variacoes.find((variacao) => Number(variacao.estoque ?? variacao.Estoque ?? 0) > 0);
}
