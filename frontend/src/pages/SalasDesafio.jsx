import Navbar from "../components/navbar/Navbar.jsx";
import Footer from "../components/footer/Footer.jsx";
import Personagem from "../components/personagens/Personagem.jsx";
import data from "../../public/data.js";

function SalasDesafio() {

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
    </div>
  );
}

export default SalasDesafio;
