import { Link } from "react-router";
import { URL_TEMPO } from "../api.js";
import { useApi } from "../hooks/useApi.js";
import { Carregando, ErroBusca } from "../componentes/EstadoBusca.jsx";

// Procura, nas datas da previsão, a posição do próximo sábado (hoje, se for sábado)
function posicaoDoSabado(datas) {
  for (let i = 0; i < datas.length; i++) {
    // meio-dia no horário do computador: sem isso a data vira sexta à noite
    if (new Date(datas[i] + "T12:00").getDay() === 6) {
      return i;
    }
  }
  return -1;
}

function Previsao() {
  const { dados, carregando, erro, tentarDeNovo } = useApi(URL_TEMPO);

  if (carregando) {
    return <Carregando texto="Carregando a previsão do tempo…" />;
  }
  if (erro) {
    return <ErroBusca mensagem={erro} aoTentar={tentarDeNovo} />;
  }
  const i = posicaoDoSabado(dados.daily.time);
  const dia = new Date(dados.daily.time[i] + "T12:00").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  });
  const maxima = dados.daily.temperature_2m_max[i].toLocaleString("pt-BR");
  const chuva = dados.daily.precipitation_probability_max[i];

  return (
    <p className="previsao">
      Sábado, {dia}: máxima de <strong>{maxima} °C</strong> e chance de chuva de{" "}
      <strong>{chuva}%</strong>.
    </p>
  );
}

export default function Inicio() {
  return (
    <section>
      <h1>AgroFeira de Paragominas</h1>
      <p>
        A feira reúne produtores da região de Paragominas, no Pará: açaí, farinha, banana, pimenta,
        cacau e mais. Escolha os produtos, monte o seu pedido e retire na feira ou receba em casa.
      </p>
      <p>
        <Link className="botao-link" to="/catalogo">
          Ver o catálogo
        </Link>
      </p>
      <h2>O tempo no próximo sábado de feira</h2>
      <Previsao />
    </section>
  );
}
