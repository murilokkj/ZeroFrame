const PedidoService = (() => {
    function getUsuarioId() {
        const usuarioId = ZeroFrameApi.getUsuarioId();
        if (!usuarioId) throw new Error("Você precisa estar logado.");
        return usuarioId;
    }

    async function listar() {
        const data = await ZeroFrameApi.request(`/api/usuarios/${getUsuarioId()}/pedidos`);
        return ZeroFrameApi.normalizarLista(data);
    }

    async function obter(pedidoId) {
        return ZeroFrameApi.request(`/api/pedidos/${encodeURIComponent(pedidoId)}`);
    }

    // `itensSelecionados` ([{ id, quantidade }]) compra só parte do carrinho, como no app.
    async function criar(enderecoId, itensSelecionados) {
        const id = Number(enderecoId);
        if (!id) throw new Error("Cadastre ou selecione um endereco antes de finalizar a compra.");

        return ZeroFrameApi.request(`/api/usuarios/${getUsuarioId()}/pedidos`, {
            method: "POST",
            body: itensSelecionados?.length ? { enderecoId: id, itensSelecionados } : { enderecoId: id }
        });
    }

    async function criarAPartirDoCarrinho(enderecoId, itensSelecionados) {
        return criar(enderecoId, itensSelecionados);
    }

    async function adicionarItem(pedidoId, item) {
        const variacaoProdutoId = item?.variacaoProdutoId || item?.variacaoProduto?.id;
        const quantidade = Number(item?.quantidade || 1);

        return ZeroFrameApi.request(`/api/pedidos/${pedidoId}/itens`, {
            method: "POST",
            body: {
                variacaoProdutoId: Number(variacaoProdutoId),
                quantidade
            }
        });
    }

    async function pagar(pedidoId, metodo) {
        return ZeroFrameApi.request(`/api/pedidos/${pedidoId}/pagamento`, {
            method: "POST",
            body: { metodo }
        });
    }

    return { listar, obter, criar, criarAPartirDoCarrinho, adicionarItem, pagar };
})();
