import { useContext, useState } from "react";
import { Link, useParams } from "react-router";
import { API } from "../api.js";
import { CarrinhoContext } from "../contextos/CarrinhoContext.js";
import { useApi } from "../hooks/useApi.js";
import { reais } from "../util/dinheiro.js";
import { arredondarQuantidade, validarQuantidade } from "../util/quantidade.js";
import { mesAtual, safraPorExtenso } from "../util/safra.js";
import { Carregando, ErroBusca } from "../componentes/EstadoBusca.jsx";
import NaoEncontrado from "./NaoEncontrado.jsx";
import Selos from "../componentes/Selos.jsx";

function Detalhe({ id }) {
  const { dados: produto, carregando, erro, status, tentarDeNovo } = useApi(
    API + "/produtos/" + id + ".json"
  );
  const { carrinho, dispatch } = useContext(CarrinhoContext);
  const [quantidade, setQuantidade] = useState("1");
  const [aviso, setAviso] = useState({ texto: "", ok: false });

  if (carregando) {
    return <Carregando texto="Carregando o produto…" />;
  }
  if (status === 404) {
    return <NaoEncontrado titulo="Produto não encontrado" />;
  }
  if (erro) {
    return <ErroBusca mensagem={erro} aoTentar={tentarDeNovo} />;
  }

  const unidade = produto.unidadeDetalhe;
  const passo = unidade.passo ?? (unidade.fracionavel ? 0.1 : 1);
  const esgotado = produto.estoque === 0;

  function adicionar() {
    const numero = arredondarQuantidade(unidade, Number(quantidade));
    const noCarrinho = carrinho.find((i) => i.id === produto.id);
    const jaTem = noCarrinho ? noCarrinho.quantidade : 0;
    const mensagem = validarQuantidade(unidade, numero, produto.estoque, jaTem);
    if (mensagem !== "") {
      setAviso({ texto: mensagem, ok: false });
      return;
    }
    dispatch({ tipo: "adicionar", produto: produto, quantidade: numero });
    setAviso({ texto: "Adicionado ao carrinho.", ok: true });
  }

  return (
    <article className="detalhe">
      <img className="detalhe-foto" src={produto.foto} alt={produto.fotoAlt} />
      <div className="detalhe-info">
        <h1>{produto.nome}</h1>
        {produto.variedade && <p className="detalhe-variedade">{produto.variedade}</p>}
        <Selos produto={produto} mes={mesAtual()} />
        {produto.descricao && <p>{produto.descricao}</p>}
        {produto.conservacao && <p>Conservação: {produto.conservacao}</p>}
        {produto.etiquetas && produto.etiquetas.length > 0 && (
          <ul className="etiquetas sem-lista">
            {produto.etiquetas.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
        <p className="detalhe-preco">
          {reais(produto.precoCentavos)} por {unidade.nome}
        </p>
        <p>
          {produto.categoriaNome ? produto.categoriaNome + ". " : ""}Safra: {safraPorExtenso(produto.safra)}. Em
          estoque: {produto.estoque}.
        </p>
        <p>
          Produtor:{" "}
          <Link to={"/produtor/" + produto.produtor.id}>{produto.produtor.nome}</Link>
          {produto.produtor.comunidade ? " · " + produto.produtor.comunidade : ""}
        </p>

        <div className="compra">
          <div className="campo">
            <label htmlFor="quantidade">Quantidade ({unidade.plural})</label>
            <input
              id="quantidade"
              type="number"
              min="0"
              step={passo}
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              disabled={esgotado}
            />
          </div>
          <button type="button" onClick={adicionar} disabled={esgotado}>
            {esgotado ? "Esgotado" : "Adicionar ao carrinho"}
          </button>
        </div>
        {aviso.texto !== "" && (
          <p className={aviso.ok ? "mensagem mensagem-ok" : "mensagem mensagem-erro"} role="status">
            {aviso.texto}
          </p>
        )}
        <p>
          <Link to="/catalogo">← Voltar ao catálogo</Link>
        </p>
      </div>
    </article>
  );
}

export default function Produto() {
  const { id } = useParams();
  // key: ao trocar de produto, o estado (quantidade, aviso) começa do zero
  return <Detalhe key={id} id={id} />;
}
