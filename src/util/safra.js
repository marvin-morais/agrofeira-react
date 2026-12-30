const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

// Mês atual de 1 a 12 (o getMonth conta de 0 a 11)
export function mesAtual() {
  return new Date().getMonth() + 1;
}

// A safra pode virar o ano: { inicio: 12, fim: 4 } é de dezembro a abril
export function naSafra(safra, mes) {
  if (safra.inicio <= safra.fim) {
    return mes >= safra.inicio && mes <= safra.fim;
  }
  return mes >= safra.inicio || mes <= safra.fim;
}

export function safraPorExtenso(safra) {
  if (safra.inicio === 1 && safra.fim === 12) {
    return "o ano todo";
  }
  if (safra.inicio === safra.fim) {
    return "em " + MESES[safra.inicio - 1];
  }
  return "de " + MESES[safra.inicio - 1] + " a " + MESES[safra.fim - 1];
}
