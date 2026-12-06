function BotoesAcao(props) {
  return (
    <div className="flex gap-2">
      {props.aoVer && (
        <button
          type="button"
          onClick={props.aoVer}
          className="border border-indigo-400 px-2 py-1 text-xs text-indigo-200 hover:bg-indigo-900"
        >
          Ver
        </button>
      )}

      {props.aoEditar && (
        <button
          type="button"
          onClick={props.aoEditar}
          className="border border-amber-400 px-2 py-1 text-xs text-amber-300 hover:bg-gray-800"
        >
          Editar
        </button>
      )}

      {props.aoExcluir && (
        <button
          type="button"
          onClick={props.aoExcluir}
          className="border border-red-500 px-2 py-1 text-xs text-red-300 hover:bg-red-950"
        >
          Excluir
        </button>
      )}
    </div>
  );
}

export default BotoesAcao;