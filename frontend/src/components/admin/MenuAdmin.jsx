import { Link } from "react-router";

const paginas = [
  { caminho: "/admin/salas", texto: "Salas" },
  { caminho: "/admin/questoes", texto: "Questões" },
  { caminho: "/admin/tentativas", texto: "Tentativas" },
  { caminho: "/admin/itens", texto: "Itens" },
  { caminho: "/admin/ranks", texto: "Ranks" },
];

function MenuAdmin(props) {
  return (
    <nav className="flex flex-wrap gap-2 border-b-2 border-indigo-500 pb-2">
      {paginas.map((pagina) => {
        let classe = "border-2 border-indigo-500 px-4 py-2 text-xs text-gray-300 hover:text-white";

        if (pagina.caminho === props.atual) {
          classe = "border-2 border-amber-400 bg-gray-900 px-4 py-2 text-xs font-bold text-amber-400";
        }

        return (
          <Link key={pagina.caminho} to={pagina.caminho} className={classe}>
            {pagina.texto}
          </Link>
        );
      })}
    </nav>
  );
}

export default MenuAdmin;