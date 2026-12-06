import StatusBadge from "../badges/StatusBadge.jsx";

function Linha(props) {
  return (
    <div className="flex justify-between gap-4 border-b border-gray-700 py-2 text-sm">
      <span className="text-gray-400">{props.titulo}</span>
      <span className="text-right text-white">{props.children}</span>
    </div>
  );
}

function TentativaDetailCard(props) {
  if (!props.tentativa) {
    return null;
  }

  const tentativa = props.tentativa;

  return (
    <div className="border-2 border-indigo-500 bg-gray-900 p-4 text-white">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold text-amber-400">Tentativa #{tentativa.id}</h2>
        <button
          type="button"
          onClick={props.aoFechar}
          className="text-gray-400 hover:text-white"
        >
          X
        </button>
      </div>

      <Linha titulo="Sala">{tentativa.sala}</Linha>
      <Linha titulo="Personagem">{tentativa.personagem}</Linha>
      <Linha titulo="Status">
        <StatusBadge status={tentativa.status} />
      </Linha>
      <Linha titulo="Vida restante">{tentativa.vida_restante}</Linha>
      <Linha titulo="Acertos">{tentativa.acertos}</Linha>
      <Linha titulo="Erros">{tentativa.erros}</Linha>
      <Linha titulo="Questão atual">{tentativa.questao_atual}</Linha>
      <Linha titulo="Começou em">{tentativa.iniciado_em}</Linha>
      <Linha titulo="Terminou em">{tentativa.finalizado_em}</Linha>
    </div>
  );
}

export default TentativaDetailCard;