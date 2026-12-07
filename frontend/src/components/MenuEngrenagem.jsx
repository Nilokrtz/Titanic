import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useAudio } from "../hooks/useAudio.js";

const LINKS_ADMIN = [
  { rota: "/admin/usuarios", texto: "Admin" },
  { rota: "/admin/itens", texto: "Itens" },
  { rota: "/admin/ranks", texto: "Ranks" },
];

const CLASSE_ITEM =
  "flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#2a2146] hover:text-[#e8b964] focus-visible:bg-[#2a2146] focus-visible:text-[#e8b964] focus-visible:outline-none aria-[current=page]:text-[#e8b964]";

function IconeEngrenagem() {
  return (
    <svg width="22" height="22" viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4 0h3v1H4zM1 1h2v1H1zM4 1h3v1H4zM8 1h2v1H8zM1 2h9v1H1zM2 3h7v1H2zM0 4h4v3H0zM7 4h4v3H7zM2 7h7v1H2zM1 8h9v1H1zM1 9h2v1H1zM4 9h3v1H4zM8 9h2v1H8zM4 10h3v1H4z"
      />
    </svg>
  );
}

function Separador() {
  return <div role="separator" className="mx-4 my-2 border-t-2 border-[#3d315e]"></div>;
}

function MenuEngrenagem(props) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef(null);
  const botao = useRef(null);
  const location = useLocation();
  const { usuario } = useAuth();
  const { muted, musicaTocando, startMusic, stopMusic, toggleMute } = useAudio();

  useEffect(() => {
    if (!aberto) {
      return;
    }

    function cliqueFora(evento) {
      if (caixa.current && !caixa.current.contains(evento.target)) {
        setAberto(false);
      }
    }

    function tecla(evento) {
      if (evento.key === "Escape") {
        setAberto(false);
        botao.current?.focus();
      }
    }

    document.addEventListener("pointerdown", cliqueFora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", cliqueFora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  function fechar() {
    setAberto(false);
  }

  function abrirInventario() {
    setAberto(false);
    props.onAbrirInventario();
  }

  function alternarMusica() {
    if (musicaTocando) {
      stopMusic();
    } else {
      startMusic();
    }
  }

  function linkDoMenu(rota, texto) {
    return (
      <Link
        key={rota}
        to={rota}
        onClick={fechar}
        aria-current={location.pathname === rota ? "page" : undefined}
        className={CLASSE_ITEM}
      >
        {texto}
      </Link>
    );
  }

  return (
    <div ref={caixa} className="fonte-pixel fixed right-3 top-3 z-40">
      <button
        ref={botao}
        type="button"
        onClick={() => setAberto(!aberto)}
        aria-label={aberto ? "Fechar menu" : "Abrir menu"}
        aria-expanded={aberto}
        aria-controls="menu-engrenagem"
        className="flex h-10 w-10 items-center justify-center border-[3px] border-[#6d5fa3] bg-[#1a1430] text-[#e8b964] shadow-[0_0_0_3px_#1a1430] hover:border-[#e8b964] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8b964] aria-expanded:border-[#e8b964]"
      >
        <IconeEngrenagem />
      </button>

      {aberto ? (
        <nav
          id="menu-engrenagem"
          aria-label="Menu do jogo"
          className="caixa-hud absolute right-0 top-full mt-3 flex w-56 flex-col py-2 text-[10px] text-[#f5f0e6]"
        >
          {linkDoMenu("/hub", "Voltar ao hub")}
          {linkDoMenu("/loja", "Loja")}
          <button type="button" onClick={abrirInventario} className={CLASSE_ITEM}>
            Inventário
          </button>
          {linkDoMenu("/conquistas", "Conquistas")}
          {linkDoMenu("/ranking", "Ranking")}
          {linkDoMenu("/configuracoes", "Configurações")}

          <Separador />

          <button type="button" onClick={alternarMusica} aria-pressed={musicaTocando} className={CLASSE_ITEM}>
            Música
            <span className="text-[8px] text-[#b8b0cc]">{musicaTocando ? "LIGADA" : "DESLIGADA"}</span>
          </button>
          <button type="button" onClick={toggleMute} aria-pressed={!muted} className={CLASSE_ITEM}>
            Efeitos
            <span className="text-[8px] text-[#b8b0cc]">{muted ? "MUDO" : "LIGADOS"}</span>
          </button>

          {usuario && usuario.perfil === "ADMIN_PROFESSOR" ? (
            <>
              <Separador />
              {LINKS_ADMIN.map((link) => linkDoMenu(link.rota, link.texto))}
            </>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}

export default MenuEngrenagem;
