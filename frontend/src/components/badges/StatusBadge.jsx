const cores = {
  EM_ANDAMENTO: "bg-yellow-600",
  VITORIA: "bg-green-700",
  DERROTA: "bg-red-800",
};

const textos = {
  EM_ANDAMENTO: "Em andamento",
  VITORIA: "Vitória",
  DERROTA: "Derrota",
};

function StatusBadge(props) {
  let cor = cores[props.status];
  let texto = textos[props.status];

  if (!cor) {
    cor = "bg-gray-700";
    texto = props.status;
  }

  return (
    <span className={cor + " px-2 py-1 text-xs font-bold text-white"}>
      {texto}
    </span>
  );
}

export default StatusBadge;