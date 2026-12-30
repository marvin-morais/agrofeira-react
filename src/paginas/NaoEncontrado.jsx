import { Link } from "react-router";

export default function NaoEncontrado({ titulo = "Página não encontrada" }) {
  return (
    <section>
      <h1>{titulo}</h1>
      <p>
        O endereço que você abriu não existe. <Link to="/catalogo">Voltar ao catálogo</Link>
      </p>
    </section>
  );
}
