const estilos = {
  erro: "border-red-600 bg-red-950 text-red-100",
  sucesso: "border-green-600 bg-green-950 text-green-100",
  info: "border-indigo-500 bg-gray-900 text-gray-200",
};

function Alerta(props) {
  if (!props.mensagem) {
    return null;
  }

  let estilo = estilos[props.tipo];

  if (!estilo) {
    estilo = estilos.info;
  }

  return (
    <div className={"flex items-center justify-between border-2 px-4 py-2 text-sm " + estilo}>
      <span>{props.mensagem}</span>

      {props.aoFechar && (
        <button type="button" onClick={props.aoFechar} className="ml-4 font-bold">
          X
        </button>
      )}
    </div>
  );
}

export default Alerta;