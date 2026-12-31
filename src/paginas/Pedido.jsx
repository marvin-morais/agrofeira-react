import { Link, useParams } from "react-router";
import { lerPedidos } from "../util/pedidos.js";
import { reais, totalDoItem } from "../util/dinheiro.js";
import NaoEncontrado from "./NaoEncontrado.jsx";

export default function Pedido() {
  const { numero } = useParams();
  const pedido = lerPedidos().find((p) => String(p.numero) === numero);

  if (!pedido) {
    return <NaoEncontrado titulo="Pedido não encontrado" />;
  }

  return (
    <article className="comprovante">
      <h1>Pedido nº {pedido.numero}</h1>
      <p>Feito em {new Date(pedido.numero).toLocaleString("pt-BR")}</p>
      <p>
        Comprador: {pedido.comprador.nome} · {pedido.comprador.telefone}
      </p>
      <p>
        {pedido.endereco ? "Entrega" : "Retirada"}: {pedido.ponto.nome}
        {pedido.ponto.quando ? " (" + pedido.ponto.quando + ")" : ""}
      </p>
      {pedido.endereco && <p>Endereço: {pedido.endereco}</p>}
      <h2>Itens</h2>
      <ul>
        {pedido.itens.map((item) => (
          <li key={item.id}>
            {item.nome}
            {item.variedade ? " " + item.variedade : ""}:{" "}
            {item.quantidade.toLocaleString("pt-BR")}{" "}
            {item.quantidade === 1 ? item.unidade.nome : item.unidade.plural} × {reais(item.precoCentavos)} ={" "}
            {reais(totalDoItem(item))} ({item.produtor.nome})
          </li>
        ))}
      </ul>
      <p className="total">
        Total: <strong>{reais(pedido.totalCentavos)}</strong>
      </p>
      <p>
        <Link to="/pedidos">Meus pedidos</Link> · <Link to="/catalogo">Voltar ao catálogo</Link>
      </p>
    </article>
  );
}
