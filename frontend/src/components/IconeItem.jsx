const DESENHOS = {
  CURA: [
    ["#a37c33", "M3 0h2v1H3z"],
    ["#b8b0cc", "M3 1h2v1H3z"],
    ["#d13e4c", "M1 2h6v5H1zM2 7h4v1H2z"],
    ["#f0a0a6", "M2 3h1v2H2z"],
  ],
  ELIMINAR_DUAS: [
    ["#6d5fa3", "M3 0h4v6H3z"],
    ["#f5f0e6", "M1 2h4v6H1z"],
    ["#c23b3b", "M2 4h2v2H2z"],
  ],
  PULO: [["#7ee787", "M0 3h4v2H0zM4 1h1v6H4zM5 2h1v4H5zM6 3h1v2H6z"]],
  DICA: [
    ["#e8d6a8", "M1 1h6v6H1z"],
    ["#a37c33", "M0 1h1v2H0zM7 5h1v2H7z"],
    ["#6b4a2a", "M2 3h4v1H2zM2 5h3v1H2z"],
  ],
  EASTER_EGG: [["#e8b964", "M3 0h2v2H3zM0 2h8v2H0zM1 4h6v1H1zM1 5h2v3H1zM5 5h2v3H5z"]],
};

const PADRAO = [["#6d5fa3", "M1 1h6v6H1z"]];

function IconeItem(props) {
  const desenho = DESENHOS[props.tipo] || PADRAO;

  return (
    <svg
      width={props.tamanho || 24}
      height={props.tamanho || 24}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {desenho.map(([cor, caminho]) => (
        <path key={caminho} fill={cor} d={caminho} />
      ))}
    </svg>
  );
}

export default IconeItem;