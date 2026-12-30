import { useEffect, useState } from "react";

// Busca um endereço e entrega: dados, carregando, erro, status e tentarDeNovo.
// Com null no lugar do endereço, não busca nada.
export function useApi(url) {
  const [tentativa, setTentativa] = useState(0);
  const [resultado, setResultado] = useState({ chave: null, dados: null, erro: null, status: null });
  const chave = url === null ? null : url + "#" + tentativa;

  // sincroniza com a rede (a API de fora) e cancela a busca se o endereço mudar
  useEffect(() => {
    if (url === null) {
      return;
    }
    const controle = new AbortController();

    async function buscar() {
      try {
        const resposta = await fetch(url, { signal: controle.signal });
        if (!resposta.ok) {
          setResultado({
            chave: chave,
            dados: null,
            erro: "O servidor respondeu " + resposta.status,
            status: resposta.status,
          });
          return;
        }
        const dados = await resposta.json();
        setResultado({ chave: chave, dados: dados, erro: null, status: resposta.status });
      } catch (e) {
        if (e.name === "AbortError") {
          return;
        }
        setResultado({ chave: chave, dados: null, erro: e.message, status: null });
      }
    }

    buscar();
    return () => controle.abort();
  }, [url, chave]);

  // o resultado só vale se for do endereço (e da tentativa) de agora
  const pronto = chave !== null && resultado.chave === chave;

  return {
    dados: pronto ? resultado.dados : null,
    carregando: chave !== null && !pronto,
    erro: pronto ? resultado.erro : null,
    status: pronto ? resultado.status : null,
    tentarDeNovo: () => setTentativa((t) => t + 1),
  };
}
