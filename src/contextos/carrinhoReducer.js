import { arredondarQuantidade, validarQuantidade } from "../util/quantidade.js";

export const CHAVE_CARRINHO = "agrofeira-carrinho";

// Função inicializadora do useReducer: o carrinho guardado, ou um carrinho vazio
export function lerCarrinho() {
  try {
    const texto = localStorage.getItem(CHAVE_CARRINHO);
    return texto === null ? [] : JSON.parse(texto);
  } catch {
    return [];
  }
}

// O estado é uma lista de itens. Cada item guarda um retrato do produto
// no momento da compra: se o preço mudar depois, o item não muda.
export function carrinhoReducer(itens, acao) {
  switch (acao.tipo) {
    case "adicionar": {
      const produto = acao.produto;
      const unidade = produto.unidadeDetalhe;
      const quantidade = arredondarQuantidade(unidade, acao.quantidade);
      const existente = itens.find((i) => i.id === produto.id);
      const jaTem = existente ? existente.quantidade : 0;
      if (validarQuantidade(unidade, quantidade, produto.estoque, jaTem) !== "") {
        return itens;
      }
      if (existente) {
        return itens.map((i) =>
          i.id === produto.id
            ? { ...i, quantidade: arredondarQuantidade(unidade, i.quantidade + quantidade) }
            : i
        );
      }
      return [
        ...itens,
        {
          id: produto.id,
          nome: produto.nome,
          variedade: produto.variedade,
          precoCentavos: produto.precoCentavos,
          estoque: produto.estoque,
          unidade: unidade,
          produtor: produto.produtor,
          quantidade: quantidade,
        },
      ];
    }
    case "alterarQuantidade": {
      const item = itens.find((i) => i.id === acao.id);
      if (!item) {
        return itens;
      }
      const quantidade = arredondarQuantidade(item.unidade, acao.quantidade);
      if (validarQuantidade(item.unidade, quantidade, item.estoque, 0) !== "") {
        return itens;
      }
      return itens.map((i) => (i.id === acao.id ? { ...i, quantidade: quantidade } : i));
    }
    case "remover":
      return itens.filter((i) => i.id !== acao.id);
    case "esvaziar":
      return [];
    default:
      return itens;
  }
}
