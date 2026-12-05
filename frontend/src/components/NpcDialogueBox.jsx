import { useState } from 'react';

function NpcDialogueBox({
  nomeNpc = 'NPC',
  cargoNpc = '',
  avatar = '',
  falas = [],
  texto = '',
  textoBotaoFinal = 'Fechar',
  aoFechar,
}) {
  const [indice, setIndice] = useState(0);

  let listaFalas = [];
  if (falas.length > 0) {
    listaFalas = falas;
  } else if (texto !== '') {
    listaFalas = [texto];
  }

  if (listaFalas.length === 0) {
    return null;
  }

  const ultimaFala = indice >= listaFalas.length - 1;
  const falaAtual = listaFalas[indice];

  function avancar() {
    if (!ultimaFala) {
      setIndice(indice + 1);
      return;
    }

    if (aoFechar) {
      aoFechar();
    }
  }

  let imagemAvatar = null;
  if (avatar) {
    imagemAvatar = (
      <img
        src={avatar}
        alt={nomeNpc}
        className="h-20 w-20 shrink-0 border-2 border-amber-400 object-cover"
        style={{ imageRendering: 'pixelated' }}
      />
    );
  }

  let etiquetaCargo = null;
  if (cargoNpc) {
    etiquetaCargo = (
      <span className="border border-indigo-500 bg-slate-950 px-2 py-0.5 text-xs text-slate-300">
        {cargoNpc}
      </span>
    );
  }

  let textoBotao = 'Próximo >';
  if (ultimaFala) {
    textoBotao = textoBotaoFinal;
  }

  let botaoAcao = null;
  if (!ultimaFala || aoFechar) {
    botaoAcao = (
      <button
        type="button"
        onClick={avancar}
        className="botao-pixel px-4 py-1.5 text-xs font-bold"
      >
        {textoBotao}
      </button>
    );
  }

  return (
    <div className="caixa-hud borda-dourada flex flex-col gap-4 p-4 text-white sm:flex-row sm:items-center">
      {imagemAvatar}

      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="fonte-pixel text-xs text-amber-400">{nomeNpc}</span>
          {etiquetaCargo}
        </div>

        <p className="mt-2 text-sm leading-relaxed text-slate-100">
          {falaAtual}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            {indice + 1} / {listaFalas.length}
          </span>
          {botaoAcao}
        </div>
      </div>
    </div>
  );
}

export default NpcDialogueBox;