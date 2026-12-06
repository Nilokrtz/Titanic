function SearchInput(props) {
  return (
    <div className="flex flex-1 items-center border-2 border-indigo-500 bg-gray-950">
      <input
        type="text"
        value={props.valor}
        onChange={(evento) => props.aoMudar(evento.target.value)}
        placeholder={props.placeholder}
        className="w-full bg-gray-950 px-3 py-2 text-sm text-white outline-none"
      />

      {props.valor !== "" && (
        <button
          type="button"
          onClick={() => props.aoMudar("")}
          className="px-3 text-sm text-gray-400 hover:text-white"
        >
          X
        </button>
      )}
    </div>
  );
}

export default SearchInput;