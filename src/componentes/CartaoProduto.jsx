import { Link } from "react-router";
import { reais } from "../util/dinheiro.js";
import Selos from "./Selos.jsx";

export default function CartaoProduto({ produto, mes }) {
  return (
    <li className="cartao-produto">
      <Link className="cartao-link" to={"/produto/" + produto.id}>
        <img src={produto.foto} alt={produto.fotoAlt} loading="lazy" />
        <div className="cartao-info">
          <h2 className="cartao-nome">{produto.nome}</h2>
          {produto.variedade && <p className="cartao-variedade">{produto.variedade}</p>}
          <p className="cartao-produtor">{produto.produtorNome}</p>
          <p className="cartao-preco">
            {reais(produto.precoCentavos)} por {produto.unidadeNome}
          </p>
          <Selos produto={produto} mes={mes} />
        </div>
      </Link>
    </li>
  );
}
