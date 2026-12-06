import { useEffect, useState } from "react";

function useJumpscareCavalo(ativo) {
  const [faseCavalo, setFaseCavalo] = useState("esperando");

  useEffect(() => {
    if (!ativo) {
      return;
    }

    const timer = setTimeout(() => {
      setFaseCavalo("pulando");
    }, 3000);

    return () => clearTimeout(timer);
  }, [ativo]);

  function cavaloChegou() {
    setFaseCavalo("boss");
  }

  let mostrarBoss = true;

  if (ativo) {
    mostrarBoss = faseCavalo === "boss";
  }

  return {
    pulando: faseCavalo === "pulando",
    mostrarBoss: mostrarBoss,
    cavaloChegou: cavaloChegou,
  };
}

export default useJumpscareCavalo;