import { Link } from "react-router";

export default function NaoEncontrado({ titulo = "Página não encontrada" }) {
  return (
    <section className="nao-encontrado">
      <h1>{titulo}</h1>
      <p>
        O endereço que você abriu não existe. <Link to="/catalogo">Voltar ao catálogo</Link>
      </p>
    </section>
  );
}
