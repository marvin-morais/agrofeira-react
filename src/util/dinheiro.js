// Preço em centavos: só vira reais na hora de mostrar
export function reais(centavos) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Total de um item do carrinho, em centavos (o Math.round evita 2420.0000000000005)
export function totalDoItem(item) {
  return Math.round(item.precoCentavos * item.quantidade);
}
