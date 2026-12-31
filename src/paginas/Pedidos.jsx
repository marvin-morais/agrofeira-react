import { Link } from "react-router";
import { lerPedidos } from "../util/pedidos.js";
import { reais } from "../util/dinheiro.js";

export default function Pedidos() {
  // do mais recente para o mais antigo (o número é a hora do pedido)
  const lista = [...lerPedidos()].sort((a, b) => b.numero - a.numero);

  return (
    <section className="pagina-pedidos">
      <h1>Meus pedidos</h1>
      {lista.length === 0 && (
        <p className="estado">
          Você ainda não fez nenhum pedido. <Link to="/catalogo">Ver o catálogo</Link>
        </p>
      )}
      <ul className="lista-pedidos sem-lista">
        {lista.map((p) => (
          <li key={p.numero}>
            <Link to={"/pedido/" + p.numero}>
              Pedido nº {p.numero} · {new Date(p.numero).toLocaleString("pt-BR")} ·{" "}
              {reais(p.totalCentavos)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
