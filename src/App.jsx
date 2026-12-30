import { useEffect, useReducer } from "react";
import { Route, Routes } from "react-router";
import { CarrinhoContext } from "./contextos/CarrinhoContext.js";
import { TemaContext } from "./contextos/TemaContext.js";
import { CHAVE_CARRINHO, carrinhoReducer, lerCarrinho } from "./contextos/carrinhoReducer.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import Layout from "./componentes/Layout.jsx";
import Inicio from "./paginas/Inicio.jsx";
import Catalogo from "./paginas/Catalogo.jsx";
import Produto from "./paginas/Produto.jsx";
import Produtor from "./paginas/Produtor.jsx";
import Carrinho from "./paginas/Carrinho.jsx";
import Pedido from "./paginas/Pedido.jsx";
import Pedidos from "./paginas/Pedidos.jsx";
import NaoEncontrado from "./paginas/NaoEncontrado.jsx";

// Na primeira visita, sem tema guardado, o app segue o tema do sistema
function temaDoSistema() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

export default function App() {
  const [carrinho, dispatch] = useReducer(carrinhoReducer, null, lerCarrinho);
  const [tema, setTema] = useLocalStorage("agrofeira-tema", temaDoSistema);

  // sincroniza com o localStorage do navegador: grava o carrinho a cada mudança
  useEffect(() => {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
  }, [carrinho]);

  function alternarTema() {
    setTema(tema === "escuro" ? "claro" : "escuro");
  }

  return (
    <CarrinhoContext value={{ carrinho, dispatch }}>
      <TemaContext value={{ tema, alternarTema }}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Inicio />} />
            <Route path="catalogo" element={<Catalogo />} />
            <Route path="produto/:id" element={<Produto />} />
            <Route path="produtor/:id" element={<Produtor />} />
            <Route path="carrinho" element={<Carrinho />} />
            <Route path="pedido/:numero" element={<Pedido />} />
            <Route path="pedidos" element={<Pedidos />} />
            <Route path="*" element={<NaoEncontrado />} />
          </Route>
        </Routes>
      </TemaContext>
    </CarrinhoContext>
  );
}
