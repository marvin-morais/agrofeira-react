// Os pedidos ficam numa lista no localStorage do navegador
const CHAVE_PEDIDOS = "agrofeira-pedidos";

export function lerPedidos() {
  try {
    const texto = localStorage.getItem(CHAVE_PEDIDOS);
    return texto === null ? [] : JSON.parse(texto);
  } catch {
    return [];
  }
}

export function guardarPedido(pedido) {
  const lista = lerPedidos();
  lista.push(pedido);
  localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(lista));
}
