import { Link } from "react-router";
import { API, URL_TEMPO } from "../api.js";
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
    <div className="previsao">
      <p className="previsao-dia">Sábado, {dia}</p>
      <dl>
        <div>
          <dt>Temperatura máxima</dt>
          <dd>{maxima} °C</dd>
        </div>
        <div>
          <dt>Chance de chuva</dt>
          <dd>{chuva}%</dd>
        </div>
      </dl>
    </div>
  );
}

export default function Inicio() {
  return (
    <section className="inicio">
      <div className="destaque">
        <div className="destaque-texto">
          <h1>AgroFeira de Paragominas</h1>
          <p>
            A feira reúne produtores da região de Paragominas, no Pará: açaí, farinha, banana,
            pimenta, cacau e mais. Escolha os produtos, monte o seu pedido e retire na feira ou
            receba em casa.
          </p>
          <Link className="botao-link botao-destaque" to="/catalogo">
            Ver o catálogo
          </Link>
        </div>
        <img src={API + "/img/pupunha.jpg"} alt="Cacho de pupunha com frutos alaranjados" />
      </div>

      <h2>Como comprar</h2>
      <ol className="passos sem-lista">
        <li>
          <h3>Escolha na feira</h3>
          <p>Veja o que está na safra e de qual produtor vem cada item.</p>
        </li>
        <li>
          <h3>Monte o pedido</h3>
          <p>Junte os produtos no carrinho e confira o pedido mínimo de cada produtor.</p>
        </li>
        <li>
          <h3>Retire ou receba</h3>
          <p>Busque num ponto de retirada ou peça a entrega em Paragominas.</p>
        </li>
      </ol>

      <div className="sabado">
        <h2>O tempo no próximo sábado de feira</h2>
        <Previsao />
      </div>
    </section>
  );
}
