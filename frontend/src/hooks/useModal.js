import { useState } from "react";

function useModal() {
  const [aberto, setAberto] = useState(false);
  const [item, setItem] = useState(null);

  function abrir(itemEscolhido) {
    if (itemEscolhido) {
      setItem(itemEscolhido);
    } else {
      setItem(null);
    }
    setAberto(true);
  }

  function fechar() {
    setAberto(false);
    setItem(null);
  }

  return {
    aberto: aberto,
    item: item,
    abrir: abrir,
    fechar: fechar,
  };
}

export default useModal;