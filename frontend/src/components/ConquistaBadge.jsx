function ConquistaBadge(props) {
  const conquistada = Boolean(props.conquistada);

  let texto = 'BLOQUEADA';
  let estilo = 'border-slate-700 bg-slate-950 text-slate-400';

  if (conquistada) {
    texto = 'DESBLOQUEADA';
    estilo = 'border-emerald-500 bg-emerald-950 text-emerald-300';
  }

  return (
    <span className={`border px-2 py-0.5 text-[10px] font-bold ${estilo}`}>
      {texto}
    </span>
  );
}

export default ConquistaBadge;