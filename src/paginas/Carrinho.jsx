import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router";
import { API, urlCep } from "../api.js";
import { CarrinhoContext } from "../contextos/CarrinhoContext.js";
import { useApi } from "../hooks/useApi.js";
import { reais, totalDoItem } from "../util/dinheiro.js";
import { guardarPedido } from "../util/pedidos.js";
import { Carregando, ErroBusca } from "../componentes/EstadoBusca.jsx";

function textoDaQuantidade(item) {
  const nome = item.quantidade === 1 ? item.unidade.nome : item.unidade.plural;
  return item.quantidade.toLocaleString("pt-BR") + " " + nome;
}

export default function Carrinho() {
  const { carrinho, dispatch } = useContext(CarrinhoContext);
  const pontos = useApi(API + "/pontos-retirada.json");
  const [pontoId, setPontoId] = useState(null);
  const [cep, setCep] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const navegar = useNavigate();

  // agrupa os itens por produtor e soma os subtotais (tudo calculado na renderização)
  const grupos = [];
  for (const item of carrinho) {
    let grupo = grupos.find((g) => g.produtor.id === item.produtor.id);
    if (!grupo) {
      grupo = { produtor: item.produtor, itens: [], subtotal: 0 };
      grupos.push(grupo);
    }
    grupo.itens.push(item);
    grupo.subtotal += totalDoItem(item);
  }
  let total = 0;
  for (const grupo of grupos) {
    total += grupo.subtotal;
  }

  // só aparecem os pontos que atendem todos os produtores do carrinho
  const atendem = [];
  if (pontos.dados) {
    for (const ponto of pontos.dados) {
      if (grupos.every((g) => ponto.produtores.includes(g.produtor.id))) {
        atendem.push(ponto);
      }
    }
  }
  const pontoEscolhido = atendem.find((p) => p.id === pontoId) ?? null;
  const ehEntrega = pontoEscolhido !== null && pontoEscolhido.tipo !== "retirada";

  // o CEP só é consultado quando é entrega e os 8 dígitos estão completos
  const digitos = cep.replace(/\D/g, "");
  const consulta = useApi(ehEntrega && digitos.length === 8 ? urlCep(digitos) : null);
  const dadosCep = consulta.dados;
  const cepConfirmado = Boolean(dadosCep && !dadosCep.erro && dadosCep.localidade === "Paragominas");
  let mensagemCep = "";
  if (ehEntrega) {
    if (digitos.length < 8) {
      mensagemCep = "Digite os 8 números do CEP.";
    } else if (consulta.carregando) {
      mensagemCep = "Procurando o endereço…";
    } else if (consulta.erro) {
      mensagemCep = "Não foi possível consultar o CEP.";
    } else if (dadosCep && dadosCep.erro) {
      mensagemCep = "CEP não encontrado";
    } else if (dadosCep && dadosCep.localidade !== "Paragominas") {
      mensagemCep = "Entregamos só em Paragominas";
    } else if (dadosCep) {
      mensagemCep = "Entrega em: " + dadosCep.logradouro + ", " + dadosCep.bairro + ", " + dadosCep.localidade;
    }
  }

  // a lista do que falta para finalizar também é calculada aqui
  const faltas = [];
  if (carrinho.length === 0) {
    faltas.push("Seu carrinho está vazio.");
  }
  if (nome.trim() === "") {
    faltas.push("Escreva o seu nome.");
  }
  if (telefone.replace(/\D/g, "").length < 10) {
    faltas.push("O telefone precisa de pelo menos 10 dígitos, com o DDD.");
  }
  if (pontoEscolhido === null) {
    faltas.push("Escolha um ponto de retirada ou a entrega.");
  } else if (ehEntrega && !cepConfirmado) {
    faltas.push("Informe um CEP de Paragominas para a entrega.");
  }
  for (const grupo of grupos) {
    if (grupo.subtotal < grupo.produtor.pedidoMinimoCentavos) {
      faltas.push(grupo.produtor.nome + " está abaixo do pedido mínimo.");
    }
  }

  // o que roda ao clicar em Finalizar: guarda o pedido, esvazia o carrinho e vai ao resumo
  function finalizar(e) {
    e.preventDefault();
    if (faltas.length > 0) {
      return;
    }
    const agora = Date.now();
    guardarPedido({
      numero: agora,
      comprador: { nome: nome.trim(), telefone: telefone.trim() },
      ponto: { id: pontoEscolhido.id, nome: pontoEscolhido.nome, quando: pontoEscolhido.quando ?? "" },
      endereco: ehEntrega
        ? dadosCep.logradouro + ", " + dadosCep.bairro + ", " + dadosCep.localidade
        : null,
      itens: carrinho,
      totalCentavos: total,
    });
    dispatch({ tipo: "esvaziar" });
    navegar("/pedido/" + agora);
  }

  return (
    <section className="pagina-carrinho">
      <h1>Carrinho</h1>

      {carrinho.length === 0 && (
        <p className="estado">
          Seu carrinho está vazio. <Link to="/catalogo">Ver o catálogo</Link>
        </p>
      )}

      {grupos.map((grupo) => {
        const falta = grupo.produtor.pedidoMinimoCentavos - grupo.subtotal;
        return (
          <article className="grupo" key={grupo.produtor.id}>
            <h2>{grupo.produtor.nome}</h2>
            <ul className="itens sem-lista">
              {grupo.itens.map((item) => (
                <li key={item.id} className="item">
                  <p>
                    {item.nome}
                    {item.variedade ? " " + item.variedade : ""}: {textoDaQuantidade(item)} ×{" "}
                    {reais(item.precoCentavos)} = {reais(totalDoItem(item))}
                  </p>
                  <div className="item-botoes">
                    <button
                      type="button"
                      aria-label={"Diminuir a quantidade de " + item.nome}
                      onClick={() =>
                        dispatch({
                          tipo: "alterarQuantidade",
                          id: item.id,
                          quantidade: item.quantidade - (item.unidade.passo ?? 1),
                        })
                      }
                    >
                      −
                    </button>
                    <button
                      type="button"
                      aria-label={"Aumentar a quantidade de " + item.nome}
                      onClick={() =>
                        dispatch({
                          tipo: "alterarQuantidade",
                          id: item.id,
                          quantidade: item.quantidade + (item.unidade.passo ?? 1),
                        })
                      }
                    >
                      +
                    </button>
                    <button type="button" onClick={() => dispatch({ tipo: "remover", id: item.id })}>
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <p>Subtotal: {reais(grupo.subtotal)}</p>
            {falta > 0 && (
              <p className="mensagem mensagem-aviso">
                O pedido mínimo deste produtor é {reais(grupo.produtor.pedidoMinimoCentavos)}: faltam{" "}
                {reais(falta)}.
              </p>
            )}
          </article>
        );
      })}

      {carrinho.length > 0 && (
        <p className="total">
          Total: <strong>{reais(total)}</strong>
        </p>
      )}
      {carrinho.length > 0 && (
        <p>
          <button type="button" className="botao-secundario" onClick={() => dispatch({ tipo: "esvaziar" })}>
            Esvaziar o carrinho
          </button>
        </p>
      )}

      <form className="fechamento" onSubmit={finalizar}>
        <fieldset>
          <legend>Retirada ou entrega</legend>
          {pontos.carregando && <Carregando texto="Carregando os pontos de retirada…" />}
          {pontos.erro && <ErroBusca mensagem={pontos.erro} aoTentar={pontos.tentarDeNovo} />}
          {pontos.dados && carrinho.length > 0 && atendem.length === 0 && (
            <p className="mensagem mensagem-aviso">
              Nenhum ponto atende todos os produtores do carrinho. Separe o pedido em dois.
            </p>
          )}
          {atendem.map((ponto) => (
            <label className="caixa" key={ponto.id}>
              <input
                type="radio"
                name="ponto"
                checked={pontoEscolhido !== null && pontoEscolhido.id === ponto.id}
                onChange={() => setPontoId(ponto.id)}
              />
              {ponto.nome}
              {ponto.quando ? " (" + ponto.quando + ")" : ""}{ponto.observacao ? " — " + ponto.observacao : ""}
            </label>
          ))}
          {ehEntrega && (
            <div className="campo">
              <label htmlFor="cep">CEP</label>
              <input
                id="cep"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
              />
              <p className={cepConfirmado ? "dica" : "dica dica-atencao"} aria-live="polite">
                {mensagemCep}
              </p>
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend>Seus dados</legend>
          <div className="campo">
            <label htmlFor="nome">Nome</label>
            <input
              id="nome"
              type="text"
              autoComplete="name"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>
          <div className="campo">
            <label htmlFor="telefone">Telefone</label>
            <input
              id="telefone"
              type="tel"
              autoComplete="tel"
              required
              placeholder="(91) 98888-7777"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
            />
          </div>
        </fieldset>

        {faltas.length > 0 && (
          <div className="faltas">
            <p>Falta para finalizar:</p>
            <ul>
              {faltas.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        )}
        <button type="submit" disabled={faltas.length > 0}>
          Finalizar pedido
        </button>
      </form>
    </section>
  );
}
