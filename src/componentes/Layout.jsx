import { useContext } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { CarrinhoContext } from "../contextos/CarrinhoContext.js";
import { TemaContext } from "../contextos/TemaContext.js";

export default function Layout() {
  const { carrinho } = useContext(CarrinhoContext);
  const { tema, alternarTema } = useContext(TemaContext);

  return (
    <div className="casca" data-tema={tema}>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="cabecalho">
        <Link className="marca" to="/">
          AgroFeira
        </Link>
        <nav aria-label="Principal">
          <ul className="menu sem-lista">
            <li>
              <NavLink to="/" end>
                Início
              </NavLink>
            </li>
            <li>
              <NavLink to="/catalogo">Catálogo</NavLink>
            </li>
            <li>
              <NavLink to="/carrinho">Carrinho ({carrinho.length})</NavLink>
            </li>
            <li>
              <NavLink to="/pedidos">Meus pedidos</NavLink>
            </li>
          </ul>
        </nav>
        <button type="button" className="botao-tema" onClick={alternarTema}>
          {tema === "escuro" ? "Tema claro" : "Tema escuro"}
        </button>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="rodape">
        <p>AgroFeira de Paragominas · produtores e nomes fictícios</p>
      </footer>
    </div>
  );
}
