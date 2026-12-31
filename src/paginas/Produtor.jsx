import { Link, useParams } from "react-router";
import { API } from "../api.js";
import { useApi } from "../hooks/useApi.js";
import { reais } from "../util/dinheiro.js";
import { Carregando, ErroBusca } from "../componentes/EstadoBusca.jsx";
import NaoEncontrado from "./NaoEncontrado.jsx";

export default function Produtor() {
  const { id } = useParams();
  const { dados: produtor, carregando, erro, status, tentarDeNovo } = useApi(
    API + "/produtores/" + id + ".json"
  );

  if (carregando) {
    return <Carregando texto="Carregando o produtor…" />;
  }
  if (status === 404) {
    return <NaoEncontrado titulo="Produtor não encontrado" />;
  }
  if (erro) {
    return <ErroBusca mensagem={erro} aoTentar={tentarDeNovo} />;
  }

  const pontos = produtor.pontosRetirada ?? [];
  const produtos = produtor.produtos ?? [];
  const pagamentos = produtor.formasPagamento ?? [];

  return (
    <article className="produtor">
      <header className="produtor-topo">
        <h1>{produtor.nome}</h1>
        {produtor.comunidade && <p>Comunidade: {produtor.comunidade}</p>}
      </header>

      <div className="produtor-blocos">
        <section className="bloco">
          <h2>Sobre</h2>
          {produtor.responsavel && <p>Responsável: {produtor.responsavel}</p>}
          {produtor.cooperativa && <p>Cooperativa: {produtor.cooperativa}</p>}
          {produtor.propriedade && produtor.propriedade.manejo && (
            <p>Manejo: {produtor.propriedade.manejo}</p>
          )}
          <p>Pedido mínimo: {reais(produtor.pedidoMinimoCentavos)}</p>
          {pagamentos.length > 0 && <p>Formas de pagamento: {pagamentos.join(", ")}</p>}
        </section>

        <section className="bloco">
          <h2>Onde retirar</h2>
          <ul className="sem-lista">
            {pontos.map((p) => (
              <li key={p.id}>
                {p.nome}
                {p.quando ? " — " + p.quando : ""}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <h2>Produtos</h2>
      <ul className="produtor-produtos sem-lista">
        {produtos.map((p) => (
          <li key={p.id}>
            <Link to={"/produto/" + p.id}>
              {p.nome}
              {p.variedade ? " " + p.variedade : ""}
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
