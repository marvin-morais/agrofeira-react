import { useEffect, useState } from "react";

// Um useState que sobrevive ao recarregar a página. O valor inicial
// pode ser uma função (só roda quando não há nada guardado).
export function useLocalStorage(chave, inicial) {
  const [valor, setValor] = useState(() => {
    const guardado = localStorage.getItem(chave);
    if (guardado !== null) {
      try {
        return JSON.parse(guardado);
      } catch {
        // texto estragado: cai no valor inicial
      }
    }
    return typeof inicial === "function" ? inicial() : inicial;
  });

  // sincroniza com o localStorage do navegador
  useEffect(() => {
    localStorage.setItem(chave, JSON.stringify(valor));
  }, [chave, valor]);

  return [valor, setValor];
}
