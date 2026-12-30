// Endereços das APIs usadas pelo projeto
export const API = "https://fab-araujo.github.io/2026.2-LPS-BSI-PGM/api";

export const URL_TEMPO =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=-2.99&longitude=-47.35" +
  "&daily=temperature_2m_max,precipitation_probability_max" +
  "&timezone=America%2FBelem&forecast_days=7";

export function urlCep(digitos) {
  return "https://viacep.com.br/ws/" + digitos + "/json/";
}
