import { naSafra } from "../util/safra.js";

// Os selos do produto: Na safra / Fora da safra, e Esgotado quando não há estoque
export default function Selos({ produto, mes }) {
  const daSafra = naSafra(produto.safra, mes);

  return (
    <ul className="selos sem-lista">
      <li className={daSafra ? "selo selo-safra" : "selo selo-fora"}>
        {daSafra ? "Na safra" : "Fora da safra"}
      </li>
      {produto.estoque === 0 && <li className="selo selo-esgotado">Esgotado</li>}
    </ul>
  );
}
