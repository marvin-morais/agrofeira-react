// Unidade fracionável aceita até uma casa decimal
export function arredondarQuantidade(unidade, quantidade) {
  if (unidade.fracionavel) {
    return Math.round(quantidade * 10) / 10;
  }
  return quantidade;
}

// Devolve a mensagem de erro, ou "" se a quantidade vale
export function validarQuantidade(unidade, quantidade, estoque, jaNoCarrinho) {
  if (!Number.isFinite(quantidade) || quantidade <= 0) {
    return "Informe uma quantidade maior que zero";
  }
  if (!unidade.fracionavel && !Number.isInteger(quantidade)) {
    return "A unidade " + unidade.nome + " não se vende fracionada";
  }
  const total = Math.round((quantidade + jaNoCarrinho) * 10) / 10;
  if (total > estoque) {
    return "Só há " + estoque + " em estoque";
  }
  return "";
}
