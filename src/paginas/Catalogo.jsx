import { useEffect, useRef, useState } from "react";
import { API } from "../api.js";
import { useApi } from "../hooks/useApi.js";
import { mesAtual, naSafra } from "../util/safra.js";
import CartaoProduto from "../componentes/CartaoProduto.jsx";
import { Carregando, ErroBusca } from "../componentes/EstadoBusca.jsx";

// Tira os acentos e as maiúsculas, para a busca achar "acai" em "Açaí"
function simplificar(texto) {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export default function Catalogo() {
  const produtos = useApi(API + "/produtos.json");
  const categorias = useApi(API + "/categorias.json");
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("todas");
  const [soSafra, setSoSafra] = useState(false);
  const campoBusca = useRef(null);
  const mes = mesAtual();

  // sincroniza com o foco do navegador: o cursor já abre no campo de busca
  useEffect(() => {
    campoBusca.current.focus();
  }, []);

  // sincroniza com o teclado do navegador: a tecla / leva o cursor à busca
  useEffect(() => {
    function aoTeclar(e) {
      if (e.key === "/" && document.activeElement !== campoBusca.current) {
        e.preventDefault();
        campoBusca.current.focus();
      }
    }
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, []);

  // as categorias podem vir como texto ou como { id, nome }
  const listaCategorias = Array.isArray(categorias.dados) ? categorias.dados : [];

  // a lista, a contagem e os selos são calculados aqui, durante a renderização
  const termo = simplificar(busca.trim());
  let visiveis = [];
  if (produtos.dados) {
    visiveis = produtos.dados.filter((p) => {
      const texto = simplificar(p.nome + " " + (p.variedade ?? ""));
      if (termo !== "" && !texto.includes(termo)) {
        return false;
      }
      if (categoria !== "todas" && p.categoria !== categoria) {
        return false;
      }
      if (soSafra && !naSafra(p.safra, mes)) {
        return false;
      }
      return true;
    });
  }

  let conteudo;
  if (produtos.carregando) {
    conteudo = <Carregando texto="Carregando os produtos…" />;
  } else if (produtos.erro) {
    conteudo = <ErroBusca mensagem={produtos.erro} aoTentar={produtos.tentarDeNovo} />;
  } else if (visiveis.length === 0) {
    conteudo = (
      <p className="estado">Nenhum produto encontrado. Tente outra busca ou mude os filtros.</p>
    );
  } else {
    conteudo = (
      <ul className="lista-produtos sem-lista">
        {visiveis.map((p) => (
          <CartaoProduto key={p.id} produto={p} mes={mes} />
        ))}
      </ul>
    );
  }

  return (
    <section className="pagina-catalogo">
      <h1>Catálogo</h1>
      <form className="filtros" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="campo">
          <label htmlFor="busca">Buscar</label>
          <input
            id="busca"
            type="search"
            ref={campoBusca}
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Tecle / para buscar"
          />
        </div>
        <div className="campo">
          <label htmlFor="categoria">Categoria</label>
          <select id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="todas">Todas</option>
            {listaCategorias.map((c) => {
              const id = typeof c === "string" ? c : c.id;
              const nome = typeof c === "string" ? c : c.nome;
              return (
                <option key={id} value={id}>
                  {nome}
                </option>
              );
            })}
          </select>
        </div>
        <label className="caixa">
          <input type="checkbox" checked={soSafra} onChange={(e) => setSoSafra(e.target.checked)} />
          Só o que está na safra
        </label>
      </form>
      {produtos.dados && (
        <p className="contagem" aria-live="polite">
          {visiveis.length} {visiveis.length === 1 ? "produto" : "produtos"}
        </p>
      )}
      {conteudo}
    </section>
  );
}
