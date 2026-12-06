import { useEffect, useState } from "react";
import { listarSalas } from "../services/salaService.js";

function useOpcoesSalas() {
  const [opcoes, setOpcoes] = useState([]);

  useEffect(() => {
    listarSalas({ page: 1, limit: 100 })
      .then((resposta) => {
        const lista = resposta.items.map((sala) => {
          return { valor: String(sala.id), texto: sala.numero_sala + " - " + sala.nome };
        });
        setOpcoes(lista);
      })
      .catch(() => {
        setOpcoes([]);
      });
  }, []);

  return opcoes;
}

export default useOpcoesSalas;