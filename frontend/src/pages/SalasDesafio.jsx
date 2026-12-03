import Navbar from "../components/navbar/Navbar.jsx";
import Footer from "../components/footer/Footer.jsx";
import Personagem from "../components/Personagem.jsx";
import JumpscareCavalo from "../components/JumpscareCavalo.jsx";
import { useState, useEffect } from "react";
import data from "../../public/data.js";

function SalasDesafio() {
  const [mostrarCavalo, setMostrarCavalo] = useState(false);

  useEffect(() => {
    if (!data.sala.jumpscare) {
      return;
    }

    const timer = setTimeout(() => {
      setMostrarCavalo(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar personagem={data.personagem} boss={data.boss} sala={data.sala} />

      <main className="flex flex-1 items-end justify-between px-24">
        <Personagem
          nome={data.personagem.nome}
          sprite={data.personagem.sprite}
        />
        <Personagem
          boss
          nome={data.boss.nome}
          sprite={data.boss.sprite}
          fala={data.boss.fala}
        />
      </main>

      <Footer questao={data.questao} />

      <JumpscareCavalo
        aberto={mostrarCavalo}
        onFechar={() => setMostrarCavalo(false)}
      />
    </div>
  );
}

export default SalasDesafio;
