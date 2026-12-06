import SearchInput from "./SearchInput.jsx";

function FilterBar(props) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-2 border-indigo-500 bg-gray-900 p-4">
      {props.filtros.map((filtro) => {
        if (filtro.tipo === "texto") {
          return (
            <SearchInput
              key={filtro.nome}
              valor={props.valores[filtro.nome]}
              aoMudar={(texto) => props.aoMudar(filtro.nome, texto)}
              placeholder={filtro.placeholder}
            />
          );
        }

        return (
          <select
            key={filtro.nome}
            value={props.valores[filtro.nome]}
            onChange={(evento) => props.aoMudar(filtro.nome, evento.target.value)}
            className="w-48 border-2 border-indigo-500 bg-gray-950 px-3 py-2 text-sm text-white"
          >
            <option value="">{filtro.rotulo}</option>
            {filtro.opcoes.map((opcao) => (
              <option key={opcao.valor} value={opcao.valor}>
                {opcao.texto}
              </option>
            ))}
          </select>
        );
      })}

      <button
        type="button"
        onClick={props.aoLimpar}
        className="border-2 border-gray-500 px-3 py-2 text-xs text-gray-300 hover:border-white hover:text-white"
      >
        Limpar filtros
      </button>
    </div>
  );
}

export default FilterBar;