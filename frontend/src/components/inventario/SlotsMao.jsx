const LIMITE_MAO = 2;

function SlotsMao({ itensMochila = [] }) {
  const slots = [];
  for (const reg of itensMochila) {
    const qtd = reg.quantidade ?? 1;
    for (let i = 0; i < qtd; i += 1) {
      slots.push({
        nome: reg.itens?.nome || 'Item',
        efeito: reg.itens?.tipo_efeito || 'N/A',
      });
    }
  }

  return (
    <div className="caixa-hud p-4">
      <h2 className="fonte-pixel mb-3 text-xs text-amber-300">
        SLOTS NA MAO ({Math.min(slots.length, LIMITE_MAO)}/{LIMITE_MAO})
      </h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1].map((idx) => {
          const slot = slots[idx];
          return (
            <div
              key={idx}
              className="border-2 border-indigo-500 bg-slate-950 p-4 text-xs"
            >
              <p className="text-slate-400">Slot {idx + 1}</p>
              {slot ? (
                <p className="mt-1 font-bold text-amber-300">
                  {slot.nome} ({slot.efeito})
                </p>
              ) : (
                <p className="mt-1 text-slate-500">Slot vazio</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SlotsMao;
