// Os dois estados de uma busca que não deu certo ou que ainda não terminou
export function Carregando({ texto }) {
  return (
    <p className="estado" role="status">
      {texto}
    </p>
  );
}

export function ErroBusca({ mensagem, aoTentar }) {
  return (
    <div className="estado estado-erro" role="alert">
      <p>Não foi possível carregar: {mensagem}</p>
      <button type="button" onClick={aoTentar}>
        Tentar de novo
      </button>
    </div>
  );
}
